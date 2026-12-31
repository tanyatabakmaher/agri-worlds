/*
  מנוע ה-AR: 8th Wall, גרסה 1.0.0. הוא מזהה את הרצפה ואת תנועת הטלפון, כך שהשביל נשאר במקום אמיתי.
  העיבוד נעשה בטלפון. הקובץ נטען מ-jsDelivr כמו בהוראות המנוע, רק כשבוחרים עולם.
  Copyright © 2026 Niantic Spatial, Inc. רישיון: https://github.com/8thwall/engine/blob/main/LICENSE
*/
const AR = (() => {
  const SOURCE = 'https://cdn.jsdelivr.net/npm/@8thwall/engine-binary@1.0.0/dist/xr.js';
  const HEIGHT = 1.3;                    // גובה הטלפון מעל הרצפה, במטרים בקירוב
  const LOAD_TIME = 20000, START_TIME = 15000, STALL = 4000;
  let loading = null, canvas = null, ticket = 0, settle = null, watch = 0;

  const mobile = () => /Android|iPhone|iPad|iPod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);

  /* טעינה מראש. מחזירה true אם המנוע מוכן */
  function load() {
    if (!mobile() || !window.WebAssembly || !navigator.mediaDevices) return Promise.resolve(false);
    if (loading) return loading;
    loading = new Promise(done => {
      const script = document.createElement('script');
      const finish = async () => { try { await XR8.loadChunk('slam'); XR8.XrController.configure({ disableWorldTracking: false, scale: 'responsive' }); Log.add('ar: loaded'); done(true); } catch (err) { Log.add('ar: chunk ' + (err && err.message)); done(false); } };
      addEventListener('xrloaded', finish, { once: true });
      script.src = SOURCE; script.async = true; script.crossOrigin = 'anonymous';
      script.onerror = () => done(false);
      document.head.append(script);
      setTimeout(done, LOAD_TIME, false);
    }).then(ok => { if (!ok) loading = null; return ok; });
    return loading;
  }

  /* המצלמה כבר פתוחה. המנוע מקבל אותה כמו שהיא, ולא פותח מצלמה משלו: באייפון זה היה פותח וסוגר אותה כמה פעמים */
  let lent = false;
  function lend(stream) { navigator.mediaDevices.getUserMedia = async () => stream; lent = true; }
  function takeBack() { if (lent) { delete navigator.mediaDevices.getUserMedia; lent = false; } }

  function fit() {
    if (!canvas) return;
    const k = Math.min(devicePixelRatio || 1, 2);
    canvas.width = Math.round(innerWidth * k); canvas.height = Math.round(innerHeight * k);
  }

  /*
    מתחילה מעקב על מצלמה פתוחה. onPose נקראת בכל תמונה עם מיקום הטלפון, כיוונו והיטל המצלמה.
    מחזירה true כשהמעקב פועל. onLost נקראת אם הוא נעצר אחר כך.
  */
  async function open(stream, onPose, onLost) {
    close();
    const mine = ticket;
    const ready = await load();
    if (mine !== ticket) return false;
    if (!ready || !XR8.XrDevice.isDeviceBrowserCompatible({ allowedDevices: XR8.XrConfig.device().MOBILE })) { Log.add(ready ? 'ar: not compatible' : 'ar: not loaded'); return false; }

    canvas = document.createElement('canvas');
    canvas.id = 'ar'; canvas.setAttribute('aria-hidden', 'true');
    document.getElementById('video').after(canvas);
    fit();

    lend(stream);
    return new Promise(done => {
      let opened = false, broke = false;
      const timer = setTimeout(() => fail('timeout'), START_TIME);
      let seen = 0;
      watch = setInterval(() => { if (document.hidden) seen = performance.now(); else if (opened && performance.now() - seen > STALL) fail('stalled'); }, 1000);
      settle = result => { clearTimeout(timer); settle = null; done(result); };
      const fail = why => {
        if (mine !== ticket) return;
        Log.add('ar: ' + why);
        const finish = settle;
        settle = null;
        close();
        if (finish) finish(false); else onLost();
      };
      XR8.addCameraPipelineModules([
        XR8.GlTextureRenderer.pipelineModule(),
        XR8.XrController.pipelineModule(),
        {
          name: 'agri-worlds',
          onStart: () => XR8.XrController.updateCameraProjectionMatrix({ origin: { x: 0, y: HEIGHT, z: 0 }, facing: { w: 1, x: 0, y: 0, z: 0 } }),
          onDeviceOrientationChange: () => setTimeout(fit, 250),
          onCameraStatusChange: ({ status, reason }) => {
            if (status === 'failed') setTimeout(fail, 0, 'camera ' + reason);
          },
          onUpdate: ({ processCpuResult }) => {
            const r = processCpuResult.reality;
            if (mine !== ticket || !r || !r.intrinsics) return;
            if (!opened) { opened = true; canvas.classList.add('on'); Log.add('ar: tracking'); settle(true); }
            seen = performance.now();
            try { onPose({ position: r.position, rotation: r.rotation, lens: r.intrinsics, steady: r.trackingStatus === 'NORMAL' }); } catch (err) { if (!broke) { broke = true; Log.add('draw: ' + err.message); console.error(err); } }
          },
          onException: err => { console.warn('8th Wall:', err); setTimeout(fail, 0, 'exception ' + (err && err.message || err)); }
        }
      ]);
      XR8.run({ canvas, allowedDevices: XR8.XrConfig.device().MOBILE, cameraConfig: { direction: XR8.XrConfig.camera().BACK } });
    });
  }

  function close() {
    ticket++;
    clearInterval(watch);
    if (settle) settle(false);
    if (!canvas) return;
    try { XR8.stop(); XR8.clearCameraPipelineModules(); } catch (err) { console.warn(err); }
    canvas.remove(); canvas = null; takeBack();
  }

  addEventListener('resize', () => setTimeout(fit, 250));
  return { load, open, close };
})();
