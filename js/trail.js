/*
  מפת השבילים והתנועה עליה. הכול במטרים אמיתיים: x ימינה, z אחורה, הרצפה בגובה 0.
  שני מקורות תנועה מזיזים את אותה נקודת מבט (view):
  עם AR    הטלפון מוסר איפה הוא. מטר בחדר הוא מטר על השביל.
  בלי AR   כל צעד מקדם צעד אחד על השביל, ובפיצול בוחרים לפי הכיוון שאליו פונים.
*/
const Trail = (() => {
  const TUNE = {
    step: .55,       // אורך צעד רגיל בתוך בית, במטרים
    shuffle: .4,     // צעד קצר, כשהולכים לאט ומסתכלים בטלפון. לפיו בודקים אם המנוע מודד פחות מדי
    height: 1.3,     // גובה הטלפון מעל הרצפה בהליכה
    fix: 1.8         // אם המנוע מודד פחות מהצעדים, בכמה לכל היותר מתקנים אותו
  };
  const BEHIND = 1.1, PITCH = -.2, LENS = 1 / Math.tan(.66);   // המצלמה המדומה, בלי AR: מרחק מאחור, הטיה וזווית
  const EYE = TUNE.height;
  const view = { position: { x: 0, y: EYE, z: 0 }, rotation: { x: 0, y: 0, z: 0, w: 1 }, lens: null, yaw: 0 };
  let edges = [], nodes = {}, stations = [], forks = [];
  let device = null, before = null, turned = 0, owed = 0, going = null;
  let gain = 1, marks = [], sink = 0, away = 0, returned = false;
  let ride = null, look = 0;

  const yawOf = (dx, dz) => Math.atan2(-dx, -dz);
  const wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
  const mix = (a, b, t) => a + (b - a) * t;

  /* ---------- בניית המפה ---------- */
  function load(world) {
    const map = MAPS[world.layer.map], side = world.layer.flip ? -1 : 1;
    nodes = {};
    for (const [id, [x, z]] of Object.entries(map.places)) nodes[id] = { id, x: x * side, z: -z, edges: [] };
    edges = map.trails.map(([a, b, curl = 0], index) => {
      const A = nodes[a], B = nodes[b], dx = B.x - A.x, dz = B.z - A.z, len = Math.hypot(dx, dz), n = Math.ceil(len / .05), points = [];
      for (let i = 0; i <= n; i++) {
        const s = i / n, bend = curl * side * Math.sin(Math.PI * s) + .035 * Math.sin(TAU * s) * (index % 2 ? 1 : -1);
        points.push({ x: A.x + dx * s - dz / len * bend, z: A.z + dz * s + dx / len * bend });
      }
      let u = 0;
      points.forEach((p, i) => {
        const q = points[Math.max(0, i - 1)], r = points[Math.min(n, i + 1)], l = Math.hypot(r.x - q.x, r.z - q.z);
        p.tx = (r.x - q.x) / l; p.tz = (r.z - q.z) / l;
        if (i) u += Math.hypot(p.x - q.x, p.z - q.z);
        p.u = u;
      });
      const edge = { index, a: A, b: B, points, length: u };
      A.edges.push(edge); B.edges.push(edge);
      return edge;
    });
    stations = Object.values(nodes).filter(n => /^\d+$/.test(n.id)).map(n => ({ ...n, visited: false, inside: false }));
    forks = Object.values(nodes).filter(n => n.edges.length > 2);
    device = before = null; reset();
  }
  const TAU = Math.PI * 2;

  /* מקום על שביל, u מטרים מתחילתו */
  function at(edge, u) {
    const p = edge.points, x = Math.min(Math.max(u / edge.length, 0), 1) * (p.length - 1), i = Math.min(Math.floor(x), p.length - 2), f = x - i, a = p[i], b = p[i + 1];
    return { x: mix(a.x, b.x, f), z: mix(a.z, b.z, f), tx: mix(a.tx, b.tx, f), tz: mix(a.tz, b.tz, f), u };
  }
  function nearest(x, z) {
    let best = null, far = Infinity;
    for (const e of edges) for (const p of e.points) { const d = (p.x - x) ** 2 + (p.z - z) ** 2; if (d < far) { far = d; best = p; } }
    return { point: best, distance: Math.sqrt(far) };
  }

  function reset() {
    Object.assign(view.position, { x: 0, y: EYE, z: 0 });
    view.yaw = turned = owed = look = sink = away = 0; gain = 1; marks = []; going = null; returned = false;
    arrived = { x: 0, z: 0 };
    const first = nodes.start.edges[0], forward = first.a === nodes.start;
    ride = { edge: first, u: forward ? 0 : first.length, way: forward ? 1 : -1 };
  }

  /* ---------- תנועה עם AR ---------- */
  function useDevice(pose) {
    if (!pose !== !device) { before = null; reset(); }
    device = pose;
    if (!pose) return;
    const { x, y, z } = pose.position, q = pose.rotation;
    // לאן פונים. כשהטלפון מכוון ממש למטה, הכיוון הוא של הקצה העליון שלו
    const fx = -2 * (q.x * q.z + q.w * q.y), fz = -(1 - 2 * (q.x * q.x + q.y * q.y));
    const ux = 2 * (q.x * q.y - q.w * q.z), uz = 2 * (q.y * q.z + q.w * q.x);
    const flat = Math.hypot(fx, fz) > .35, yaw = flat ? yawOf(fx, fz) : yawOf(ux, uz);
    let dx = 0, dz = 0;
    const time = performance.now();
    if (before) {
      const gap = Math.min(1, (time - before.time) / 1000);          // בטלפון איטי עובר יותר זמן בין תמונות
      dx = x - before.x; dz = z - before.z;
      // קפיצות של המעקב הן לא תנועה, והשביל לא זז בגללן
      if (Math.hypot(dx, dz) > Math.max(.4, gap * 3)) { dx = dz = 0; marks = []; }
      if (Math.abs(y - before.y) > .25) sink += y - before.y;
      const spin = wrap(yaw - before.yaw);
      if (flat && before.flat && Math.abs(spin) > Math.max(.6, gap * 8)) turned = wrap(turned - spin);
    }
    before = { x, y, z, yaw, flat, time };
    view.yaw = wrap(turned + yaw);
    const c = Math.cos(turned), s = Math.sin(turned), h = turned / 2, qc = Math.cos(h), qs = Math.sin(h);
    view.rotation = { w: qc * q.w - qs * q.y, x: qc * q.x + qs * q.z, y: qc * q.y + qs * q.w, z: qc * q.z - qs * q.x };
    view.lens = pose.lens;
    arrived = { x: arrived.x + dx * c + dz * s, z: arrived.z + dz * c - dx * s };
  }
  let arrived = { x: 0, z: 0 };                     // תנועה שהטלפון מדד ועוד לא נוספה

  function moveWithDevice(dt) {
    let mx = arrived.x * gain, mz = arrived.z * gain;
    arrived = { x: 0, z: 0 };
    // כשהמעקב חלש הצעדים משלימים את מה שהמנוע לא מדד, בכיוון המבט
    owed = Math.max(0, owed - Math.hypot(mx, mz));
    const extra = owed * (1 - Math.exp(-dt * 5));
    owed -= extra;
    mx -= Math.sin(view.yaw) * extra; mz -= Math.cos(view.yaw) * extra;
    const moved = Math.hypot(mx, mz), p = view.position;
    p.x += mx; p.z += mz;
    if (moved > .004) going = going ? { x: mix(going.x, mx / moved, .1), z: mix(going.z, mz / moved, .1) } : { x: mx / moved, z: mz / moved };
    // הגובה: כיפוף וזקיפה מורגשים, אבל סטייה של המנוע מתקנת את עצמה. בלי זה השביל גדל ונעלם כשהגובה מתקרב לרצפה
    const off = before.y - EYE;
    sink += (off - sink) * (1 - Math.exp(-dt / 6));
    p.y = EYE + Math.min(.3, Math.max(-.3, off - sink));
    // התרחקנו לגמרי? השביל חוזר אלינו
    away = nearest(p.x, p.z).distance > 1.5 ? away + dt : 0;
    if (away > 3) { away = 0; face(); returned = true; }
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

  /* מסובב את העולם כך שהמשך השביל נמצא מול הטלפון. עוזר כשמגיעים לקיר */
  function face() {
    if (!device) { look = 0; return; }
    const p = view.position, { point } = nearest(p.x, p.z), way = going || { x: -Math.sin(view.yaw), z: -Math.cos(view.yaw) };
    const sign = point.tx * way.x + point.tz * way.z < 0 ? -1 : 1;
    turned = wrap(turned + yawOf(point.tx * sign, point.tz * sign) - view.yaw);
    p.x = point.x; p.z = point.z; owed = 0;
    useDevice(device);
  }

  /* ---------- תנועה בלי AR ---------- */
  function rideOn(distance) {
    ride.u += distance * ride.way;
    for (let guard = 0; guard < 4; guard++) {
      const over = ride.way > 0 ? ride.u - ride.edge.length : -ride.u;
      if (over <= 0) break;
      const node = ride.way > 0 ? ride.edge.b : ride.edge.a, from = ride.way > 0 ? ride.edge.a : ride.edge.b;
      // הבחירה לפי הכיוון הכללי של השביל והפנייה, לא לפי הפיתול האחרון שלו
      const wish = yawOf(node.x - from.x, node.z - from.z) + look * 1.4;
      const ways = node.edges.filter(e => e !== ride.edge || node.edges.length === 1).map(edge => {
        const way = edge.a === node ? 1 : -1, p = at(edge, way > 0 ? .3 : edge.length - .3);
        return { edge, way, off: Math.abs(wrap(yawOf(p.x - node.x, p.z - node.z) - wish)) };
      }).sort((a, b) => a.off - b.off);
      ride = { edge: ways[0].edge, way: ways[0].way, u: ways[0].way > 0 ? over : ways[0].edge.length - over };
      look = 0;
    }
    ride.u = Math.min(Math.max(ride.u, 0), ride.edge.length);
  }
  function moveBySteps(dt, instant) {
    const move = instant ? owed : owed * (1 - Math.exp(-dt * 5));
    owed -= move;
    if (Math.abs(move) > .0001) rideOn(move);
    look *= Math.exp(-dt / 5);                      // המבט חוזר לשביל, כך שהוא אף פעם לא נשאר מחוץ למסך
    const p = at(ride.edge, ride.u), ahead = at(ride.edge, ride.u + ride.way * .25), aim = wrap(yawOf(ahead.tx * ride.way, ahead.tz * ride.way) + look);
    view.yaw = wrap(view.yaw + wrap(aim - view.yaw) * (instant ? 1 : 1 - Math.exp(-dt * 5)));
    view.position.x = p.x + Math.sin(view.yaw) * BEHIND; view.position.z = p.z + Math.cos(view.yaw) * BEHIND; view.position.y = EYE;
    const cy = Math.cos(view.yaw / 2), sy = Math.sin(view.yaw / 2), cp = Math.cos(PITCH / 2), sp = Math.sin(PITCH / 2);
    view.rotation = { w: cy * cp, x: cy * sp, y: sy * cp, z: -sy * sp };
    view.lens = null;
  }

  /* ---------- קלט ---------- */
  function step(n) {
    if (!device) { owed = Math.min(owed + n * TUNE.step, 1.4); return; }
    if (device.steady) compare(); else owed = Math.min(owed + n * TUNE.step, .8);
  }
  const clampLook = a => Math.min(1.3, Math.max(-1.3, a));
  const turn = angle => { if (!device) look = clampLook(look + angle); };
  function drag(right, down) {                       // חלקים מהמסך
    if (device) return;
    look = clampLook(look + right * 1.8);
    owed = Math.min(1.4, Math.max(-.6, owed + down * 2));
  }

  function update(dt, instant) {
    if (device) moveWithDevice(dt); else moveBySteps(dt, instant);
    view.lens = view.lens || null;
  }
  /* העדשה המדומה, לפי יחס המסך */
  const lens = aspect => view.lens || [LENS / aspect, 0, 0, 0, 0, LENS, 0, 0, 0, 0, -1, -1, 0, 0, -.02, 0];

  /* תחנה שהגענו אליה עכשיו, פיצול שנמצא ממש לפנינו והכיוון לתחנה הבאה */
  function check() {
    const p = device ? view.position : at(ride.edge, ride.u), reach = device ? .45 : .2; let reached = null;
    for (const s of stations) {
      const d = Math.hypot(s.x - p.x, s.z - p.z);
      if (d > reach * 1.5) s.inside = false;
      else if (d < reach && !s.inside && (!device || device.steady)) { s.inside = true; s.visited = true; reached = s; }
    }
    const fork = forks.find(n => {
      const dx = n.x - p.x, dz = n.z - p.z, d = Math.hypot(dx, dz);
      return d < 1 && (d < .3 || Math.abs(wrap(yawOf(dx, dz) - view.yaw)) < 1);
    });
    // באיזה צד התחנה הבאה, למקרה שהשביל לא נראה במסך. חיובי הוא שמאל
    const left = stations.filter(s => !s.visited), next = (left.length ? left : stations).map(s => ({ s, d: Math.hypot(s.x - p.x, s.z - p.z) })).sort((a, b) => a.d - b.d)[0].s;
    const back = returned; returned = false;
    return { reached, back, side: wrap(yawOf(next.x - p.x, next.z - p.z) - view.yaw), fork: !!fork, visited: stations.length - left.length, total: stations.length };
  }

  return { load, view, lens, at, update, useDevice, face, step, turn, drag, check, get edges() { return edges; }, get stations() { return stations; }, get still() { return !device && Math.abs(owed) < .001; } };
})();
