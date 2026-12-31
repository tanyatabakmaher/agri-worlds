/* זיהוי צעדים וכיוון המבט מחיישני הטלפון. הנתונים נקראים בטלפון בלבד ולא נשמרים. */
const Steps = (() => {
  const APPLE = /iPhone|iPad|iPod|Macintosh/.test(navigator.userAgent);
  const RISE = .32, FIRST = .4, FALL = -.12;  // כמה התאוצה עולה ויורדת בצעד (מטר לשנייה בריבוע)
  const MIN_GAP = 300, MAX_GAP = 1300;    // זמן סביר בין שני צעדים (אלפיות שנייה)
  let onStep = null, onLook = null, onLift = null, tilt = null, onReady = null, ticket = 0;
  let fast = null, slow = null, before = 0, armed = true, lastPeak = -1e9, waiting = false;

  function read(e) {
    const a = e.accelerationIncludingGravity;
    if (!a || a.x === null || a.x === undefined) return;
    if (onReady) { onReady(); onReady = null; }
    const size = Math.hypot(a.x, a.y, a.z), now = e.timeStamp || performance.now();
    if (fast === null) { fast = slow = size; before = now; return; }
    const dt = Math.min(100, Math.max(1, now - before)); before = now;
    // הטיה: כמה המצלמה פונה למטה. שוב, באייפון הכבידה הפוכה
    if (size > 4) {
      const now = Math.asin(Math.max(-1, Math.min(1, a.z / size * (APPLE ? 1 : -1))));
      tilt = tilt === null ? now : tilt + (now - tilt) * (1 - Math.exp(-dt / 160));
      onLift(Math.max(-1.35, Math.min(.5, tilt)));
    }
    fast += (size - fast) * (1 - Math.exp(-dt / 60));       // מנקה רעד קטן
    slow += (size - slow) * (1 - Math.exp(-dt / 700));      // כוח הכבידה
    const wave = fast - slow;
    if (wave < FALL) armed = true;
    const walking = now - lastPeak < MAX_GAP;
    if (!armed || wave < (walking ? RISE : FIRST) || now - lastPeak < MIN_GAP) return;
    armed = false; lastPeak = now;
    // תנודה אחת יכולה להיות סתם תנועת יד. סופרים רק כשבאה אחריה עוד אחת, ואז סופרים את שתיהן
    if (!walking) { waiting = true; return; }
    onStep(waiting ? 2 : 1); waiting = false;
  }

  /* לאן המצלמה האחורית פונה: yaw שמאלה מהצפון שהטלפון בחר, pitch למעלה מהאופק. ברדיאנים */
  let heading = null;
  function aim(e) {
    if (e.alpha === null || e.beta === null || e.gamma === null || !onLook) return;
    const [a, b, g] = [e.alpha, e.beta, e.gamma].map(v => v * Math.PI / 180), { sin, cos } = Math;
    const x = -(cos(a) * sin(g) + cos(g) * sin(a) * sin(b)), y = -(sin(a) * sin(g) - cos(a) * cos(g) * sin(b)), z = -cos(b) * cos(g);
    // כשהטלפון שוכב כמעט ישר אין לו כיוון ברור, אז נשארים בכיוון האחרון
    if (heading === null || Math.hypot(x, y) > .2) heading = Math.atan2(-x, y);
    onLook(heading, Math.asin(Math.max(-1, Math.min(1, z))));
  }

  /* חייבת להיקרא מתוך לחיצה, כי אייפון מבקש אישור. מחזירה true אם החיישן פועל. */
  async function start(stepped, looked, lifted) {
    stop();
    const mine = ticket;
    if (typeof DeviceMotionEvent === 'undefined') return false;
    // שני החיישנים מבקשים אישור באותה לחיצה. באייפון זו שאלה אחת
    if (typeof DeviceOrientationEvent !== 'undefined' && DeviceOrientationEvent.requestPermission) DeviceOrientationEvent.requestPermission().catch(() => {});
    if (typeof DeviceMotionEvent.requestPermission === 'function') {
      try { if (await DeviceMotionEvent.requestPermission() === 'denied') return false; } catch { return false; }
      if (mine !== ticket) return false;
    }
    onStep = stepped; onLook = looked; onLift = lifted;
    return new Promise(done => {
      onReady = () => done(true);
      addEventListener('devicemotion', read); addEventListener('deviceorientation', aim);
      setTimeout(() => { if (mine === ticket && onReady) done(false); }, 1500);
    });
  }
  function stop() {
    ticket++;
    removeEventListener('devicemotion', read); removeEventListener('deviceorientation', aim); heading = null;
    tilt = onStep = onLook = onLift = onReady = fast = slow = null;
    armed = true; waiting = false; lastPeak = -1e9;
  }
  return { start, stop };
})();
