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
  let current = null, hint = '', hintTimer = 0, depth = 0, scroll = 0;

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
    shown = ',';
    Overlay.start(w, news); walk(false);
    $('world-name').focus({ preventScroll: true });
    startWalking(w);
  }

  /* שורת ההנחיה מתחת לשם העולם. עם זמן, חוזרים אחריו להנחיה הקבועה */
  function say(text, time) {
    clearTimeout(hintTimer);
    if (!time) hint = text;
    $('walk').textContent = text; $('walk').hidden = !text;
    if (time) hintTimer = setTimeout(() => say(hint), time);
  }

  /* קודם אישור התנועה ורק אחריו המצלמה, כי אייפון מבקש אותו רק מיד אחרי לחיצה */
  async function startWalking(w) {
    guide();
    const asks = typeof DeviceMotionEvent !== 'undefined' && DeviceMotionEvent.requestPermission;
    const sensor = Steps.start(n => { if (!Card.shown) Trail.step(n); }, Trail.gazeAt, Trail.lift);
    sensor.then(works => Log.add('motion: ' + works));
    if (asks) { await Promise.race([sensor, granted()]); if (current !== w) return; }
    openCamera();
  }
  const granted = () => new Promise(done => addEventListener('devicemotion', done, { once: true }));
  const guide = () => say('הסתכלו סביב, לכו קדימה ולחצו על אלמנטים');

  /* ---------- הכפתורים ---------- */
  const SIDE = { 1: 'ימינה', '-1': 'שמאלה' };
  let shown = ',';
  function walk(on) { Trail.walk(on); $('go').textContent = on ? 'לעצור' : 'ללכת קדימה'; $('go').classList.toggle('on', on); }

  /* מה קורה על השביל: הגענו לתחנה, או שיש פיצול לפנינו. הכפתורים נדלקים רק לפני פיצול, לצד שאליו הוא פונה */
  function news({ reached, fork, turn, aside, visited, total }) {
    if ($('ahead').hidden === aside) $('ahead').hidden = !aside;
    const now = [fork, turn].join();
    if (now !== shown) {
      shown = now;
      for (const [id, side] of [['right', 1], ['left', -1]]) {
        $(id).disabled = fork !== side && turn !== side;
        $(id).setAttribute('aria-pressed', turn === side);
      }
      say(fork ? `פיצול לפנינו: ${SIDE[fork]}, או להמשיך בשביל` : turn ? `פונים ${SIDE[turn]}` : '');
    }
    if (reached) say(visited === total ? `ביקרתם בכל ${total} התחנות!` : `תחנה ${reached.id}. ביקרתם ב-${visited} מתוך ${total}`, 2800);
  }

  /* שורת המצב בתחתית המסך. לחיצה פותחת את היומן */
  const VERSION = 18;
  const state = text => { $('state').textContent = `גרסה ${VERSION} · ${text}`; Log.add('state: ' + text); };

  /* הרקע הוא תמיד המצלמה. הרקע המאויר מופיע רק כשאי אפשר לפתוח אותה */
  let reopened = 0;
  async function openCamera() {
    const w = current;
    state('פותחים מצלמה');
    $('notice').hidden = true; $('opening').hidden = false; $('retry').disabled = true;
    const result = await Camera.open(cameraLost);
    if (result === 'cancelled' || current !== w) return;
    $('opening').hidden = true;
    if (result !== 'open') { fallback(result); return; }
    $('world').classList.add('live'); state('מצלמה פועלת');
  }
  function cameraLost() {
    if (!current) return;
    if (reopened++ < 3) openCamera(); else fallback('lost');
  }
  function fallback(why) {
    $('world').classList.remove('live');
    state('בלי מצלמה');
    $('opening').hidden = true;
    $('notice-text').textContent = MESSAGES[why] || MESSAGES.unknown;
    $('notice').hidden = false; $('retry').disabled = false;
  }

  function home() {
    Card.close();
    Camera.close(); Steps.stop(); Overlay.stop(); say(''); reopened = 0; $('log').hidden = true;
    $('world').classList.remove('live');
    const from = current; current = null; depth = 0;
    show('home');
    window.scrollTo(0, scroll);
    if (from) $('world-' + from.id).focus({ preventScroll: true });
  }
  function back() {
    const pushed = depth;
    home();
    if (pushed) history.go(-pushed);
  }

  $('enter').onclick = enter;
  $('retry').onclick = () => { reopened = 0; openCamera(); };
  $('state').onclick = () => { $('log').textContent = Log.text(); $('log').hidden = !$('log').hidden; };
  $('go').onclick = () => walk(!Trail.walking);
  $('ahead').onclick = Trail.straight;
  /* גרירה באצבע או בעכבר מזיזה את המבט, גם כשאין חיישן */
  let held = null, tap = null;
  const sky = $('stations');
  sky.addEventListener('pointerdown', e => {
    if (e.target !== sky) return;
    held = { x: e.clientX, y: e.clientY }; tap = { x: e.clientX, y: e.clientY, at: e.timeStamp }; try { sky.setPointerCapture(e.pointerId); } catch {} });
  sky.addEventListener('pointermove', e => {
    if (!held) return;
    if (tap && Math.hypot(e.clientX - tap.x, e.clientY - tap.y) > 10) tap = null;
    const k = 1.2 / sky.clientHeight;
    Trail.dragBy((e.clientX - held.x) * k, (e.clientY - held.y) * k);
    held = { x: e.clientX, y: e.clientY };
  });
  /* לחיצה קצרה בלי גרירה היא בחירה באלמנט. החלון עוצר את ההליכה, וכפתור "חזרה" של הטלפון סוגר אותו */
  sky.addEventListener('pointerup', e => {
    const box = sky.getBoundingClientRect(), kind = tap && e.timeStamp - tap.at < 600 && Overlay.pick(e.clientX - box.left, e.clientY - box.top);
    tap = null;
    if (kind) setTimeout(() => openCard(kind));        // אחרי שהלחיצה נגמרה, כדי שלא תיפול על החלון
  });
  function openCard(kind) {
    if (!current || !Card.open(kind, current)) return;
    walk(false);
    if (depth && remember('pushState', 'card')) depth = 2;
  }
  const closeCard = () => { if (depth === 2) history.back(); else Card.close(); };
  $('card-close').onclick = closeCard;
  $('card').onclick = e => { if (e.target === $('card')) closeCard(); };
  for (const end of ['pointerup', 'pointercancel']) sky.addEventListener(end, () => { held = null; });
  $('right').onclick = () => Trail.choose(1);
  $('left').onclick = () => Trail.choose(-1);
  document.querySelectorAll('[data-back]').forEach(b => { b.onclick = back; });
  addEventListener('popstate', () => { if (Card.shown) { Card.close(); if (depth === 2) depth = 1; } else if (current) home(); });        // כפתור "חזרה" של הטלפון
  addEventListener('pagehide', () => { if (current) home(); });        // סגירת הדף מכבה את המצלמה
  addEventListener('keydown', e => {
    if (!current) return;
    if (Card.shown) { if (e.key === 'Escape') closeCard(); return; }
    if (e.key === 'Escape') { back(); return; }
    if (document.body.dataset.screen !== 'world') return;
    if (e.key === 'ArrowUp') walk(true);
    if (e.key === 'ArrowDown') walk(false);
    if (e.key === 'ArrowRight') Trail.choose(1);
    if (e.key === 'ArrowLeft') Trail.choose(-1);
  });
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
  show('home');
}
