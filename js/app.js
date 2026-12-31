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
  let current = null, hint = '', hintTimer = 0, depth = 0, scroll = 0, steps = 0, mode = '', motion;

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
    AR.load();                                   // מתחילים להוריד את המנוע בזמן שקוראים
  }

  function enter() {
    const w = current;
    $('world').style.setProperty('--color', w.color);
    $('backdrop').src = w.backdrop; $('world-name').textContent = w.name;
    show('world'); remember('replaceState', 'world');
    lastFork = false; unseen = told = 0;
    Overlay.start(w, news);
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
    steps = 0; motion = undefined; say('');
    const asks = typeof DeviceMotionEvent !== 'undefined' && DeviceMotionEvent.requestPermission;
    const sensor = Steps.start(n => {
      steps += n; motion = true; Trail.step(n); Overlay.refresh();
      if (mode === 'screen') guide();
    }, angle => { Trail.turn(angle); });
    sensor.then(works => { motion = works; if (current === w && mode === 'screen' && !steps) guide(); });
    if (asks) { await Promise.race([sensor, granted()]); if (current !== w) return; }
    openCamera();
  }
  const granted = () => new Promise(done => addEventListener('devicemotion', done, { once: true }));
  const guide = () => say(!motion ? 'גררו למטה כדי להתקדם, ולצדדים כדי לפנות' : steps ? steps + ' צעדים' : 'התחילו ללכת, השביל יתקדם אתכם');

  /* מה קורה על השביל: הגענו לתחנה, או שיש פיצול לפנינו */
  let lastFork = false, unseen = 0, told = 0;
  function news({ reached, fork, back, seen, side, visited, total }, dt) {
    if (reached) say(visited === total ? `ביקרתם בכל ${total} התחנות!` : `תחנה ${reached.id}. ביקרתם ב-${visited} מתוך ${total}`, 2800);
    else if (fork && !lastFork && mode && told++ < 2) say(motion || mode === 'ar' ? 'השביל מתפצל. פנו לכיוון שתרצו' : 'השביל מתפצל. גררו לצדדים כדי לפנות', 2600);
    if (back) say('התרחקתם, אז השביל חזר אליכם', 3000);
    // השביל לא במסך? אומרים איפה הוא
    unseen = seen || mode !== 'ar' ? 0 : unseen + dt;
    if (unseen > 1.5) {
      unseen = -3;
      const far = Math.abs(side);
      say(far < .6 ? 'הטו את הטלפון אל הרצפה כדי לראות את השביל' : far > 2.3 ? 'השביל מאחוריכם. הסתובבו' : side > 0 ? 'השביל משמאלכם. פנו שמאלה' : 'השביל מימינכם. פנו ימינה', 3500);
    }
    lastFork = fork;
  }

  /* מנסים קודם AR. אם הטלפון לא מתאים, פותחים מצלמה רגילה והשביל מתקדם לפי הצעדים */
  async function openCamera() {
    const w = current;
    mode = '';
    $('notice').hidden = true; $('opening').hidden = false; $('retry').disabled = true;
    let result = await AR.open(follow, () => fallback('lost'));
    if (result === 'cancelled' || current !== w) return;
    if (result === 'open') { mode = 'ar'; $('opening').hidden = true; $('again').hidden = false; $('world').classList.add('live'); return; }
    if (result === 'no-ar') result = await Camera.open(() => fallback('lost'));
    if (result === 'cancelled' || current !== w) return;
    $('opening').hidden = true;
    if (result === 'open') { mode = 'screen'; $('world').classList.add('live'); if (!steps) guide(); }
    else fallback(result);
  }

  /* מיקום הטלפון ממנוע ה-AR, בכל תמונה */
  let steady = false;
  function follow(pose) {
    Overlay.setPose(pose);
    if (mode === 'ar' && pose.steady === steady && hint) return;
    steady = pose.steady;
    say(steady ? 'השבילים על הרצפה. לכו לאורכם' : 'כוונו את הטלפון לרצפה והזיזו אותו לאט');
  }
  function fallback(why) {
    $('world').classList.remove('live');
    AR.close(); Overlay.setPose(null);
    mode = 'screen'; $('again').hidden = true;
    if (!steps) guide();
    $('opening').hidden = true;
    $('notice-text').textContent = MESSAGES[why] || MESSAGES.unknown;
    $('notice').hidden = false; $('retry').disabled = false;
  }

  function home() {
    AR.close(); Camera.close(); Steps.stop(); Overlay.stop(); say(''); mode = ''; $('again').hidden = true;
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
  $('again').onclick = () => { Trail.face(); Overlay.refresh(); };
  // גרירה למטה מקדמת על השביל, גם בלי חיישן תנועה
  let finger = null;                                                 // וגרירה לצד פונה
  $('world').addEventListener('pointerdown', e => { finger = e; });
  addEventListener('pointermove', e => {
    if (!finger || !current) return;
    Trail.drag((e.clientX - finger.clientX) / innerWidth, (e.clientY - finger.clientY) / innerHeight);
    finger = e; Overlay.refresh();
  });
  for (const end of ['pointerup', 'pointercancel']) addEventListener(end, () => { finger = null; });
  document.querySelectorAll('[data-back]').forEach(b => { b.onclick = back; });
  addEventListener('popstate', () => { if (current) home(); });        // כפתור "חזרה" של הטלפון
  addEventListener('pagehide', () => { if (current) home(); });        // סגירת הדף מכבה את המצלמה
  addEventListener('keydown', e => {
    if (!current) return;
    if (e.key === 'Escape') { back(); return; }
    const move = { ArrowUp: [0, .2], ArrowDown: [0, -.1], ArrowLeft: [.15, 0], ArrowRight: [-.15, 0] }[e.key];
    if (move && document.body.dataset.screen === 'world') { Trail.drag(...move); Overlay.refresh(); }
  });
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
  show('home');
}
