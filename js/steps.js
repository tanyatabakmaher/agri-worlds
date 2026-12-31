/* זיהוי צעדים מחיישן התנועה. הנתונים נקראים בטלפון בלבד ולא נשמרים. */
const Steps = (() => {
  const RISE = .8, FALL = -.25;           // כמה התאוצה עולה ויורדת בצעד (מטר לשנייה בריבוע)
  const MIN_GAP = 280, MAX_GAP = 1300;    // זמן סביר בין שני צעדים (אלפיות שנייה)
  let onStep = null, onReady = null, ticket = 0;
  let fast = null, slow = null, before = 0, armed = true, lastPeak = 0, walking = false;

  function read(e) {
    const a = e.accelerationIncludingGravity;
    if (!a || a.x === null || a.x === undefined) return;
    if (onReady) { onReady(); onReady = null; }
    const size = Math.hypot(a.x, a.y, a.z), now = e.timeStamp || performance.now();
    if (fast === null) { fast = slow = size; before = now; return; }
    const dt = Math.min(100, Math.max(1, now - before)); before = now;
    fast += (size - fast) * (1 - Math.exp(-dt / 60));       // מנקה רעד קטן
    slow += (size - slow) * (1 - Math.exp(-dt / 700));      // כוח הכבידה
    const wave = fast - slow;
    if (wave < FALL) armed = true;
    if (!armed || wave < RISE || now - lastPeak < MIN_GAP) return;
    // תנועה בודדת אינה הליכה: סופרים מהצעד השני ברצף
    const steady = now - lastPeak < MAX_GAP;
    armed = false; lastPeak = now;
    if (steady) onStep(walking ? 1 : 2);
    walking = steady;
  }

  /* חייבת להיקרא מתוך לחיצה, כי אייפון מבקש אישור. מחזירה true אם החיישן פועל. */
  async function start(callback) {
    stop();
    const mine = ticket;
    if (typeof DeviceMotionEvent === 'undefined') return false;
    if (typeof DeviceMotionEvent.requestPermission === 'function') {
      try { if (await DeviceMotionEvent.requestPermission() === 'denied') return false; } catch { return false; }
      if (mine !== ticket) return false;
    }
    onStep = callback;
    return new Promise(done => {
      onReady = () => done(true);
      addEventListener('devicemotion', read);
      setTimeout(() => { if (mine === ticket && onReady) done(false); }, 1500);
    });
  }
  function stop() {
    ticket++;
    removeEventListener('devicemotion', read);
    onStep = onReady = fast = slow = null;
    armed = true; walking = false; lastPeak = 0;
  }
  return { start, stop };
})();
