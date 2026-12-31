/*
  השביל והתנועה עליו. הכול במטרים אמיתיים: x ימינה, z אחורה, הרצפה בגובה 0. כיוון הוא זווית, חיובי שמאלה.
  השביל לא מוכן מראש. הוא נמשך לפנינו כל עוד הולכים, ומתעקל בהדרגה לכיוון שאליו פונים.
  מה שכבר עברנו, ומה שקרוב לרגליים, נשאר במקום על הרצפה. ככה השביל אף פעם לא קופץ.
  מאיפה באה התנועה:
  עם AR    הטלפון מוסר איפה הוא. מטר בחדר הוא מטר על השביל.
  בלי AR   כל צעד מקדם צעד על השביל, והכיוון וההטיה באים מחיישני הטלפון.
*/
const Trail = (() => {
  const TUNE = {
    step: .5,        // אורך צעד רגיל בתוך בית, במטרים
    shuffle: .4,     // צעד קצר, כשהולכים לאט ומסתכלים בטלפון. לפיו בודקים אם המנוע מודד פחות מדי
    height: 1.3,     // גובה הטלפון מעל הרצפה בהליכה
    fix: 1.8,        // אם המנוע מודד פחות מהצעדים, בכמה לכל היותר מתקנים אותו
    ahead: 4.6,      // כמה שביל רואים לפנינו
    behind: 2,       // כמה נשאר מאחור
    first: 2.2,      // מרחק הפיצול הראשון
    gap: 3.6,        // מרחק בין פיצולים
    arm: 2.8,        // אורך השביל הצדדי לפני שבוחרים בו
    angle: .8,       // כמה הוא פונה הצידה (רדיאנים)
    station: 1.7     // מרחק התחנה אחרי הפיצול
  };
  const TOTAL = 6, DS = .05, NEAR = 1.7;             // מספר התחנות, המרחק בין נקודות השביל, וממתי אפשר לפנות בפיצול
  const SIDES = [[1], [-1], [1, -1], [-1], [1], [1, -1]];
  const LENS = 1 / Math.tan(.66);                    // זווית המצלמה, בלי AR
  const EYE = TUNE.height;

  const view = { position: { x: 0, y: EYE, z: 0 }, rotation: { x: 0, y: 0, z: 0, w: 1 }, lens: null, yaw: 0 };
  let device = null, before = null, turned = 0, arrived = { x: 0, z: 0 }, gain = 1, marks = [], sink = 0;
  let heading = 0, tilt = null, owed = 0;
  let walker, anchor, frac, first, theta, skin, aim, reach, active, phase, trace, forks, loose, nextFork, made, lean, stations = [], edges = [];

  const wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
  const mix = (a, b, t) => a + (b - a) * t;
  const ease = t => { t = Math.min(1, Math.max(0, t)); return t * t * (3 - 2 * t); };
  const dir = a => ({ x: -Math.sin(a), z: -Math.cos(a) });
  const wander = s => ease(s / 1.5) * (.16 * Math.sin(s * 1.1 + phase) + .05 * Math.sin(s * 2.3 + phase * 2));   // פיתולים קלים
  const point = (p, a, i, alpha, skin = 1) => { const d = dir(a); return { x: p.x, z: p.z, tx: d.x, tz: d.z, u: i * DS, a: alpha, skin }; };
  const bare = k => ease((k * DS - .6) / .6);         // בתחילת שביל צדדי אין דוגמה, כי שם הוא עוד חופף לראשי
  const forward = (p, a) => ({ x: p.x - Math.sin(a) * DS, z: p.z - Math.cos(a) * DS });

  function load(world) {
    phase = WORLDS.indexOf(world) * 1.7;
    device = before = tilt = null; turned = heading = owed = sink = 0; gain = 1; marks = []; arrived = { x: 0, z: 0 };
    walker = { x: 0, z: 0 }; anchor = { x: 0, z: 0 }; frac = 0; first = 0; aim = 0; active = 0; lean = 0;
    reach = .8; theta = Array(16).fill(0); skin = Array(16).fill(1); trace = []; forks = []; loose = []; nextFork = Math.round(TUNE.first / DS); made = WORLDS.indexOf(world);
    stations = Array.from({ length: TOTAL }, (_, i) => ({ id: String(i + 1), visited: false, inside: false, on: null, i: 0, x: 0, z: 0, alpha: 0 }));
    view.yaw = 0; view.lens = null;
    build(); aimCamera();
  }

  /* ---------- השביל עצמו ---------- */

  /* מתקדמים למקום של ההולך, מאריכים את השביל ומכופפים את ההמשך לכיוון שלו */
  function grow(moved, dt) {
    let d = dir(theta[0]), dx = walker.x - anchor.x - d.x * frac, dz = walker.z - anchor.z - d.z * frac;
    const along = dx * d.x + dz * d.z;
    if (along > 0) { frac += along; dx -= along * d.x; dz -= along * d.z; }
    // סטינו הצידה? השביל מתקרב אלינו לאט, ורק תוך כדי הליכה
    const off = Math.hypot(dx, dz), slide = 1 - Math.exp(-moved * 4 - (off > .7 ? dt * 1.5 : 0));
    anchor.x += dx * slide; anchor.z += dz * slide;
    while (frac >= DS && theta.length > 2) {
      trace.push(point(anchor, theta[0], first, 1, skin[0]));
      anchor = forward(anchor, theta[0]); theta.shift(); skin.shift(); first++; frac -= DS; reach -= DS;
    }
    frac = Math.min(frac, DS);
    while (trace.length > TUNE.behind / DS) trace.shift();

    const fork = forks[0], near = fork && (fork.i - first) * DS < NEAR;
    const turnedTo = near ? choose(fork, dt) : null;

    // הכיוון: בהליכה השביל נוטה אלינו כל הזמן, ובעמידה רק כשהסתובבנו ממש
    const err = wrap(heading - aim), spun = Math.abs(err) > .35;
    if (turnedTo !== 'waiting') aim += err * (1 - Math.exp(-moved * 5 - (spun ? dt * 3.5 : 0)));
    active = mix(active, Math.min(1, moved / (dt || 1) / .35 + (spun ? 1 : 0)), 1 - Math.exp(-dt * 7));
    if (turnedTo !== 'waiting') for (let k = 0; k < theta.length; k++) {
      const goal = aim + wander((first + k) * DS);
      theta[k] += (goal - theta[k]) * (1 - Math.exp(-dt * active * (2.4 + 4 * Math.min(1, k * DS / 1.2))));
    }
    reach = Math.min(TUNE.ahead, reach + dt * 1.8);
    while (theta.length < reach / DS) { const last = theta[theta.length - 1]; theta.push(last + (aim + wander((first + theta.length) * DS) - last) * .2); skin.push(1); }
    if (first + theta.length > nextFork + 4) split();
    const soft = 1 - Math.exp(-dt * 3);
    skin = skin.map(v => mix(v, 1, soft)); for (const p of trace) p.skin = mix(p.skin, 1, soft);
    for (const l of loose) l.points.forEach((p, k) => { p.skin = mix(p.skin, bare(k), soft); });
    for (const f of forks) for (const a of f.arms) a.length = Math.min(TUNE.arm, a.length + dt * 1.8);
    for (const l of loose) {
      if (Math.hypot(l.points[0].x - walker.x, l.points[0].z - walker.z) > 1.4 || (l.age += dt) > 9) l.alpha -= dt * .9;
    }
    for (const l of loose.filter(l => l.alpha <= 0)) if (l.station) free(l.station);
    loose = loose.filter(l => l.alpha > 0);
  }

  function take() {
    const s = stations.find(s => !s.on && !s.visited) || stations.find(s => !s.on);
    if (s) { s.on = 'path'; s.inside = false; s.alpha = 0; }
    return s || null;
  }
  const free = s => { s.on = null; s.alpha = 0; };

  function split() {
    const i = nextFork;
    const s = take();
    if (s) { s.on = 'main'; s.i = i + Math.round(TUNE.station / DS); }
    forks.push({ i, arms: SIDES[made++ % SIDES.length].map(side => ({ side, length: 0, station: take() })) });
    nextFork += Math.round(TUNE.gap / DS);
  }
  const armAngle = (side, base, i, k) => base - wander(i * DS) + wander((i + k) * DS) + side * TUNE.angle * ease(k * DS / .45);

  /* נקודות השביל הראשי שלפנינו */
  function mainPoints() {
    const out = []; let p = anchor;
    theta.forEach((a, k) => { out.push(point(p, a, first + k, Math.min(1, (theta.length - 1 - k) * DS / 1), skin[k])); p = forward(p, a); });
    return out;
  }
  function armPoints(fork, arm, main) {
    const from = main[fork.i - first], base = theta[fork.i - first], n = Math.floor(arm.length / DS), out = [];
    if (!from) return out;
    let p = from;
    for (let k = 0; k < n; k++) { const a = armAngle(arm.side, base, fork.i, k); out.push(point(p, a, fork.i + k, Math.min(1, (n - 1 - k) * DS / .9) * from.a, bare(k))); p = forward(p, a); }
    return out;
  }
  function settle(points, station) {
    if (points.length < 2) { if (station) free(station); return; }
    loose.push({ points, alpha: 1, age: 0, station });
    if (station) station.on = 'loose';
  }

  /* פיצול קרוב: מי שפונה לשביל צדדי ממשיך בו. 'waiting' כשמתחילים לפנות, כדי שהשביל הראשי לא יסתובב יחד איתנו */
  function choose(fork, dt) {
    const at = fork.i - first, main = mainPoints();
    if (at <= 0) {                                   // המשכנו ישר
      forks.shift();
      for (const a of fork.arms) settle(armPoints({ i: Math.max(fork.i, first) }, a, main), a.station);
      return null;
    }
    const off = wrap(heading - theta[at]), arm = fork.arms.find(a => a.side * off > .3);
    if (!arm) { lean = 0; return null; }
    lean += dt;
    if (lean < .15 || arm.length < .6) return 'waiting';
    lean = 0;
    // הענף שבחרנו הופך לשביל הראשי, בדיוק מאותו מקום. מה שלא נבחר נשאר על הרצפה ודוהה אחרי שמתרחקים
    const base = theta[at], n = Math.floor(arm.length / DS);
    for (const s of stations) if (s.on === 'main' && s.i > fork.i) { if (s.i - fork.i < TUNE.gap / DS) fork.left = s; else free(s); }
    for (const f of forks) for (const a of f.arms) if (a !== arm) settle(armPoints(f, a, main), a.station);
    settle(main.slice(at), fork.left);
    theta.length = skin.length = at;
    for (let k = 0; k < n; k++) { theta.push(armAngle(arm.side, base, fork.i, k)); skin.push(bare(k)); }
    aim = base - wander(fork.i * DS) + arm.side * TUNE.angle;
    reach = theta.length * DS;
    if (arm.station) { arm.station.on = 'main'; arm.station.i = fork.i + Math.round(TUNE.station / DS); }
    forks = []; nextFork = fork.i + Math.round(TUNE.gap / DS);
    return null;
  }

  /* הקטעים שמציירים, ומקום התחנות עליהם */
  function build() {
    const main = mainPoints(), old = trace.map((p, i) => ({ ...p, a: Math.min(1, i * DS / 1, 1) }));
    const strip = (points, alpha) => ({ points, alpha, from: points[0].u, to: points[points.length - 1].u });
    const put = (s, p, alpha) => { if (s && p) { s.x = p.x; s.z = p.z; s.alpha = p.a * alpha; } else if (s) s.alpha = 0; };
    edges = [strip(old.concat(main), 1)];
    for (const f of forks) for (const a of f.arms) {
      const points = armPoints(f, a, main);
      put(a.station, points[Math.round(TUNE.station / DS)], 1);
      if (points.length > 1) edges.push(strip(points, 1));
    }
    for (const l of loose) { edges.push(strip(l.points, l.alpha)); if (l.station) l.station.alpha = Math.min(l.station.alpha, l.alpha); }
    for (const s of stations) if (s.on === 'main') {
      if (s.i >= first) put(s, main[s.i - first], 1);
      else { const p = old[old.length - (first - s.i)]; if (p) s.alpha = p.a; else free(s); }
    }
  }
  /* מקום על קטע, לפי המרחק מתחילת הדרך */
  function at(edge, u) {
    const p = edge.points, x = Math.min(Math.max((u - edge.from) / DS, 0), p.length - 1.001), i = Math.floor(x), f = x - i, a = p[i], b = p[i + 1];
    return { x: mix(a.x, b.x, f), z: mix(a.z, b.z, f), tx: mix(a.tx, b.tx, f), tz: mix(a.tz, b.tz, f), u, a: mix(a.a, b.a, f), skin: mix(a.skin, b.skin, f) };
  }

  /* ---------- תנועה עם AR ---------- */
  const yawOf = (dx, dz) => Math.atan2(-dx, -dz);
  function useDevice(pose) {
    if (!pose) { if (device) { device = before = null; view.lens = null; owed = 0; } return; }
    const { x, y, z } = pose.position, q = pose.rotation;
    if (![x, y, z, q.x, q.y, q.z, q.w].every(Number.isFinite)) return;
    // לאן פונים. כשהטלפון מכוון ממש למטה, הכיוון הוא של הקצה העליון שלו
    const fx = -2 * (q.x * q.z + q.w * q.y), fz = -(1 - 2 * (q.x * q.x + q.y * q.y));
    const ux = 2 * (q.x * q.y - q.w * q.z), uz = 2 * (q.y * q.z + q.w * q.x);
    const flat = Math.hypot(fx, fz) > .35, yaw = flat ? yawOf(fx, fz) : yawOf(ux, uz);
    let dx = 0, dz = 0;
    const time = performance.now();
    if (!device) { turned = wrap(heading - yaw); before = null; sink = y - EYE; marks = []; gain = 1; owed = 0; }   // ממשיכים מאותו מקום ומאותו כיוון
    device = pose;
    if (before) {
      const gap = Math.min(1, (time - before.time) / 1000);          // בטלפון איטי עובר יותר זמן בין תמונות
      dx = x - before.x; dz = z - before.z;
      // קפיצות של המעקב הן לא תנועה, והשביל לא זז בגללן
      if (Math.hypot(dx, dz) > Math.max(.15, gap * 3)) { dx = dz = 0; marks = []; }
      if (Math.abs(y - before.y) > .15) sink += y - before.y;
      const spin = wrap(yaw - before.yaw);
      if (flat && before.flat && Math.abs(spin) > Math.max(.5, gap * 8)) turned = wrap(turned - spin);
    }
    before = { x, y, z, yaw, flat, time };
    heading = view.yaw = wrap(turned + yaw);
    const c = Math.cos(turned), s = Math.sin(turned), qc = Math.cos(turned / 2), qs = Math.sin(turned / 2);
    view.rotation = { w: qc * q.w - qs * q.y, x: qc * q.x + qs * q.z, y: qc * q.y + qs * q.w, z: qc * q.z - qs * q.x };
    view.lens = pose.lens;
    arrived.x += dx * c + dz * s; arrived.z += dz * c - dx * s;
  }

  function walkWithDevice(dt) {
    let mx = arrived.x * gain, mz = arrived.z * gain;
    arrived = { x: 0, z: 0 };
    // כשהמעקב חלש הצעדים משלימים את מה שהמנוע לא מדד, בכיוון המבט
    owed = Math.max(0, owed - Math.hypot(mx, mz));
    const extra = owed * (1 - Math.exp(-dt * 5)), d = dir(heading);
    owed -= extra; mx += d.x * extra; mz += d.z * extra;
    walker.x += mx; walker.z += mz;
    // הגובה: כיפוף וזקיפה מורגשים, אבל סטייה של המנוע מתקנת את עצמה. בלי זה השביל גדל ונעלם כשהגובה מתקרב לרצפה
    const off = before.y - EYE;
    sink += (off - sink) * (1 - Math.exp(-dt / 6));
    view.position.x = walker.x; view.position.z = walker.z; view.position.y = EYE + Math.min(.3, Math.max(-.3, off - sink));
    const moved = Math.hypot(mx, mz);
    return moved / (dt || 1) > .08 ? moved : 0;      // רעד בעמידה הוא לא הליכה
  }

  /* השוואה בין הצעדים למה שהמנוע מדד. מתקנים רק הליכה רצופה, כך שתנועת יד בעמידה לא מזיזה כלום */
  function compare() {
    const now = performance.now();
    if (marks.length && now - marks[marks.length - 1].time > 1300) marks = [];
    marks.push({ x: before.x, z: before.z, time: now });
    if (marks.length < 4) return;
    const from = marks.shift(), real = Math.hypot(before.x - from.x, before.z - from.z);
    if (real < .4) return;
    const need = 3 * TUNE.shuffle / real;
    gain = mix(gain, need < 1.5 ? 1 : Math.min(TUNE.fix, need), .3);
  }

  /* ---------- תנועה בלי AR ---------- */
  function walkBySteps(dt, instant) {
    const move = instant ? owed : owed * (1 - Math.exp(-dt * 5));
    owed -= move;
    const d = dir(theta[0]);
    walker = { x: anchor.x + d.x * (frac + move), z: anchor.z + d.z * (frac + move) };
    view.yaw = wrap(view.yaw + wrap(heading - view.yaw) * (instant ? 1 : 1 - Math.exp(-dt * 12)));
    aimCamera();
    return move;
  }
  /* המצלמה המדומה. בלי חיישן הטיה היא עומדת קצת מאחור ומסתכלת מעט למטה */
  function aimCamera() {
    const back = tilt === null ? 1.1 : 0, pitch = tilt === null ? -.2 : tilt, d = dir(view.yaw), p = view.position;
    p.x = walker.x - d.x * back; p.z = walker.z - d.z * back; p.y = EYE;
    const cy = Math.cos(view.yaw / 2), sy = Math.sin(view.yaw / 2), cp = Math.cos(pitch / 2), sp = Math.sin(pitch / 2);
    view.rotation = { w: cy * cp, x: cy * sp, y: sy * cp, z: -sy * sp };
  }

  /* ---------- קלט ---------- */
  function step(n) {
    if (device && device.steady) compare();
    else owed = Math.min(owed + n * TUNE.step, device ? .8 : 1.3);
  }
  const turn = angle => { if (!device) heading = wrap(heading + angle); };
  const lift = pitch => { tilt = pitch; };           // הטיית הטלפון מעל האופק, ברדיאנים
  function drag(right, down) {                       // חלקים מהמסך
    if (device) return;
    heading = wrap(heading + right * 1.8);
    owed = Math.min(1.3, Math.max(0, owed + down * 2));
  }

  function update(dt, instant) {
    const moved = device ? walkWithDevice(dt) : walkBySteps(dt, instant);
    grow(moved, instant ? Math.max(dt, .25) : dt);
    build();
  }
  /* העדשה המדומה, לפי יחס המסך */
  const lens = aspect => view.lens || [LENS / aspect, 0, 0, 0, 0, LENS, 0, 0, 0, 0, -1, -1, 0, 0, -.02, 0];

  /* תחנה שהגענו אליה עכשיו, והאם יש פיצול ממש לפנינו */
  function check() {
    let reached = null;
    for (const s of stations) {
      if (s.on !== 'main' || s.alpha < .5) continue;
      const d = Math.hypot(s.x - walker.x, s.z - walker.z);
      if (d > .7) s.inside = false;
      else if (d < .4 && !s.inside) { s.inside = s.visited = true; reached = s; }
    }
    const fork = forks[0];
    return { reached, fork: !!fork && (fork.i - first) * DS < NEAR, visited: stations.filter(s => s.visited).length, total: TOTAL };
  }

  return { load, view, lens, at, update, useDevice, step, turn, lift, drag, check, get edges() { return edges; }, get stations() { return stations; }, get walker() { return walker; } };
})();
