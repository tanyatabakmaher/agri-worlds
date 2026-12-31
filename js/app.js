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
      if (mode === 'screen' && steps === n) guide();
    }, angle => { Trail.turn(angle); }, pitch => { Trail.lift(pitch); });
    sensor.then(works => { Log.add('motion: ' + works); motion = works; if (current === w && mode === 'screen' && !steps) guide(); });
    if (asks) { await Promise.race([sensor, granted()]); if (current !== w) return; }
    openCamera();
  }
  const granted = () => new Promise(done => addEventListener('devicemotion', done, { once: true }));
  const guide = () => say(!motion ? 'גררו למטה כדי להתקדם, ולצדדים כדי לפנות' : steps ? 'לכו, והשביל יימשך לאן שתפנו' : 'כוונו את הטלפון לרצפה והתחילו ללכת');

  /* מה קורה על השביל: הגענו לתחנה, יש פיצול לפנינו, או שהשביל לא במסך */
  let lastFork = false, unseen = 0, told = 0;
  function news({ reached, fork, seen, visited, total }, dt) {
    if (reached) say(visited === total ? `ביקרתם בכל ${total} התחנות!` : `תחנה ${reached.id}. ביקרתם ב-${visited} מתוך ${total}`, 2800);
    else if (fork && !lastFork && mode && told++ < 3) say(motion ? 'השביל מתפצל. פנו לכיוון שתרצו' : 'השביל מתפצל. גררו לצדדים כדי לפנות', 2600);
    lastFork = fork;
    unseen = seen || !mode ? 0 : unseen + dt;
    if (unseen > 1.5) { unseen = -4; say('הטו את הטלפון אל הרצפה כדי לראות את השביל', 3000); }
  }

  /* שורת המצב בתחתית המסך. לחיצה פותחת את היומן */
  const VERSION = 8;
  const state = text => { $('state').textContent = `גרסה ${VERSION} · ${text}`; Log.add('state: ' + (mode || 'opening')); };

  /*
    קודם המצלמה, כך שרואים את החדר מיד. אחריה מנוע ה-AR מצטרף אליה.
    אם המנוע נכשל או נעצר, המצלמה נשארת והשביל מתקדם לפי הצעדים. הרקע המאויר מופיע רק כשאין מצלמה בכלל.
  */
  let reopened = 0;
  async function openCamera() {
    const w = current;
    AR.close(); Overlay.setPose(null); mode = ''; steady = null;
    state('פותחים מצלמה');
    $('notice').hidden = true; $('opening').hidden = false; $('retry').disabled = true;
    const result = await Camera.open(cameraLost);
    if (result === 'cancelled' || current !== w) return;
    $('opening').hidden = true;
    if (result !== 'open') { fallback(result); return; }
    $('world').classList.add('live'); mode = 'screen'; state('מצלמה, טוענים מעקב');
    guide();
    const tracking = await AR.open(Camera.stream, follow, trackingLost);
    if (current !== w || !Camera.stream) return;
    if (!tracking) { if (mode === 'screen') trackingLost(); return; }
    mode = 'ar'; state('מצלמה ומעקב מלא'); $('video').pause();
  }
  function trackingLost() {
    Overlay.setPose(null); mode = 'screen'; state('מצלמה, לפי צעדים');
    if (Camera.stream) Camera.play(); guide();
  }
  function cameraLost() {
    if (!current) return;
    if (reopened++ < 3) openCamera(); else fallback('lost');
  }

  /* מיקום הטלפון ממנוע ה-AR, בכל תמונה */
  let steady = null;
  function follow(pose) {
    Overlay.setPose(pose);
    if (mode !== 'ar' || pose.steady === steady) return;
    steady = pose.steady;
    say(steady ? 'לכו, והשביל יימשך לאן שתפנו' : 'כוונו את הטלפון לרצפה והזיזו אותו לאט');
  }
  function fallback(why) {
    $('world').classList.remove('live');
    AR.close(); Overlay.setPose(null);
    mode = 'screen'; state('בלי מצלמה'); guide();
    $('opening').hidden = true;
    $('notice-text').textContent = MESSAGES[why] || MESSAGES.unknown;
    $('notice').hidden = false; $('retry').disabled = false;
  }

  function home() {
    AR.close(); Camera.close(); Steps.stop(); Overlay.stop(); say(''); mode = ''; steady = null; reopened = 0; $('log').hidden = true;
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
  $('retry').onclick = () => { reopened = 0; openCamera(); };
  $('state').onclick = () => { $('log').textContent = Log.text(); $('log').hidden = !$('log').hidden; };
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
