/*
  העולם וההליכה בו. העולם קבוע: השבילים, הפיצולים והאלמנטים אף פעם לא זזים. רק המקום שלנו עליהם מתקדם.
  הכול במטרים. s הוא כמה התקדמנו קדימה, x הוא ימינה. במרחב של הציור קדימה הוא z שלילי, והרצפה בגובה 0.
  אורך העולם LENGTH, ואחריו הוא מתחיל מחדש בדיוק מאותה נקודה, כך שאפשר להמשיך ללכת בלי סוף.
*/
const Trail = (() => {
  const TUNE = {
    speed: 1.5,      // מהירות ההליכה בכפתור, מטרים בשנייה
    step: .75,       // כמה מתקדמים בכל צעד אמיתי
    eye: 1.4,        // גובה העיניים
    choose: 3.5,     // כמה מטרים לפני פיצול הכפתורים נדלקים
    horizon: -.17    // הטיית המבט כשאין חיישן, ברדיאנים
  };
  const LENGTH = 48, TOTAL = 6, DS = .1, SEEN = 15;
  const LENS = 1.56;                                 // זווית המצלמה, קרובה למצלמת טלפון רגילה

  /* שביל ראשי מתפתל, ושלושה שבילים שיוצאים ממנו וחוזרים אליו. side: 1 ימינה, 1- שמאלה */
  const FORKS = [{ from: 4.5, to: 16.5, side: 1, out: 2 }, { from: 20, to: 32, side: -1, out: 2 }, { from: 35.5, to: 47.5, side: 1, out: 2 }];
  /* תחנות: איפה, ועל איזה שביל. off הוא כמה ליד השביל */
  const STATIONS = [{ s: 3.6, off: -.6 }, { s: 10.5, fork: 0, off: .6 }, { s: 12, off: -.6 }, { s: 26, fork: 1, off: -.6 }, { s: 27.5, off: .6 }, { s: 41.5, fork: 2, off: .6 }];

  const view = { position: { x: 0, y: TUNE.eye, z: 0 }, rotation: { x: 0, y: 0, z: 0, w: 1 }, yaw: 0 };
  let s = 0, before = 0, turn = null, route = null, walking = false, owed = 0, tilt = null, pitch = TUNE.horizon;
  let stations = [], elements = [], edges = [];

  const lap = s => ((s % LENGTH) + LENGTH) % LENGTH;
  const mainX = s => .6 * Math.sin(s * Math.PI / 8);
  function forkX(f, s) { const u = lap(s) - f.from, len = f.to - f.from; return mainX(s) + (u > 0 && u < len ? f.side * f.out * Math.sin(Math.PI * u / len) ** 2 : 0); }
  const pathX = (r, s) => r ? forkX(r, s) : mainX(s);
  /* הדופן השקופה מקיפה את השביל, ובאזור של פיצול היא מתרחבת ומקיפה את שניהם */
  function tube(s) { const x = mainX(s), apart = FORKS.reduce((sum, f) => sum + forkX(f, s) - x, 0); return { x: x + apart / 2, r: 1.55 + Math.abs(apart) / 2 }; }
  const slope = (r, s) => (pathX(r, s + .05) - pathX(r, s - .05)) / .1;

  /* ---------- בניית העולם ---------- */
  function load(world) {
    s = before = owed = 0; turn = route = tilt = null; walking = false; pitch = TUNE.horizon;
    stations = STATIONS.map((t, i) => { const f = t.fork === undefined ? null : FORKS[t.fork]; return { id: String(i + 1), s: t.s, fork: f, x: pathX(f, t.s) + t.off, visited: false }; });
    elements = [];
    // האלמנטים עומדים משני צדי השבילים, במקומות קבועים, ואף פעם לא על שביל
    const kinds = world.layer.elements, room = (x, at, half) => [null, ...FORKS].every(f => [-.4, 0, .4].every(d => Math.abs(x - pathX(f, at + d)) > half));
    let n = 0;
    const turns = {};                    // כמה אלמנטים כבר הונחו בכל אזור
    const zoneAt = at => .5 - .5 * Math.cos(at * 2 * Math.PI / LENGTH) < .5 ? 'cold' : 'hot';   // כמו צבעי השביל
    const put = (r, at, side) => {
      const zone = kinds[0].zone && zoneAt(at), some = zone ? kinds.filter(k => k.zone === zone) : kinds, e = some[(turns[zone] || 0) % some.length], half = e.size * .42, wide = .42 + half + (n * 7 % 5) * .11;
      const x = pathX(r, at) + side * wide;
      if (!room(x, at, half + .24) || stations.some(t => Math.abs(t.s - at) < .5 && Math.abs(t.x - x) < half + .3)) return;
      elements.push({ kind: e.kind, name: e.name, size: e.size, lift: e.float ? .35 + (n * 5 % 7) * .16 : 0, float: !!e.float, x, s: at, phase: n * 1.7 });
      n++; turns[zone] = (turns[zone] || 0) + 1;
    };
    for (let at = 1; at < LENGTH; at += 1.05) { const side = Math.round(at / 1.05) % 2 ? 1 : -1; put(null, at, side); put(null, at + .5, -side); }
    for (const f of FORKS) for (let at = f.from + 2.6; at < f.to - 2; at += 1.1) { put(f, at, f.side); put(f, at + .5, -f.side); }
    look(1); build();
  }

  /* ---------- הליכה ---------- */
  const ahead = () => !turn && !route && FORKS.find(f => { const d = f.from - lap(s); return d >= 0 && d < TUNE.choose; }) || null;

  function update(dt) {
    before = s;
    let go = 0;
    if (walking) { go = TUNE.speed * dt; owed = 0; } else if (owed) { go = owed * (1 - Math.exp(-dt * 4)); owed = owed < .004 ? 0 : owed - go; }
    s += go / Math.hypot(1, slope(route, s));
    const at = lap(s);
    if (turn && !route && at >= turn.from && at < turn.to) { route = turn; turn = null; }
    if (route && (at >= route.to || at < route.from)) route = null;
    if (s >= LENGTH) { s -= LENGTH; before -= LENGTH; }
    look(1 - Math.exp(-dt * 4)); build();
  }
  /* המבט פונה עם השביל. הטיית הטלפון מזיזה את האופק, כך שהשביל יושב על הרצפה שבמצלמה, אבל אף פעם לא יוצא מהמסך */
  function look(k) {
    const r = route || turn, x = pathX(r, s), aim = Math.atan2(-(pathX(r, s + 3) - x), 3);
    view.yaw += (aim - view.yaw) * k;
    pitch += (Math.min(-.1, Math.max(-.5, tilt === null ? TUNE.horizon : tilt)) - pitch) * k;
    view.position.x = x; view.position.z = -s;
    const cy = Math.cos(view.yaw / 2), sy = Math.sin(view.yaw / 2), cp = Math.cos(pitch / 2), sp = Math.sin(pitch / 2);
    view.rotation = { w: cy * cp, x: cy * sp, y: sy * cp, z: -sy * sp };
  }

  /* ---------- מה שנמצא סביבנו עכשיו ---------- */
  const fade = d => Math.min(1, Math.max(0, (SEEN - d) / 4));
  function strip(r, from, to) {
    const points = [];
    for (let i = Math.ceil(from / DS); i * DS <= to; i++) {
      const at = i * DS, k = slope(r, at), n = Math.hypot(1, k), x = pathX(r, at);
      // בתחילת שביל צדדי ובסופו הוא עוד חופף לראשי, ושם אין לו דוגמה משלו
      points.push({ x, z: -at, tx: k / n, tz: -1 / n, u: at, a: fade(at - s), skin: r ? Math.min(1, Math.max(0, (Math.abs(x - mainX(at)) - .3) / .25)) : 1 });
    }
    return { points, from: points.length ? points[0].u : 0, to: points.length ? points[points.length - 1].u : 0, alpha: 1, chosen: !!r && (r === turn || r === route) };
  }
  function build() {
    edges = [];
    for (const f of FORKS) for (const lapAt of [0, LENGTH]) {
      const from = Math.max(f.from + lapAt, s - 1), to = Math.min(f.to + lapAt, s + SEEN);
      if (to - from > .3) edges.push(strip(f, from, to));
    }
    edges.push(strip(null, s - 1, s + SEEN));
  }
  function at(edge, u) {
    const p = edge.points, x = Math.min(Math.max((u - edge.from) / DS, 0), p.length - 1.001), i = Math.floor(x), f = x - i, a = p[i], b = p[i + 1], m = k => a[k] + (b[k] - a[k]) * f;
    return { x: m('x'), z: m('z'), tx: m('tx'), tz: m('tz'), u, a: m('a'), skin: m('skin') };
  }
  /* מקום קבוע בעולם, בסיבוב הקרוב אלינו. מחזירה כמה הוא לפנינו */
  const distance = at => { const d = lap(at - s); return d > LENGTH - 2 ? d - LENGTH : d; };

  /* ---------- קלט ---------- */
  const step = n => { if (!walking) owed = Math.min(owed + n * TUNE.step, 1.6); };
  const walk = on => { walking = on; if (!on) owed = 0; };
  const lift = angle => { tilt = angle; };
  /* בחירה בשביל שמתפצל. לחיצה שנייה, לפני שהגענו, מבטלת */
  function choose(side) {
    if (turn) { if (turn.side === side) turn = null; return; }
    const f = ahead();
    if (f && f.side === side) turn = f;
  }

  function check() {
    let reached = null;
    for (const t of stations) if (t.fork === route && before < t.s && s >= t.s) { t.visited = true; reached = t; }
    const f = ahead();
    return { reached, fork: f && f.side, turn: turn && turn.side, visited: stations.filter(t => t.visited).length, total: TOTAL };
  }
  const lens = aspect => [LENS / aspect, 0, 0, 0, 0, LENS, 0, 0, 0, 0, -1, -1, 0, 0, -.02, 0];

  return {
    load, view, lens, at, update, step, walk, lift, choose, check, distance, mainX, tube, LENGTH, SEEN,
    get s() { return s; }, get route() { return route; }, get walking() { return walking; }, get edges() { return edges; }, get stations() { return stations; }, get elements() { return elements; }
  };
})();
