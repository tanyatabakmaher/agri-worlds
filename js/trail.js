/*
  המסלול וההליכה בו. העולם קבוע, ורק המקום שלנו על המסלול מתקדם. הכול במטרים.
  s הוא כמה התקדמנו מתחילת המסע. המסע מתחיל ב-0 ונגמר ב-length, והתחנות מסודרות לאורכו לפי סדר החומר.
*/
const Trail = (() => {
  const TUNE = {
    speed: 1.6,      // מהירות ההליכה בכפתור, מטרים בשנייה
    step: .75,       // כמה מתקדמים בכל צעד אמיתי
    eye: 1.45,       // גובה העיניים
    choose: 5,       // כמה מטרים לפני פיצול הכפתורים נדלקים
    center: .8,      // תוך כמה שניות של הליכה המסלול מתמרכז לכיוון שאליו פונים
    horizon: -.1     // הטיית המבט הקבועה, ברדיאנים
  };
  const DS = .2, V = THREE.Vector3, UP = new V(0, 1, 0);
  let points = [], length = 0, last = 0, forks = [], mirror = null, side = 1;
  let s = 0, before = 0, turn = null, route = null, walking = false, owed = 0, road = 0, slope = 0;
  /* המבט: gaze מהחיישן, drag מגרירה באצבע, zero האחיזה שנחשבת מבט קדימה */
  let gaze = null, zero = null, tilt = null, level = 0, turned = 0, raised = 0, drag = { yaw: 0, pitch: 0 };
  const view = { position: new V(), yaw: 0, pitch: 0, base: 0 };
  /* תחנות: מקומות שבהם השביל נעצר עד שבוחרים. aimed: נקודה שהמבט פונה אליה בזמן העצירה */
  let halts = [], aimed = null;

  /* rest: כמה מטרים לפני סוף הדרך עוצרים, כדי שתמיד יהיה מה לראות קדימה.
     המסלול הוא עקומה חלקה שעוברת בנקודות. forks: { from, to, side, out } שביל צדדי שיוצא וחוזר.
     mirror: { at } מקום שבו בוחרים ימין או שמאל, ומשם ממשיכים בצד שנבחר (סמפונות, חצוצרות) */
  function load({ path, forks: list = [], mirror: m = null, rest = 0 }) {
    const curve = new THREE.CatmullRomCurve3(path.map(p => new V(...p)), false, 'centripetal');
    curve.arcLengthDivisions = 1200;
    length = curve.getLength(); last = length - rest;
    points = curve.getSpacedPoints(Math.round(length / DS));
    forks = list; mirror = m; side = 1;
    gaze = zero = tilt = null; halts = []; aimed = null; restart();
  }
  function restart() {
    s = before = owed = turned = raised = 0; turn = route = null; walking = false; drag = { yaw: 0, pitch: 0 }; for (const h of halts) h.open = false; aimed = null;
    if (gaze) zero = { ...gaze };
    look(1);
  }
  /* נקודה על המסלול הראשי, כמו שנבנה (בלי הבחירה של ימין ושמאל) */
  function raw(at, out = new V()) {
    const u = at / length * (points.length - 1), i = Math.min(points.length - 2, Math.max(0, Math.floor(u)));
    return out.copy(points[i]).lerp(points[i + 1], u - i);
  }
  function frame(at) {
    const p = raw(at), t = raw(at + .15).sub(raw(at - .15)).normalize(), r = new V().crossVectors(t, UP).normalize();
    return { p, t, r, u: new V().crossVectors(r, t) };
  }
  const bulge = (f, at) => { const u = (at - f.from) / (f.to - f.from); return u > 0 && u < 1 ? f.side * f.out * Math.sin(Math.PI * u) ** 2 : 0; };
  /* איפה הרגליים: המסלול שבחרנו */
  function at(d, r = route) {
    const p = raw(d);
    if (r) p.addScaledVector(frame(d).r, bulge(r, d));
    if (mirror && d > mirror.at) p.x *= side;
    return p;
  }

  const near = a => Math.atan2(Math.sin(a), Math.cos(a));
  function look(k, quick = 1) {
    const r = route || turn, p = at(s, r), q = (aimed ? aimed.clone().setY(p.y) : at(Math.min(length + 1.6, s + 1.6), r)).sub(p);
    road += near(Math.atan2(-q.x, -q.z) - road) * k;
    slope += (Math.atan2(q.y, Math.hypot(q.x, q.z)) - slope) * k;
    turned += near((gaze ? gaze.yaw - zero.yaw : 0) + drag.yaw - turned) * quick;
    raised += (Math.min(1.4, Math.max(-1.2, (gaze ? gaze.pitch - zero.pitch : tilt === null ? 0 : tilt - level) + drag.pitch)) - raised) * quick;
    view.yaw = road + turned; view.base = TUNE.horizon + slope * .8;
    view.pitch = Math.min(1.5, Math.max(-1.5, TUNE.horizon + slope * .8 * Math.cos(turned) + raised));
    view.position.copy(p); view.position.y += TUNE.eye;
  }

  function update(dt) {
    before = s;
    let move = 0;
    if (walking) move = TUNE.speed * dt;
    else if (owed > 0) { move = Math.min(owed, Math.max(.9, owed * 2.2) * dt); owed -= move; }
    s = Math.min(last, s + move);
    const stop = halts.find(h => !h.open && before <= h.at && s >= h.at); if (stop) { s = stop.at; walking = false; owed = 0; }
    if (s >= last) { walking = false; owed = 0; }
    for (const f of forks) if (before < f.from && s >= f.from) { route = turn === f ? f : null; turn = null; }
    if (route && s > route.to) route = null;
    if (move > 0) {       // בהליכה הכיוון שאליו פונים הופך לאט לקדימה
      const c = 1 - Math.exp(-dt / TUNE.center);
      if (gaze) zero.yaw += near(gaze.yaw - zero.yaw) * c;
      drag.yaw -= drag.yaw * c;
    }
    look(1 - Math.exp(-dt * 5), 1 - Math.exp(-dt * 16));
  }

  const ahead = () => route ? null : forks.find(f => s < f.from && f.from - s < TUNE.choose) || null;
  const atMirror = () => !!mirror && s < mirror.at && mirror.at - s < TUNE.choose;
  /* בחירה בשביל שמתפצל. לחיצה שנייה, לפני שהגענו, מבטלת. מחזירה true אם העולם צריך להתהפך לצד השני */
  function choose(to) {
    if (atMirror()) { const flip = side !== to; side = to; return flip; }
    if (turn) { if (turn.side === to) turn = null; return false; }
    const f = ahead();
    if (f && f.side === to) turn = f;
    return false;
  }
  const halted = () => halts.findIndex(h => !h.open && Math.abs(s - h.at) < .001);
  const check = () => ({
    gate: halted(),
    fork: ahead() && ahead().side, both: atMirror(), turn: atMirror() ? side : turn && turn.side,
    aside: Math.abs(near(turned)) > .9 || Math.abs(raised) > .75, end: s >= last - .05
  });

  const step = n => { if (!walking) owed = Math.min(owed + n * TUNE.step, 1.6); };
  const walk = on => { walking = on && s < last && halted() < 0; if (!on) owed = 0; };
  const lift = angle => { if (tilt === null) level = angle; tilt = angle; };
  const gazeAt = (yaw, up) => { if (!zero) zero = { yaw, pitch: up }; gaze = { yaw, pitch: up }; };
  const dragBy = (yaw, up) => { drag.yaw = near(drag.yaw + yaw); drag.pitch = Math.min(1.3, Math.max(-1.3, drag.pitch + up)); };
  const straight = () => { if (gaze) zero = { ...gaze }; if (tilt !== null) level = tilt; drag = { yaw: 0, pitch: 0 }; };

  return {
    load, restart, update, raw, frame, at, bulge, check, choose, step, walk, lift, gazeAt, dragBy, straight, view,
    stops(list) { halts = list.map(at => ({ at, open: false })); }, pass(i) { halts[i].open = true; }, passed: i => halts[i].open, aim(p) { aimed = p; },
    jump(to) { s = before = to; route = turn = null; look(1); },
    get s() { return s; }, get length() { return length; }, get last() { return last; }, get side() { return side; }, get forks() { return forks; }, get mirror() { return mirror; },
    get walking() { return walking; }, get moving() { return walking || owed > 0; }
  };
})();
