/* מעבר בין המסכים: עולמות ← מסך קצר ← בתוך העולם */
{
  const $ = id => document.getElementById(id);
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
    $('world').style.setProperty('--color', w.color); $('world').style.setProperty('--tint', w.tint);
    $('world-name').textContent = w.name; $('world-name').classList.toggle('long', w.name.length > 20);
    show('world'); remember('replaceState', 'world');
    shown = ',';
    for (const id of ['right', 'left']) $(id).hidden = !(WORLD3D[w.id].forks || WORLD3D[w.id].mirror);
    $('go').textContent = 'ללכת קדימה'; $('go').classList.remove('on');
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

  /* אישור התנועה מבוקש מיד אחרי הלחיצה, כי אייפון מרשה לבקש אותו רק אז. בינתיים העולם נבנה */
  async function startWalking(w) {
    guide();
    Steps.start(n => { if (!Card.shown && !Station.open && !Station.busy) Trail.step(n); }, Trail.gazeAt, Trail.lift).then(works => Log.add('motion: ' + works));
    state('בונים את העולם'); $('notice').hidden = true; $('opening').hidden = false; $('bar').style.width = '4%';
    try {
      const open = await Engine.start(w, news, k => { if (current === w) $('bar').style.width = 4 + k * 96 + '%'; });
      if (!open || current !== w) return;
      state('העולם פועל');
    } catch (e) {
      if (current !== w) return;
      Log.add('engine: ' + e.message); state('העולם לא נפתח');
      $('notice-text').textContent = 'העולם לא נפתח בדפדפן הזה. נסו לעדכן את הדפדפן, או לפתוח את הקישור ב-Chrome או ב-Safari.'; $('notice').hidden = false;
    }
    $('opening').hidden = true;
  }
  const guide = () => say('הסתכלו סביב, לכו קדימה ולחצו על אלמנטים');

  /* ---------- הכפתורים ---------- */
  const SIDE = { 1: 'ימינה', '-1': 'שמאלה' };
  let shown = ',';
  let ended = false;
  function walk(on) {
    if (on && ended) { Engine.restart(); ended = false; say(hint); }
    Trail.walk(on); label();
  }
  function label() { $('go').textContent = Trail.walking ? 'לעצור' : ended ? 'מסע מההתחלה' : 'ללכת קדימה'; $('go').classList.toggle('on', Trail.walking); }

  /* מה קורה על השביל: עברנו אלמנט, הגענו לפיצול או לסוף. הכפתורים נדלקים רק לפני פיצול */
  function news({ gate, fork, both, turn, aside, end }) {
    if ($('ahead').hidden === aside) $('ahead').hidden = !aside;
    Station.arrive(gate);
    const now = [fork, both, turn].join();
    if (now !== shown) {
      shown = now;
      for (const [id, side] of [['right', 1], ['left', -1]]) { $(id).disabled = !both && fork !== side && turn !== side; $(id).setAttribute('aria-pressed', turn === side); }
      if (both) say(`${WORLD3D[current.id].mirror.ask} ממשיכים ${SIDE[turn]}`); else if (fork) say(turn ? `פונים ${SIDE[turn]}` : `פיצול לפנינו: ${SIDE[fork]}, או להמשיך בשביל`); else guide();
    }
    if (end !== ended) { ended = end; if (end) say('סוף המסע! אפשר לצאת אליו שוב מההתחלה'); }
    label();
  }

  /* שורת המצב בתחתית המסך. לחיצה פותחת את היומן */
  const VERSION = 24;
  const state = text => { $('state').textContent = `גרסה ${VERSION} · ${text}`; Log.add('state: ' + text); };

  function home() {
    Card.close();
    Engine.stop(); Steps.stop(); say(''); ended = false; $('log').hidden = true; $('opening').hidden = true; $('notice').hidden = true;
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
  $('state').onclick = () => { $('log').textContent = Log.text(); $('log').hidden = !$('log').hidden; };
  $('go').onclick = () => walk(!Trail.walking);
  $('ahead').onclick = Trail.straight;
  /* גרירה באצבע או בעכבר מזיזה את המבט, גם כשאין חיישן */
  let held = null, tap = null;
  const sky = $('scene');
  sky.addEventListener('pointerdown', e => {
    if (e.target !== sky) return;
    held = { x: e.clientX, y: e.clientY }; tap = { x: e.clientX, y: e.clientY, at: e.timeStamp }; try { sky.setPointerCapture(e.pointerId); } catch {} });
  sky.addEventListener('pointermove', e => {
    if (!held) return;
    if (tap && Math.hypot(e.clientX - tap.x, e.clientY - tap.y) > 10) tap = null;
    const k = 1.2 / sky.clientHeight;
    if (Station.open) { Station.spin((e.clientX - held.x) * k); held = { x: e.clientX, y: e.clientY }; return; }        // בתוך תחנה הגרירה מסובבת את הדגם
    Trail.dragBy((e.clientX - held.x) * k, (e.clientY - held.y) * k);
    held = { x: e.clientX, y: e.clientY };
  });
  /* לחיצה קצרה בלי גרירה היא בחירה באלמנט. החלון עוצר את ההליכה, וכפתור "חזרה" של הטלפון סוגר אותו */
  sky.addEventListener('pointerup', e => {
    const box = sky.getBoundingClientRect(), kind = tap && Station.held < 0 && e.timeStamp - tap.at < 600 && Engine.pick(e.clientX - box.left, e.clientY - box.top);
    tap = null;
    if (kind) setTimeout(() => openCard(kind));        // אחרי שהלחיצה נגמרה, כדי שלא תיפול על החלון
  });
  function openCard(kind) {
    if (!current || !Card.open(kind, current)) return;
    walk(false);
    if (depth && remember('pushState', 'card')) depth = 2;
  }
  /* תחנות הלימוד: כניסה היא עוד שלב בהיסטוריה, כדי שכפתור "חזרה" של הטלפון יוציא מהתחנה ולא מהעולם */
  Station.on({ walk: () => walk(true), opened() { if (depth && remember('pushState', 'station')) depth = 2; }, closed() { if (depth === 2) { depth = 1; skip = true; history.back(); } }, back: () => Station.leave() });
  let skip = false;
  const closeCard = () => { if (depth === 2) history.back(); else Card.close(); };
  $('card-close').onclick = closeCard;
  $('card').onclick = e => { if (e.target === $('card')) closeCard(); };
  for (const end of ['pointerup', 'pointercancel']) sky.addEventListener(end, () => { held = null; });
  $('right').onclick = () => Engine.choose(1);
  $('left').onclick = () => Engine.choose(-1);
  $('tags').onclick = e => { const b = e.target.closest('.tag'); if (b) openCard(b.dataset.kind); };
  document.querySelectorAll('[data-back]').forEach(b => { b.onclick = back; });
  addEventListener('popstate', () => { if (skip) { skip = false; return; } if (Station.open) { if (depth === 2) depth = 1; Station.leave(); return; } if (Card.shown) { Card.close(); if (depth === 2) depth = 1; } else if (current) home(); });        // כפתור "חזרה" של הטלפון
  addEventListener('pagehide', () => { if (current) home(); });        // סגירת הדף עוצרת את העולם
  addEventListener('keydown', e => {
    if (!current) return;
    if (Card.shown) { if (e.key === 'Escape') closeCard(); return; }
    if (Station.open) { if (e.key === 'Escape') Station.leave(); if (e.key === 'ArrowLeft') Station.forward(); if (e.key === 'ArrowRight') Station.previous(); return; }
    if (e.key === 'Escape') { back(); return; }
    if (document.body.dataset.screen !== 'world') return;
    if (e.key === 'ArrowUp') walk(true);
    if (e.key === 'ArrowDown') walk(false);
    if (e.key === 'ArrowRight') Engine.choose(1);
    if (e.key === 'ArrowLeft') Engine.choose(-1);
  });
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
  show('home');
}
