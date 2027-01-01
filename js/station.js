/*
  תחנות הלימוד. אותו מבנה בכל העולמות: שער זהב על במה עגולה, שלט עם מספר ושם, וספר פתוח באור שבפנים.
  מי שנכנס עובר דרך האור אל במה עם דגם גדול, ומתקדם בו צעד אחר צעד. התוכן ב-data/stations.js והדגמים ב-js/stages.
*/
const STAGE3D = {};
const Station = (() => {
  const $ = id => document.getElementById(id), T = THREE, { PI, sin, cos, min, max, abs, tan, atan2 } = Math;
  const AWAY = 4.2, MID = 1.75;       // כמה מטרים לפני השער עוצרים, וגובה מרכז הטבעת שבתוך התחנה
  let K = null, gates = [], held = -1, open = false, step = 0, color = '#2f6b45', call = {};
  let away = [], done = '', flash = 0, dolly = 0, off = 0, turn = 0, spun = 0, job = null, grow = 1, shown = null, next = null;

  /* ---------- השער ---------- */
  const paint = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d')); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return t; };
  const flat = (w, h, map) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map, transparent: true, depthWrite: false, toneMapped: false, fog: false })); m.userData.moves = true; return m; };
  const signArt = (name, mark) => paint(1024, 200, g => {
    g.fillStyle = '#ffc928'; g.beginPath(); g.roundRect(0, 0, 1024, 200, 100); g.fill();
    g.fillStyle = color; g.beginPath(); g.roundRect(12, 12, 1000, 176, 88); g.fill();
    g.fillStyle = '#fff'; g.beginPath(); g.arc(914, 100, 66, 0, 7); g.fill();
    g.textAlign = 'center'; g.textBaseline = 'middle'; g.direction = 'rtl';
    if (mark === 'done') { g.strokeStyle = color; g.lineWidth = 17; g.lineCap = g.lineJoin = 'round'; g.beginPath(); g.moveTo(884, 103); g.lineTo(906, 126); g.lineTo(946, 76); g.stroke(); }
    else { g.fillStyle = color; g.font = '90px "Suez One", Arial'; g.fillText(mark, 914, 105); }
    g.fillStyle = '#fff'; let f = 88; do { g.font = `${f}px "Suez One", Arial`; f -= 4; } while (g.measureText(name).width > 760 && f > 30); g.fillText(name, 436, 104);
  });
  const lightArt = () => paint(512, 512, g => {
    const r = g.createRadialGradient(256, 256, 10, 256, 256, 256); r.addColorStop(0, 'rgba(255,255,255,.92)'); r.addColorStop(.45, 'rgba(255,246,196,.72)'); r.addColorStop(1, 'rgba(255,205,70,.5)');
    g.fillStyle = r; g.beginPath(); g.arc(256, 256, 256, 0, 7); g.fill(); g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = 7; g.lineCap = 'round';
    for (let i = 0; i < 3; i++) { g.beginPath(); for (let a = 0; a < 5.2; a += .05) { const q = 40 + i * 18 + a * 32, b = a + i * 2.1; g.lineTo(256 + cos(b) * q, 256 + sin(b) * q); } g.stroke(); }
  });
  const bookArt = () => paint(256, 256, g => {
    g.fillStyle = color; g.beginPath(); g.moveTo(128, 84); g.quadraticCurveTo(84, 48, 24, 62); g.lineTo(24, 188); g.quadraticCurveTo(84, 174, 128, 208); g.quadraticCurveTo(172, 174, 232, 188); g.lineTo(232, 62); g.quadraticCurveTo(172, 48, 128, 84); g.fill();
    g.strokeStyle = '#fff'; g.lineCap = 'round'; g.lineWidth = 9; g.beginPath(); g.moveTo(128, 88); g.lineTo(128, 200); g.stroke(); g.lineWidth = 7;
    for (const o of [0, 30, 60]) { g.beginPath(); g.moveTo(44, 92 + o); g.quadraticCurveTo(80, 86 + o, 110, 104 + o); g.moveTo(212, 92 + o); g.quadraticCurveTo(176, 86 + o, 146, 104 + o); g.stroke(); }
  });
  function makeGate(st, i, light, book) {
    const { mesh, group, mat } = K, gold = new T.MeshStandardMaterial({ color: '#ffc928', roughness: .28, emissive: '#ff9d00', emissiveIntensity: .42 }), white = new T.MeshStandardMaterial({ color: '#fff', emissive: '#fff', emissiveIntensity: .35, roughness: .6 });
    const ring = group(mesh(new T.CylinderGeometry(1, 1.07, .3, 56), mat('#efe6d2'), 0, -.05, 0), mesh(new T.CylinderGeometry(.8, .86, .1, 56), mat('#fbf5e6'), 0, .15, 0), mesh(new T.TorusGeometry(1.12, .1, 20, 90), gold, 0, 1.3, 0), mesh(new T.TorusGeometry(.985, .022, 8, 90), new T.MeshBasicMaterial({ color: '#fff6cf', toneMapped: false }), 0, 1.3, .03, { cast: false }));
    for (let k = 0; k < 12; k++) { const a = k / 12 * PI * 2 + PI / 12; if (abs(a - PI / 2) > .3) ring.add(mesh(new T.SphereGeometry(.052, 14, 10), white, cos(a) * 1.12, 1.3 + sin(a) * 1.12, .09, { cast: false })); }
    const disc = flat(2.06, 2.06, light), page = flat(.72, .72, book), sign = flat(2.3, .45, signArt(st.name, String(i + 1)));
    disc.position.y = 1.3; page.position.set(0, 1.27, .06); page.renderOrder = 3; sign.position.set(0, 2.52, .16); sign.renderOrder = 4;
    const glow = group(disc, page); K.free(glow); ring.add(sign, glow); K.free(ring);
    return { ring, glow, disc, page, sign };
  }

  /* ---------- הבמה שבתוך התחנה ---------- */
  function makeStage(outside) {
    const { mesh, group, mat } = K, gold = new T.MeshStandardMaterial({ color: '#ffc928', roughness: .28, emissive: '#ff9d00', emissiveIntensity: .42 });
    const g = group(mesh(new T.TorusGeometry(1.42, .075, 20, 100), gold, 0, 0, -.75), mesh(new T.CylinderGeometry(.86, .9, .1, 56), mat('#fbf5e6'), 0, -1, .1), mesh(new T.CylinderGeometry(.98, 1.06, 2, 56), mat('#efe6d2'), 0, -2.05, .1)), spin = new T.Group();
    if (outside) g.add(mesh(new T.CircleGeometry(1.38, 64), new T.MeshBasicMaterial({ color: '#eef6ee', transparent: true, opacity: .86, depthWrite: false, fog: false }), 0, 0, -.77, { cast: false }));        // בחוץ יש הרבה פרטים ברקע, ומסתירים אותם מאחורי הדגם
    g.add(spin); g.userData.spin = spin; return g;
  }
  /* תווית קטנה שתמיד פונה אלינו, לשימוש בדגמים */
  const label = (text, x, y, z = .5, size = .2) => {
    let wide = 0; const map = paint(512, 96, g => { g.font = '56px "Suez One", Arial'; g.direction = 'rtl'; g.textAlign = 'center'; g.textBaseline = 'middle'; wide = min(508, g.measureText(text).width + 60); g.fillStyle = '#fff'; g.beginPath(); g.roundRect(256 - wide / 2, 4, wide, 88, 44); g.fill(); g.fillStyle = '#17352c'; g.fillText(text, 256, 51); });
    const s = new T.Sprite(new T.SpriteMaterial({ map, depthTest: false, depthWrite: false, toneMapped: false, fog: false, transparent: true })); s.scale.set(size * 512 / 96, size, 1); s.position.set(x, y, z); s.renderOrder = 6; s.userData.moves = true; return s;
  };

  function build(kit, world) {
    K = kit; color = world.color; held = -1; away = []; open = false; job = null; flash = dolly = off = 0; shown = next = null; ui();
    const list = STATIONS[world.id] || [], light = list.length && lightArt(), book = list.length && bookArt();
    gates = list.map((st, i) => {
      const at = Trail.frame(st.at).p, from = Trail.at(st.at - AWAY), root = new T.Group(); if (K.height) at.y = K.height(at.x, at.z);
      root.position.copy(at); root.rotation.y = atan2(from.x - at.x, from.z - at.z);
      const g = makeGate(st, i, light, book), stage = makeStage(st.at < K.outdoor); stage.visible = false; stage.position.y = MID; K.free(stage); root.add(g.ring, stage); K.add(root, st.at, st.at, K.both);
      const own = new Set([...K.elements.values()].map(e => e.obj));
      for (let n = K.ranged.length; n--;) { const o = K.ranged[n], a = o.userData.from; if (o === root || own.has(o) || o.isInstancedMesh || a !== o.userData.to || a < st.at - AWAY || a > st.at + 2) continue; if (Math.hypot(o.position.x - at.x, o.position.z - at.z) < 2.3) { o.removeFromParent(); K.ranged.splice(n, 1); } }
      return { ...g, st, i, root, stage, models: {}, done: false, late: Trail.mirror && st.at > Trail.mirror.at ? { x: at.x, turn: root.rotation.y } : null };        // late: אחרי פיצול השער עובר לצד שנבחר, בלי להפוך את הכתב
    });
    Trail.stops(gates.map(g => g.st.at - AWAY));
    const marks = $('marks'); marks.className = list.length > 7 ? 'many' : '';
    marks.replaceChildren(...gates.map(g => { const b = document.createElement('b'); b.textContent = g.i + 1; b.style.right = (g.st.at - AWAY) / Trail.last * 100 + '%'; return b; }));
    K.each(t => { for (const g of gates) if (g.root.visible && g.glow.visible) { g.disc.rotation.z = -t * .5; g.page.position.y = 1.27 + sin(t * 1.8) * .025; } });
  }

  /* ---------- מה שעל המסך ---------- */
  const mode = m => { $('world').dataset.mode = m; };
  function ui() { mode(open ? 'station' : held >= 0 ? 'gate' : 'walk'); $('gate').hidden = open || held < 0; $('station').hidden = !open; }
  const steps = n => n === 1 ? 'צעד אחד ושאלה' : `${n} צעדים ושאלה`;
  /* הגענו לשער, או שעזבנו אותו */
  function arrive(i) {
    if (i === held) return;
    for (const o of away) o.visible = true;
    held = i; const g = gates[i]; away = g ? [...K.elements.values()].filter(e => e.obj && e.s > g.st.at && e.s < g.st.at + 7).map(e => e.obj) : []; for (const o of away) o.visible = false;        // האלמנט הבא לא מציץ מאחורי הבמה
    if (g) { $('gate-name').textContent = g.st.name; $('gate-about').textContent = g.done ? 'כבר הייתם כאן. אפשר להיכנס שוב.' : steps(g.st.steps.length); Trail.aim(g.root.position); } else Trail.aim(null);
    ui();
  }
  function pass() {
    const g = gates[held]; if (!g || job) return;
    g.glow.visible = false; Trail.pass(held); arrive(-1); call.walk();
  }
  function enter() {
    if (held < 0 || open || job) return;
    $('gate').hidden = true; mode('enter');
    job = { t: 0, time: .9, run(u) { dolly = u * u * (AWAY - .7); flash = max(0, u - .45) / .55; }, end() {
      const g = gates[held]; dolly = 0; g.ring.visible = false; g.stage.visible = true; open = true; step = 0; for (const e of K.elements.values()) if (e.obj && e.s > g.st.at - AWAY - 1 && e.s < g.st.at && e.obj.visible) { e.obj.visible = false; away.push(e.obj); }        // גם מה שעומד לידינו לא מסתיר את הבמה
      turn = spun = 0; for (const s of g.st.steps) model(g, s.model); ui(); show(0, true); call.opened(); fade();
    } };
  }
  const fade = () => { job = { t: 0, time: .55, run(u) { flash = 1 - u; }, end() { flash = 0; } }; };
  /* יוצאים מהתחנה. on: סיימנו, וממשיכים ישר במסע */
  function leave(on = false) {
    if (!open || job) return;
    job = { t: 0, time: .35, run(u) { flash = u; }, end() {
      const g = gates[held]; open = false; g.stage.visible = false; g.ring.visible = true; if (shown) shown.visible = false; shown = next = null;
      if (on) { g.glow.visible = false; Trail.pass(held); arrive(-1); } ui(); fade(); call.closed(); if (on) call.walk();
    } };
  }
  function model(g, name) {
    if (g.models[name]) return g.models[name];
    const make = STAGE3D[K.world.id][name], m = new T.Group(); K.free(m);
    if (make) m.add(...[make(K, label)].flat()); else Log.add('missing stage ' + name);
    m.visible = false; g.stage.userData.spin.add(m); K.pack(m); return g.models[name] = m;
  }
  function show(i, now) {
    const g = gates[held], { steps: list, src, ask, name } = g.st, last = i === list.length, s = list[min(i, list.length - 1)];
    step = i; next = model(g, s.model); if (now) { if (shown) shown.visible = false; shown = next; shown.visible = true; grow = 1; } spun = 0;
    $('st-name').textContent = name; $('st-src').textContent = last ? '' : 'מקור: ' + (s.src || src); $('st-src').hidden = last;
    $('st-title').textContent = last ? 'בדיקה קצרה' : s.title; $('st-text').textContent = last ? ask.q : s.text;
    const more = !last && s.more; $('st-more').hidden = !more; $('st-more').setAttribute('aria-expanded', 'false'); $('st-more').textContent = 'עוד פרטים'; $('st-table').hidden = true;
    $('st-table').replaceChildren(...(more || []).flatMap(([a, b]) => { const t = document.createElement('dt'), d = document.createElement('dd'); t.textContent = a; d.textContent = b; return [t, d]; }));
    $('st-ask').hidden = !last; $('st-why').hidden = true; $('st-why').textContent = '';
    if (last) $('st-ask').replaceChildren(...ask.options.map((o, k) => { const b = document.createElement('button'), t = document.createElement('span'), r = document.createElement('span'); b.type = 'button'; t.textContent = o; b.append(t, r); b.onclick = () => answer(b, r, k === ask.right, ask.why); return b; }));
    $('st-dots').replaceChildren(...Array.from({ length: list.length + 1 }, (_, k) => { const d = document.createElement('i'); if (k === i) d.className = 'on'; return d; })); $('st-dots').setAttribute('aria-label', `${i + 1} מתוך ${list.length + 1}`);
    $('st-dots').style.visibility = last ? 'hidden' : '';
    $('st-prev').disabled = !i; $('st-next').textContent = last ? 'ממשיכים במסע' : i === list.length - 1 ? 'לשאלה' : 'הבא'; $('st-body').scrollTop = 0;
    $('st-title').focus({ preventScroll: true });
  }
  function answer(b, mark, ok, why) {
    if ($('st-ask').dataset.done === 'yes' && !$('st-why').hidden && b.parentNode.querySelector('.right')) return;
    for (const o of $('st-ask').children) if (o.className === 'wrong') { o.className = ''; o.lastChild.textContent = ''; }
    b.className = ok ? 'right' : 'wrong'; mark.textContent = ok ? 'נכון' : 'לא מתאים'; $('st-why').hidden = false; $('st-why').textContent = ok ? why : 'נסו תשובה אחרת. אפשר גם לחזור לצעדים הקודמים.';
    $('st-ask').dataset.done = ok ? 'yes' : '';
    if (ok) { const g = gates[held]; if (!g.done) { g.done = true; g.sign.material.map.dispose(); g.sign.material.map = signArt(g.st.name, 'done'); const m = $('marks').children[g.i]; m.className = 'done'; m.textContent = '✓'; } }
  }
  const forward = () => { if (!open || job) return; const n = gates[held].st.steps.length; if (step === n) leave(true); else show(step + 1); };
  const previous = () => { if (open && !job && step) show(step - 1); };

  /* ---------- בכל פריים ---------- */
  const v = new T.Vector3(), room = { top: 72, foot: 0, at: 0 };
  function update(dt, camera, W, H) {
    if (job) { const j = job; j.t += dt; const u = min(1, j.t / j.time); j.run(u); if (u === 1) { job = null; j.end(); } $('flash').hidden = !flash; $('flash').style.opacity = flash.toFixed(3); } else if (!$('flash').hidden) $('flash').hidden = true;
    for (const q of gates) if (q.late) { q.root.position.x = q.late.x * Trail.side; q.root.rotation.y = q.late.turn * Trail.side; }
    const g = gates[held], c = K.calm; c.was = c.k; c.k += ((g ? 1 : 0) - c.k) * min(1, dt * 5); if (c.k < .004) c.k = 0; if (g) { c.from = Trail.s - 1; c.to = g.st.at + 1.8; }
    let first = true; for (const q of gates) { const gone = Trail.passed(q.i); q.ring.visible = (gone || first) && !(open && q === g); if (!gone) first = false; }        // רואים רק את השער הבא
    const way = (Trail.s / Trail.last * 100).toFixed(1); if (way !== done) $('done').firstElementChild.style.width = (done = way) + '%';
    if (dolly) { camera.position.add(v.set(g.root.position.x - camera.position.x, 0, g.root.position.z - camera.position.z).normalize().multiplyScalar(dolly)); camera.updateMatrixWorld(); }
    if (open && g) {
      if (next !== shown) { grow -= dt * 6; if (grow <= .02) { shown.visible = false; shown = next; shown.visible = true; grow = .02; } } else if (grow < 1) grow = min(1, grow + dt * 4.5);
      if (shown) shown.scale.setScalar(grow * grow * (3 - 2 * grow));
      turn += (spun - turn) * min(1, dt * 10); g.stage.userData.spin.rotation.y = turn + sin(K.uniforms.time.value * .55) * .16;
    }
    // החלק הפנוי של המסך, מעל החלון שלמטה: מזיזים ומקטינים כך שהשער או הדגם יהיו באמצעו
    const f = tan(camera.fov * PI / 360), box = open ? $('st-sheet') : $('gate'); let want = 0;
    if (g && !(job && !open)) {
      room.foot += ((box.offsetHeight + 26) - room.foot) * (room.foot ? min(1, dt * 9) : 1);
      const free = H - room.top - room.foot, tall = open ? 3.05 : 2.9, wide = open ? 3.05 : 2.4, px = H / (2 * f * AWAY), mid = open ? MID : 1.42;
      if (open) g.stage.scale.setScalar(min(1, W * .97 / (wide * px), max(.28, free / (tall * px))));
      const a = Math.atan((mid + g.root.position.y - Trail.view.position.y) / AWAY) - Trail.view.base; want = H / 2 - tan(a) * H / (2 * f) - (room.top + max(free, 120) / 2);
    } else if (!open) room.foot = 0;
    off += (want - off) * (dt ? min(1, dt * 7) : 1);
    if (abs(off) > .5) camera.setViewOffset(W, H, 0, off, W, H); else if (camera.view && camera.view.enabled) camera.clearViewOffset();
  }
  const hides = s => gates.some((g, i) => g.st.at < s && g.st.at > Trail.s && !Trail.passed(i));
  const spin = dx => { spun += dx * 4; };
  function reset() { for (const g of gates) { g.glow.visible = g.ring.visible = true; g.stage.visible = false; } for (const o of away) o.visible = true; away = []; held = -1; open = false; job = null; flash = dolly = 0; Trail.aim(null); ui(); }
  function stop() { gates = []; held = -1; open = false; job = null; flash = 0; $('flash').hidden = true; $('marks').replaceChildren(); K = null; ui(); }

  $('gate-in').onclick = enter; $('gate-on').onclick = pass; $('st-next').onclick = forward; $('st-prev').onclick = previous; $('st-exit').onclick = () => call.back();
  $('st-more').onclick = () => { const on = $('st-table').hidden; $('st-table').hidden = !on; $('st-more').textContent = on ? 'פחות פרטים' : 'עוד פרטים'; $('st-more').setAttribute('aria-expanded', on); };

  return { build, update, arrive, enter, leave, pass, forward, previous, spin, hides, reset, stop, on(o) { call = o; }, get open() { return open; }, get held() { return held; }, get busy() { return !!job; }, get step() { return step; }, get gates() { return gates; } };
})();
