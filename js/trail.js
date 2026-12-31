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
    center: .8,      // תוך כמה שניות של הליכה המסלול מתמרכז לכיוון שאליו פונים
    low: .36,        // כמה השביל יורד, לכל היותר, כשמסתכלים למעלה. תמיד נשאר ממנו קטע בתחתית המסך
    horizon: -.17    // הטיית המבט הקבועה של השביל, ברדיאנים
  };
  const LENGTH = 48, TOTAL = 6, DS = .1, SEEN = 15, BACK = 15;
  const SHOW = 8.5;                                  // מאיזה מרחק רואים אלמנטים
  const LENS = 1.56;                                 // זווית המצלמה, קרובה למצלמת טלפון רגילה

  /* שביל ראשי מתפתל, ושלושה שבילים שיוצאים ממנו וחוזרים אליו. side: 1 ימינה, 1- שמאלה */
  const FORKS = [{ from: 4.5, to: 16.5, side: 1, out: 2 }, { from: 20, to: 32, side: -1, out: 2 }, { from: 35.5, to: 47.5, side: 1, out: 2 }];
  /* תחנות: איפה, ועל איזה שביל. off הוא כמה ליד השביל */
  const STATIONS = [{ s: 3.6, off: -.6 }, { s: 10.5, fork: 0, off: .6 }, { s: 12, off: -.6 }, { s: 26, fork: 1, off: -.6 }, { s: 27.5, off: .6 }, { s: 41.5, fork: 2, off: .6 }];

  const view = { position: { x: 0, y: TUNE.eye, z: 0 }, rotation: { x: 0, y: 0, z: 0, w: 1 }, path: { x: 0, y: 0, z: 0, w: 1 }, stand: { x: 0, y: TUNE.eye, z: 0 }, yaw: 0 };
  let s = 0, before = 0, turn = null, route = null, walking = false, owed = 0, tilt = null, level = 0, road = 0;
  /* המבט: לאן הטלפון פונה ביחס לשביל. gaze מהחיישן, drag מגרירה באצבע, zero האחיזה של הטלפון שנחשבת מבט קדימה */
  let gaze = null, zero = null, turned = 0, raised = 0, lead = 0, drag = { yaw: 0, pitch: 0 };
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
    s = before = owed = 0; turn = route = tilt = null; walking = false; gaze = zero = null; turned = raised = road = lead = 0; drag = { yaw: 0, pitch: 0 };
    stations = STATIONS.map((t, i) => { const f = t.fork === undefined ? null : FORKS[t.fork]; return { id: String(i + 1), s: t.s, fork: f, x: pathX(f, t.s) + t.off, visited: false }; });
    elements = [];
    arrange(world.layer.elements);
    look(1); build();
  }

  /* האלמנטים מסודרים בזוגות משני צדי השביל, בחמישה גבהים, ובמקומות קבועים. כל מקום נבדק מכל נקודה שעוברים בה:
     אם משם אלמנט אחד היה מסתיר אחר, המקום נשאר ריק. הזווית נמדדת מהעיניים, ולכן זה נכון לכל כיוון מבט */
  const LEVELS = [0, 1.7, .85, 2.5, 3.4], GAP = .012;
  function arrange(kinds) {
    const used = new Map(kinds.map(k => [k, 0])), boxes = [], eyes = [];
    for (let e = 0; e < LENGTH; e += .6) for (const f of [null, ...FORKS]) if (!f || (e > f.from + 1 && e < f.to - 1)) eyes.push({ s: e, x: pathX(f, e) });
    const seenFrom = (b, eye) => {
      let d = lap(b.s - eye.s); if (d > LENGTH / 2) d -= LENGTH;
      const x = b.x - eye.x, far = Math.hypot(d, x);
      return far > SHOW || far < .6 ? null : { a: Math.atan2(x, d), e: Math.atan2(b.y - TUNE.eye, far), r: b.r / far };
    };
    const blocks = (p, q) => { if (!p || !q) return false; const da = Math.abs(p.a - q.a), r = p.r + q.r + GAP; return Math.min(da, 2 * Math.PI - da) < r && Math.abs(p.e - q.e) < r; };
    const add = b => boxes.push(eyes.map(eye => seenFrom(b, eye)));
    for (const t of stations) add({ s: t.s, x: t.x, y: .5, r: .16 });
    const zoneAt = at => .5 - .5 * Math.cos(at * 2 * Math.PI / LENGTH) < .5 ? 'cold' : 'hot';   // כמו צבעי השביל
    const fits = (x, at, half) => [null, ...FORKS].every(f => [-.4, 0, .4].every(d => Math.abs(x - pathX(f, at + d)) > half + .24));
    function put(r, at, side, level, outs = [.6, .85, 1.15, 1.5], slack = 0) {
      const some = kinds.filter(k => !k.zone || k.zone === zoneAt(at));
      // קודם מה שהופיע הכי מעט, ובין שווים: מה שעומד על הרצפה למטה, ומה שמרחף למעלה
      const twin = k => elements.some(e => e.kind === k.kind && Math.min(lap(e.s - at), lap(at - e.s)) < 4);   // לא אותו אלמנט פעמיים זה ליד זה
      const cost = k => used.get(k) * 10 + (level ? !k.float : k.float ? 1 : 0);
      for (const k of some.filter(k => !twin(k)).sort((a, b) => cost(a) - cost(b)).slice(0, 4)) {
        const size = .32 + .34 * k.size, half = size * .42;
        for (const out of outs) {
          const x = pathX(r, at) + side * (out + half * .6), y = LEVELS[level] + size / 2, b = { s: at, x, y, r: size * .5 };
          if (LEVELS[level] < 1.5 && !fits(x, at, half)) continue;      // מעל גובה העיניים מותר גם מעל שביל
          const mine = eyes.map(eye => seenFrom(b, eye));
          // מלפנים אסורה כל הסתרה. בטבעת הרחוקה מותר שאלמנט קרוב יחלוף לרגע לפניה, רק כשמסתכלים הצידה
          let hidden = 0;
          if (boxes.some(o => mine.some((m, i) => blocks(m, o[i]) && (Math.abs(m.a) < .5 || Math.abs(o[i].a) < .5 || ++hidden > slack)))) continue;
          boxes.push(mine); used.set(k, used.get(k) + 1);
          elements.push({ kind: k.kind, name: k.name, size, lift: LEVELS[level], float: !!k.float, stand: !k.float && level > 0, x, s: at, phase: elements.length * 1.7 });
          return;
        }
      }
    }
    let row = 0;
    for (let at = .6; at < LENGTH; at += .4, row++) {
      // קודם הצד שיש בו פחות אלמנטים בסביבה, כדי ששני הצדדים יישארו מאוזנים
      const lean = elements.reduce((n, e) => n + (Math.abs(e.s - at) < 5 ? Math.sign(e.x - mainX(e.s)) : 0), 0), first = lean > 0 ? -1 : 1;
      for (const side of [first, -first]) put(null, at, side, (row + (side > 0 ? 2 : 0)) % 4);
    }
    for (const f of FORKS) for (let at = f.from + 2.4; at < f.to - 2; at += .4, row++) for (const side of [f.side, -f.side]) put(f, at, side, row % 4);
    // ועוד טבעת רחוקה וגבוהה יותר, למי שמסתכל הצידה ולמעלה
    for (let at = .4; at < LENGTH; at += .4, row++) for (const side of [-1, 1]) put(null, at, side, row % 5, row % 5 === 4 ? [.9, 1.6] : [2.2, 2.8, 3.4, 4], 2);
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
    // בזמן הליכה, בצעדים או בכפתור, המסלול מסתובב אל הכיוון שאליו פונים ומתמרכז מולנו. בעמידה מסתכלים סביב בחופשיות
    if (go) { const k = 1 - Math.exp(-dt / TUNE.center); if (zero) zero.yaw += near(gaze.yaw - zero.yaw) * k; drag.yaw -= drag.yaw * k; }
    look(1 - Math.exp(-dt * 4), 1 - Math.exp(-dt * 16)); build();
  }
  const near = a => Math.atan2(Math.sin(a), Math.cos(a));
  /* הבסיס פונה עם השביל, ועליו נוסף המבט החופשי: סיבוב הטלפון הוא סיבוב הראש */
  function look(k, quick = 1) {
    const r = route || turn, x = pathX(r, s), aim = Math.atan2(-(pathX(r, s + 3) - x), 3);
    road += (aim - road) * k;
    turned += near((gaze ? gaze.yaw - zero.yaw : 0) + drag.yaw - turned) * quick;
    raised += (Math.min(1.3, Math.max(-1.1, (gaze ? gaze.pitch - zero.pitch : tilt === null ? 0 : tilt - level) + drag.pitch)) - raised) * quick;
    view.yaw = road + turned;
    view.position.x = x; view.position.z = -s;
    view.rotation = facing(view.yaw, TUNE.horizon + raised);
    // השביל מסתובב סביב הרגליים: הנקודה שלו שבאמצע תחתית המסך (foot מטרים לפנינו) נשארת שם לכל כיוון מבט, וכל השאר זז עם המבט
    const pitch = TUNE.horizon + (raised > 0 ? TUNE.low * Math.tanh(raised / TUNE.low) : raised);
    const down = Math.atan(1 / LENS) - pitch, foot = down < Math.PI / 2 ? TUNE.eye / Math.tan(down) : 0;
    lead += (pathX(r, s + foot) - x - lead) * Math.min(1, k * 2);
    view.path = facing(view.yaw, pitch);
    view.stand.x = x + lead + Math.sin(view.yaw) * foot; view.stand.z = -s - foot + Math.cos(view.yaw) * foot;
  }
  function facing(yaw, pitch) {
    const cy = Math.cos(yaw / 2), sy = Math.sin(yaw / 2), cp = Math.cos(pitch / 2), sp = Math.sin(pitch / 2);
    return { w: cy * cp, x: cy * sp, y: sy * cp, z: -sy * sp };
  }

  /* ---------- מה שנמצא סביבנו עכשיו ---------- */
  const fade = d => Math.min(1, Math.max(0, d < 0 ? (BACK + d) / 4 : (SEEN - d) / 4));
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
    for (const f of FORKS) for (const lapAt of [-LENGTH, 0, LENGTH]) {
      const from = Math.max(f.from + lapAt, s - BACK), to = Math.min(f.to + lapAt, s + SEEN);
      if (to - from > .3) edges.push(strip(f, from, to));
    }
    edges.push(strip(null, s - BACK, s + SEEN));
  }
  function at(edge, u) {
    const p = edge.points, x = Math.min(Math.max((u - edge.from) / DS, 0), p.length - 1.001), i = Math.floor(x), f = x - i, a = p[i], b = p[i + 1], m = k => a[k] + (b[k] - a[k]) * f;
    return { x: m('x'), z: m('z'), tx: m('tx'), tz: m('tz'), u, a: m('a'), skin: m('skin') };
  }
  /* מקום קבוע בעולם, בסיבוב הקרוב אלינו. מחזירה כמה הוא לפנינו */
  const distance = at => { const d = lap(at - s); return d > LENGTH - SHOW ? d - LENGTH : d; };

  /* ---------- קלט ---------- */
  const step = n => { if (!walking) owed = Math.min(owed + n * TUNE.step, 1.6); };
  const walk = on => { walking = on; if (!on) owed = 0; };
  const lift = angle => { if (tilt === null) level = angle; tilt = angle; };
  const gazeAt = (yaw, up) => { if (!zero) zero = { yaw, pitch: up }; gaze = { yaw, pitch: up }; };
  const dragBy = (yaw, up) => { drag.yaw = near(drag.yaw + yaw); drag.pitch = Math.min(1.2, Math.max(-1.2, drag.pitch + up)); };
  const straight = () => { if (gaze) zero = { ...gaze }; if (tilt !== null) level = tilt; drag = { yaw: 0, pitch: 0 }; };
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
    return { reached, fork: f && f.side, turn: turn && turn.side, aside: Math.abs(near(turned)) > .9 || Math.abs(raised) > .7, visited: stations.filter(t => t.visited).length, total: TOTAL };
  }
  const lens = aspect => [LENS / aspect, 0, 0, 0, 0, LENS, 0, 0, 0, 0, -1, -1, 0, 0, -.02, 0];

  return {
    load, view, lens, at, update, step, walk, lift, gazeAt, dragBy, straight, choose, check, distance, mainX, tube, LENGTH, SEEN, SHOW,
    get s() { return s; }, get route() { return route; }, get walking() { return walking; }, get edges() { return edges; }, get stations() { return stations; }, get elements() { return elements; }
  };
})();
