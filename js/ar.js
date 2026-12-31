/*
  מנוע ה-AR: 8th Wall, גרסה 1.0.0. הוא מזהה את הרצפה ואת תנועת הטלפון, כך שהשביל נשאר במקום אמיתי.
  העיבוד נעשה בטלפון. הקובץ נטען מ-jsDelivr כמו בהוראות המנוע, רק כשבוחרים עולם.
  Copyright © 2026 Niantic Spatial, Inc. רישיון: https://github.com/8thwall/engine/blob/main/LICENSE
*/
const AR = (() => {
  const SOURCE = 'https://cdn.jsdelivr.net/npm/@8thwall/engine-binary@1.0.0/dist/xr.js';
  const HEIGHT = 1.3;                    // גובה הטלפון מעל הרצפה, במטרים בקירוב
  const LOAD_TIME = 20000, START_TIME = 30000;
  let loading = null, canvas = null, ticket = 0, settle = null;

  const mobile = () => /Android|iPhone|iPad|iPod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);

  /* טעינה מראש. מחזירה true אם המנוע מוכן */
  function load() {
    if (!mobile() || !window.WebAssembly || !navigator.mediaDevices) return Promise.resolve(false);
    if (loading) return loading;
    loading = new Promise(done => {
      const script = document.createElement('script');
      const finish = async () => { try { await XR8.loadChunk('slam'); XR8.XrController.configure({ disableWorldTracking: false, scale: 'responsive' }); done(true); } catch { done(false); } };
      addEventListener('xrloaded', finish, { once: true });
      script.src = SOURCE; script.async = true; script.crossOrigin = 'anonymous';
      script.onerror = () => done(false);
      document.head.append(script);
      setTimeout(done, LOAD_TIME, false);
    }).then(ok => { if (!ok) loading = null; return ok; });
    return loading;
  }

  /* המנוע מנסה כמה רזולוציות ברצף. אם המשתמש סירב, עוצרים מיד כדי שלא יופיעו בקשות חוזרות */
  let ask = null;
  function askOnce() {
    const media = navigator.mediaDevices, real = media.getUserMedia.bind(media);
    let refused = null;
    ask = media.getUserMedia = async wanted => {
      if (refused) throw refused;
      try { return await real(wanted); } catch (err) { if (err.name === 'NotAllowedError') refused = err; throw err; }
    };
  }
  function askNormally() { if (ask) { delete navigator.mediaDevices.getUserMedia; ask = null; } }

  function fit() {
    if (!canvas) return;
    const k = Math.min(devicePixelRatio || 1, 2);
    canvas.width = Math.round(innerWidth * k); canvas.height = Math.round(innerHeight * k);
  }

  /*
    פותחת מצלמה ומעקב. onPose נקראת בכל תמונה עם מיקום הטלפון, כיוונו והיטל המצלמה.
    מחזירה 'open', 'cancelled', 'denied', 'missing' או 'no-ar' כשצריך לעבור למצלמה רגילה.
  */
  async function open(onPose, onLost) {
    close();
    const mine = ticket;
    const ready = await load();
    if (mine !== ticket) return 'cancelled';
    if (!ready || !XR8.XrDevice.isDeviceBrowserCompatible({ allowedDevices: XR8.XrConfig.device().MOBILE })) return 'no-ar';

    canvas = document.createElement('canvas');
    canvas.id = 'ar'; canvas.setAttribute('aria-hidden', 'true');
    document.getElementById('video').after(canvas);
    fit();

    askOnce();
    return new Promise(done => {
      let opened = false;
      const timer = setTimeout(() => fail('no-ar'), START_TIME);
      settle = result => { clearTimeout(timer); settle = null; done(result); };
      const fail = why => {
        if (mine !== ticket) return;
        const finish = settle;
        settle = null;
        close();
        if (finish) finish(why); else onLost();
      };
      XR8.addCameraPipelineModules([
        XR8.GlTextureRenderer.pipelineModule(),
        XR8.XrController.pipelineModule(),
        {
          name: 'agri-worlds',
          onStart: () => XR8.XrController.updateCameraProjectionMatrix({ origin: { x: 0, y: HEIGHT, z: 0 }, facing: { w: 1, x: 0, y: 0, z: 0 } }),
          onDeviceOrientationChange: () => setTimeout(fit, 250),
          onCameraStatusChange: ({ status, reason }) => {
            if (status === 'failed') setTimeout(fail, 0, { DENY_CAMERA: 'denied', NO_CAMERA: 'missing' }[reason] || 'no-ar');
          },
          onUpdate: ({ processCpuResult }) => {
            const r = processCpuResult.reality;
            if (mine !== ticket || !r || !r.intrinsics) return;
            if (!opened) { opened = true; settle('open'); }
            onPose({ position: r.position, rotation: r.rotation, lens: r.intrinsics, steady: r.trackingStatus === 'NORMAL' });
          },
          onException: err => { console.warn('8th Wall:', err); setTimeout(fail, 0, 'no-ar'); }
        }
      ]);
      XR8.run({ canvas, allowedDevices: XR8.XrConfig.device().MOBILE, cameraConfig: { direction: XR8.XrConfig.camera().BACK } });
    });
  }

  /* מציבה מחדש את תחילת השביל מול הטלפון */
  const recenter = () => { if (canvas) XR8.XrController.recenter(); };

  function close() {
    ticket++;
    if (settle) settle('cancelled');
    if (!canvas) return;
    try { XR8.stop(); XR8.clearCameraPipelineModules(); } catch (err) { console.warn(err); }
    canvas.remove(); canvas = null; askNormally();
  }

  addEventListener('resize', () => setTimeout(fit, 250));
  return { load, open, close, recenter };
})();
