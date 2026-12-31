/* מעבר בין המסכים: עולמות ← מסך קצר ← בתוך העולם */
{
  const $ = id => document.getElementById(id);
  const MESSAGES = {
    denied: 'אין אישור להשתמש במצלמה, אז העולם נפתח על רקע מאויר. כדי לראות אותו סביבכם, אשרו את המצלמה בהגדרות האתר בדפדפן ונסו שוב.',
    missing: 'לא נמצאה מצלמה במכשיר, אז העולם נפתח על רקע מאויר.',
    busy: 'המצלמה תפוסה כרגע. סגרו אפליקציות אחרות שמשתמשות בה ונסו שוב.',
    unsupported: 'הדפדפן הזה לא מאפשר לפתוח מצלמה. פתחו את הקישור ב-Safari או ב-Chrome.',
    lost: 'המצלמה נכבתה, אז העולם עבר לרקע מאויר.',
    unknown: 'המצלמה לא נפתחה, אז העולם עבר לרקע מאויר.'
  };
  let current = null, depth = 0, scroll = 0, steps = 0;

  $('worlds').append(...WORLDS.map(w => {
    const li = document.createElement('li'), b = document.createElement('button'), art = document.createElement('span'), img = new Image(), text = document.createElement('span'), name = document.createElement('strong'), about = document.createElement('span');
    b.type = 'button'; b.id = 'world-' + w.id;
    b.style.setProperty('--color', w.color); b.style.setProperty('--tint', w.tint);
    art.className = 'art'; img.src = w.art; img.alt = ''; art.append(img);
    text.className = 'text'; name.textContent = w.name; about.textContent = w.about; text.append(name, about);
    b.append(art, text); b.onclick = () => choose(w);
    li.append(b);
    return li;
  }));

  function show(id) {
    for (const s of document.querySelectorAll('.screen')) s.hidden = s.id !== id;
    document.body.dataset.screen = id;
  }
  const remember = (method, screen) => { try { history[method]({ screen }, ''); return true; } catch { return false; } };

  function choose(w) {
    scroll = window.scrollY;
    current = w;
    $('intro').style.setProperty('--color', w.color); $('intro').style.setProperty('--tint', w.tint);
    $('intro-art').src = w.art; $('intro-name').textContent = w.name; $('intro-about').textContent = w.about;
    show('intro'); window.scrollTo(0, 0);
    if (remember('pushState', 'intro')) depth = 1;
    $('intro-name').focus({ preventScroll: true });
  }

  function enter() {
    const w = current;
    $('world').style.setProperty('--color', w.color);
    $('backdrop').src = w.backdrop; $('world-name').textContent = w.name;
    show('world'); remember('replaceState', 'world');
    Overlay.start(w);
    $('world-name').focus({ preventScroll: true });
    startWalking(w);
  }

  /* קודם אישור התנועה ורק אחריו המצלמה, כי אייפון מבקש אותו רק מיד אחרי לחיצה */
  async function startWalking(w) {
    steps = 0; $('walk').hidden = true;
    const asks = typeof DeviceMotionEvent !== 'undefined' && DeviceMotionEvent.requestPermission;
    const sensor = Steps.start(n => {
      steps += n; Overlay.advance(n);
      $('walk').textContent = steps + ' צעדים';
    });
    sensor.then(works => {
      if (current !== w || steps) return;
      $('walk').textContent = works ? 'התחילו ללכת, השביל יתקדם אתכם' : 'גררו את השביל למטה כדי להתקדם';
      $('walk').hidden = false;
    });
    if (asks) { await Promise.race([sensor, granted()]); if (current !== w) return; }
    openCamera();
  }
  const granted = () => new Promise(done => addEventListener('devicemotion', done, { once: true }));

  async function openCamera() {
    $('notice').hidden = true; $('opening').hidden = false; $('retry').disabled = true;
    const result = await Camera.open(() => fallback('lost'));
    if (result === 'cancelled') return;
    $('opening').hidden = true;
    if (result === 'open') $('world').classList.add('live');
    else fallback(result);
  }
  function fallback(why) {
    $('world').classList.remove('live');
    $('opening').hidden = true;
    $('notice-text').textContent = MESSAGES[why] || MESSAGES.unknown;
    $('notice').hidden = false; $('retry').disabled = false;
  }

  function home() {
    Camera.close(); Steps.stop(); Overlay.stop();
    $('world').classList.remove('live');
    const from = current; current = null; depth = 0;
    show('home');
    window.scrollTo(0, scroll);
    if (from) $('world-' + from.id).focus({ preventScroll: true });
  }
  function back() {
    const pushed = depth > 0;
    home();
    if (pushed) history.back();
  }

  $('enter').onclick = enter;
  $('retry').onclick = openCamera;
  // גרירה למטה מקדמת על השביל, גם בלי חיישן תנועה
  let finger = null;
  $('world').addEventListener('pointerdown', e => { finger = e.clientY; });
  addEventListener('pointermove', e => { if (finger === null || !current) return; Overlay.drag(e.clientY - finger); finger = e.clientY; });
  for (const end of ['pointerup', 'pointercancel']) addEventListener(end, () => { finger = null; });
  document.querySelectorAll('[data-back]').forEach(b => { b.onclick = back; });
  addEventListener('popstate', () => { if (current) home(); });        // כפתור "חזרה" של הטלפון
  addEventListener('pagehide', () => { if (current) home(); });        // סגירת הדף מכבה את המצלמה
  addEventListener('keydown', e => { 
    if (!current) return;
    if (e.key === 'Escape') back();
    else if (document.body.dataset.screen === 'world' && e.key === 'ArrowUp') Overlay.advance(1);
    else if (document.body.dataset.screen === 'world' && e.key === 'ArrowDown') Overlay.advance(-1);
  });
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
  show('home');
}
