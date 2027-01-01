/*
  הציור מעל תמונת המצלמה: השבילים, האלמנטים שלצדם, התחנות והחלקיקים. המראה לפי layer שבקובץ data/worlds.js,
  המקום לפי js/trail.js. כל נקודה בעולם מוטלת למסך לפי נקודת המבט, ולכן מה שרחוק קטן וצר יותר.
*/
const Overlay = (() => {
  const canvas = document.getElementById('overlay');
  const holder = document.getElementById('stations');
  const ctx = canvas.getContext('2d');
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  const TAU = Math.PI * 2;
  const HALF = .19;                       // חצי רוחב השביל, במטרים
  const NAMES = 5.5, NAME_LOW = 125;      // מאיזה מרחק מופיע שם של אלמנט, וכמה מקום להשאיר לכפתורים
  const RANGE = 15, DETAIL = 9;           // עד איזה מרחק רואים שביל, ועד איזה מרחק מציירים פרטים

  let layer = null, W = 0, H = 0, dpr = 1, frame = 0, last = 0, time = 0;
  let shown = [], labels = [], runs = [], pathImage = null, pathPen = null, bits = [], sprites = {}, buttons = [];
  let news = null, lens = null, facing = null, from = null;   // לאן ומאיפה מסתכלים בציור הנוכחי: המבט על השביל מסתובב סביב הרגליים, וכל השאר סביב העיניים
  const art = {};                         // איורי האלמנטים, אחרי שנטענו

  /* ---------- עזרים ---------- */
  const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
  const rgba = (h, a) => `rgba(${rgb(h)},${a})`;
  function blend(colors, t) {
    const x = Math.min(Math.max(t, 0), 1) * (colors.length - 1), i = Math.min(Math.floor(x), colors.length - 2);
    const a = rgb(colors[i]), b = rgb(colors[i + 1]);
    return '#' + a.map((v, k) => Math.round(v + (b[k] - v) * (x - i)).toString(16).padStart(2, '0')).join('');
  }
  function noise(seed) { return () => (seed = (seed * 16807) % 2147483647) / 2147483647; }
  function sheet(w, h) {
    const c = document.createElement('canvas');
    c.width = Math.max(1, Math.ceil(w * dpr)); c.height = Math.max(1, Math.ceil(h * dpr));
    const g = c.getContext('2d'); g.scale(dpr, dpr);
    return [c, g];
  }

  /* ---------- מהרצפה למסך ---------- */
  function project(x, y, z) {
    const c = from, q = facing, k = lens;
    x -= c.x; y -= c.y; z -= c.z;
    // סיבוב הפוך לסיבוב הטלפון
    const a = -q.x, b = -q.y, d = -q.z, tx = 2 * (b * z - d * y), ty = 2 * (d * x - a * z), tz = 2 * (a * y - b * x);
    const vx = x + q.w * tx + b * tz - d * ty, vy = y + q.w * ty + d * tx - a * tz, vz = z + q.w * tz + a * ty - b * tx;
    const depth = -vz;
    if (depth < .15) return null;
    return {
      x: ((k[0] * vx + k[4] * vy + k[8] * vz) / depth + 1) / 2 * W,
      y: (1 - (k[1] * vx + k[5] * vy + k[9] * vz) / depth) / 2 * H,
      scale: k[5] * H / 2 / depth, depth
    };
  }
  /* נקודה על השביל, עם הרוחב והכיוון שלה על המסך. t מחליף את הצבע לאורך הדרך,
     m הוא כמה פיקסלים במטר, ו-q כמה הרצפה נראית מעוכה מהזווית הזאת */
  function ground(p) {
    const mid = project(p.x, 0, p.z);
    if (!mid || mid.depth > RANGE || mid.depth < .5) return null;   // ממש ליד העדשה הכול נמתח, ולכן לא מציירים שם
    const left = project(p.x + p.tz * HALF, 0, p.z - p.tx * HALF), right = project(p.x - p.tz * HALF, 0, p.z + p.tx * HALF);
    if (!left || !right) return null;
    const w = HALF * mid.scale;
    return { x: mid.x, y: mid.y, w, nx: (right.x - left.x) / 2 / w, ny: (right.y - left.y) / 2 / w, u: p.u, m: mid.scale, q: from.y / Math.hypot(from.y, p.x - from.x, p.z - from.z), depth: mid.depth, t: .5 - .5 * Math.cos(p.u * TAU / Trail.LENGTH), skin: p.skin, fade: p.a };
  }
  function buildRuns() {
    runs = [];
    for (const edge of Trail.edges) {
      let run = null;
      edge.points.forEach((p, i) => {
        const g = ground(p);
        if (!g || g.fade * edge.alpha < .01) { run = null; return; }
        g.fade *= edge.alpha;
        if (!run) runs.push(run = []);
        run.push(g);
      });
    }
  }

  /* ---------- ציור השביל ---------- */
  function ribbon(g, scale, alpha, shade) {
    for (const run of runs) for (let i = 0; i < run.length - 1; i++) {
      const a = run[i], b = run[i + 1], c = shade ? shade(a.t) : blend(layer.colors, a.t);
      g.globalAlpha = a.fade;
      g.fillStyle = g.strokeStyle = rgba(c, alpha);
      g.beginPath();
      g.moveTo(a.x + a.nx * a.w * scale, a.y + a.ny * a.w * scale);
      g.lineTo(b.x + b.nx * b.w * scale, b.y + b.ny * b.w * scale);
      g.lineTo(b.x - b.nx * b.w * scale, b.y - b.ny * b.w * scale);
      g.lineTo(a.x - a.nx * a.w * scale, a.y - a.ny * a.w * scale);
      g.closePath(); g.fill();
      if (alpha === 1) { g.lineWidth = .8; g.stroke(); }
    }
    g.globalAlpha = 1;
  }
  /* פס לאורך השביל. offset בין 1- ל-1, width במטרים */
  function rail(g, offset, width, color) {
    g.lineCap = 'round';
    const o = typeof offset === 'function' ? offset : () => offset;
    for (const run of runs) for (let i = 0; i < run.length - 1; i++) {
      const a = run[i], b = run[i + 1];
      if (a.skin < .03) continue;
      g.globalAlpha = a.fade * a.skin;
      g.strokeStyle = typeof color === 'function' ? color(a.t) : color;
      g.lineWidth = Math.max(.8, a.m * width);
      g.beginPath();
      g.moveTo(a.x + a.nx * a.w * o(a), a.y + a.ny * a.w * o(a));
      g.lineTo(b.x + b.nx * b.w * o(b), b.y + b.ny * b.w * o(b));
      g.stroke();
    }
    g.globalAlpha = 1;
  }
  /* צורות לאורך השביל, כל gap מטרים, מהרחוק לקרוב. k קבוע לכל צורה, כך שהיא נשארת עצמה כשמתקרבים */
  function along(gap, fn) {
    const d = gap, shapes = [], c = Trail.view.position;
    for (const edge of Trail.edges) for (let k = Math.ceil(edge.from / d); k * d <= edge.to; k++) {
      const p = Trail.at(edge, k * d);
      const far = Math.hypot(p.x - c.x, p.z - c.z);
      if (far > DETAIL || (far > 3.5 && gap < .12 && k % 2)) continue;
      const g = ground(p);
      if (g && g.skin > .03 && g.w > 2 && g.x > -g.w * 2 && g.x < W + g.w * 2 && g.y > -g.w * 2 && g.y < H + g.w * 2) shapes.push([g, wrap(k, Math.round(Trail.LENGTH / d)), Math.min(1, (DETAIL - far) / 3) * g.fade * edge.alpha * g.skin]);
    }
    for (const [p, k, a] of shapes.sort((a, b) => b[0].depth - a[0].depth)) { fadeShape(a); fn(p, k); }
    fadeShape(1);
  }
  const fadeShape = a => { pathPen.globalAlpha = a; };
  function halo(g, scale, alpha) {
    g.fillStyle = layer.glow;
    for (const run of runs) for (let i = 0; i < run.length - 1; i += 4) {
      const part = run.slice(i, i + 5);
      g.globalAlpha = alpha * part[0].fade; g.beginPath();
      for (const p of part) g.lineTo(p.x + p.nx * p.w * scale, p.y + p.ny * p.w * scale);
      for (const p of part.reverse()) g.lineTo(p.x - p.nx * p.w * scale, p.y - p.ny * p.w * scale);
      g.fill();
    }
    g.globalAlpha = 1;
  }
  function blob(g, x, y, rx, ry, r, sides) {
    const start = r() * TAU;
    g.beginPath();
    for (let i = 0; i < sides; i++) {
      const a = start + i / sides * TAU, k = .84 + r() * .24;
      g.lineTo(x + Math.cos(a) * rx * k, y + Math.sin(a) * ry * k);
    }
    g.closePath();
  }

  /* מקום על השביל: o בין 1- (קצה) ל-1 */
  const across = (p, o) => [p.x + p.nx * p.w * o, p.y + p.ny * p.w * o];
  /* קודם שוליים לכל השבילים, אחר כך המילוי. ככה בפיצול הם מתחברים */
  function road(g, edge, fill) { ribbon(g, 1.26, 1, t => blend(edge, t)); ribbon(g, 1, 1, fill && (t => blend(fill, t))); }
  const wave = n => n * TAU / Trail.LENGTH;          // n גלים שלמים בעולם, כדי שהדוגמה תתחבר לעצמה בסוף

  /* כל הגדלים במטרים */
  const PATHS = {
    furrows(g) {
      road(g, ['#fff3c4', '#e6f0b0'], ['#c98f55', '#b98a4a']);
      for (const o of [-.5, 0, .5]) rail(g, o, .018, () => '#99683a');
      along(.48, (p, k) => {
        const [x, y] = across(p, k % 2 ? 1.25 : -1.25), s = p.m * .09;
        g.strokeStyle = '#2f7d35'; g.lineWidth = s * .14; g.lineCap = 'round';
        g.beginPath(); g.moveTo(x, y); g.lineTo(x, y - s); g.stroke();
        for (const d of [-1, 1]) {
          g.fillStyle = d > 0 ? '#a6e05a' : '#6cc04a';
          g.beginPath(); g.moveTo(x, y - s * .55); g.quadraticCurveTo(x + d * s * .8, y - s * .7, x + d * s * .85, y - s * 1.35); g.quadraticCurveTo(x + d * s * .1, y - s * 1.3, x, y - s * .55); g.fill();
        }
      });
    },
    'ice-fire'(g) {
      road(g, ['#e6f8ff', '#ffd35c'], ['#5fb4e6', '#a9dcf5', '#f0934a', '#d9531f']);
      along(.3, (p, k) => {
        const [x, y] = across(p, k % 2 ? .3 : -.3), a = p.m * .115, b = a * Math.max(.25, p.q), seed = k * 7919 + 301;
        g.fillStyle = blend(['#2f86bd', '#8a6a5c', '#8f2a08'], p.t); blob(g, x, y + p.m * .025, a, b, noise(seed), 7); g.fill();
        const f = g.createLinearGradient(x, y - b, x, y + b);
        f.addColorStop(0, blend(['#ffffff', '#fff7e0', '#ffe08a'], p.t)); f.addColorStop(1, blend(layer.colors, p.t));
        g.fillStyle = f; blob(g, x, y, a, b, noise(seed), 7); g.fill();
      });
    },
    wind(g) {
      road(g, ['#ffffff', '#ffffff'], ['#7fc4ea', '#9fd8ee', '#f0c98a']);
      for (let i = 0; i < 4; i++) rail(g, p => -.66 + i * .44 + Math.sin(p.u * wave(32) + i * 1.3) * .16, i % 2 ? .012 : .022, () => '#f2faff');
      along(1.2, (p, k) => {
        const s = p.m * .08, [x, y] = across(p, k % 2 ? 1.5 : -1.5);
        g.strokeStyle = '#fff'; g.lineWidth = Math.max(1, s * .2); g.lineCap = 'round'; g.beginPath();
        for (let a = 0; a < 9; a += .3) { const q = s * (1 - a / 10); g.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q * .8); }
        g.stroke();
      });
    },
    vessel(g) {
      road(g, ['#8d1730', '#a82840'], ['#d8324a', '#e8505f']);
      ribbon(g, .55, 1, () => '#ee6a74');
      rail(g, -.72, .016, () => '#ffc0c4');
      along(.96, (p, k) => {
        const d = k % 2 ? 1 : -1, l = p.m * .24, [x, y] = across(p, d * 1.1);
        g.strokeStyle = '#a82840'; g.lineCap = 'round';
        g.lineWidth = p.m * .04; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + d * l * .5, y - l * .05, x + d * l, y - l * .4); g.stroke();
        g.lineWidth = p.m * .02; g.beginPath(); g.moveTo(x + d * l * .55, y - l * .12); g.lineTo(x + d * l * 1.05, y); g.stroke();
      });
    },
    bubbles(g) {
      road(g, ['#ffffff', '#e2f6ff'], ['#e8a0b4', '#b9a4e6', '#7cc8f2']);
      along(.08, (p, k) => {
        const r = noise((Math.imul(k + 7, 2654435761) >>> 2) + 1); r();
        const s = p.m * (.02 + r() * r() * .06), [x, y] = across(p, (r() * 2 - 1) * .95), c = blend(layer.colors, p.t);
        const f = g.createRadialGradient(x - s * .35, y - s * .4, s * .1, x, y, s);
        f.addColorStop(0, '#ffffff'); f.addColorStop(.35, rgba(c, .8)); f.addColorStop(1, c);
        g.fillStyle = f; g.beginPath(); g.arc(x, y, s, 0, TAU); g.fill();
        g.strokeStyle = 'rgba(255,255,255,.8)'; g.lineWidth = Math.max(.8, s * .09); g.stroke();
      });
    },
    folds(g) {
      road(g, ['#8f2f3c', '#a8443f'], ['#d98078', '#e79a88']);
      along(.12, p => {
        const a = Math.atan2(p.ny, p.nx), b = p.m * .07 * Math.max(.2, p.q), c = blend(layer.colors, p.t);
        const [x0, y0] = across(p, -1), [x1, y1] = across(p, 1), f = g.createLinearGradient(x0, y0, x1, y1);
        f.addColorStop(0, blend([c, '#8f2f3c'], .4)); f.addColorStop(.45, blend([c, '#ffffff'], .4)); f.addColorStop(1, blend([c, '#8f2f3c'], .4));
        g.fillStyle = f; g.beginPath(); g.ellipse(p.x, p.y, p.w * 1.08, b, a, 0, TAU); g.fill();
        g.strokeStyle = 'rgba(130,35,50,.45)'; g.lineWidth = Math.max(.7, p.m * .006); g.stroke();
      });
    },
    paws(g) {                                        // שביל עפר בפארק, עם עקבות של כלב לאורכו
      road(g, ['#86b85a', '#a6cf6a'], layer.colors);
      for (const o of [-.82, .82]) rail(g, p => o + Math.sin(p.u * wave(40)) * .05, .014, () => '#c99a5e');
      along(.3, (p, k) => {
        const [x, y] = across(p, k % 2 ? .34 : -.34), s = p.m * .05, q = Math.max(.25, p.q);
        g.fillStyle = '#8a5a34';
        g.beginPath(); g.ellipse(x, y + s * .5 * q, s * .85, s * .7 * q, 0, 0, TAU); g.fill();
        for (const [a, b] of [[-1.05, -.35], [-.4, -1], [.4, -1], [1.05, -.35]]) { g.beginPath(); g.ellipse(x + a * s, y + b * s * q, s * .32, s * .46 * q, 0, 0, TAU); g.fill(); }
      });
      along(.72, (p, k) => {
        const d = k % 2 ? 1 : -1, [x, y] = across(p, d * 1.28), s = p.m * .09;
        g.strokeStyle = k % 3 ? '#3f8a3a' : '#5da83f'; g.lineWidth = Math.max(1, s * .16); g.lineCap = 'round'; g.beginPath();
        for (const a of [-.45, -.1, .3]) { g.moveTo(x + a * s * .5, y); g.quadraticCurveTo(x + a * s * .6, y - s * .6, x + a * s * 1.6, y - s * (1.1 - Math.abs(a) * .5)); }
        g.stroke();
      });
    },
    helix(g) {                                       // הסולם של ה-DNA הוא השביל: שני גדילים ומדרגות
      const a = p => Math.sin(p.u * wave(24)) * 1.35, b = p => -a(p);
      ribbon(g, 1.5, .28, () => '#c86ab0');
      along(.12, p => {
        const o = a(p); if (Math.abs(o) < .2) return;
        g.lineCap = 'round'; g.lineWidth = Math.max(1, p.m * .03);
        for (const [d, c] of [[o, layer.colors[1]], [-o, '#7fd0e6']]) { g.strokeStyle = c; g.beginPath(); g.moveTo(p.x, p.y); g.lineTo(...across(p, d)); g.stroke(); }
      });
      rail(g, b, .085, () => '#5a2380'); rail(g, b, .058, () => layer.colors[2]);
      rail(g, a, .085, () => '#a81d50'); rail(g, a, .058, () => layer.colors[0]);
    }
  };

  /* בעולמות שבתוך הגוף: טבעות של דופן שקופה סביב השביל, כך שמרגישים שהולכים בתוך צינור ועדיין רואים את החדר */
  function drawTube() {
    const t = layer.tube, every = 1.5, c = Trail.s;
    if (!t) return;
    ctx.lineJoin = 'round';
    const rings = [];
    for (let i = Math.ceil((c - RANGE) / every); i * every < c + RANGE; i++) rings.push([Math.abs(i * every - c), i * every]);
    for (const [far, at] of rings.sort((a, b) => b[0] - a[0])) {
      const { x, r } = Trail.tube(at), alpha = Math.min(1, (RANGE - far) / 6, (far - .6) / 1.2);
      if (alpha <= 0) continue;
      // כשמסתכלים הצידה רק חלק מהטבעת נמצא לפנינו, ומציירים רק אותו
      const parts = []; let part = null;
      for (let a = 0; a <= 40; a++) {
        const p = project(x + Math.cos(a / 40 * TAU) * r, 1.9 + Math.sin(a / 40 * TAU) * 2.1, -at);
        if (!p || p.depth < .35) { part = null; continue; }
        if (!part) parts.push(part = []);
        part.push(p);
      }
      const scale = lens[5] * H / 2 / Math.max(far, 1);
      for (const [w, col, k] of [[.3, t[0], .3], [.12, t[1], .42]]) {
        ctx.globalAlpha = alpha * k; ctx.strokeStyle = col; ctx.lineWidth = w * scale;
        for (const p of parts) { ctx.beginPath(); for (const q of p) ctx.lineTo(q.x, q.y); if (p.length === 41) ctx.closePath(); ctx.stroke(); }
      }
    }
    ctx.globalAlpha = 1;
  }

  function paintPath() {
    const g = pathPen;
    buildRuns();
    g.clearRect(0, 0, W, H);
    halo(g, 1.9, .12); halo(g, 1.55, .16);
    (PATHS[layer.path] || PATHS.furrows)(g);
  }

  /* ---------- האלמנטים שלצד השביל ---------- */
  function loadArt() {
    for (const { kind } of layer.elements) if (!art[kind]) {
      const img = new Image(), c = art[kind] = document.createElement('canvas');
      c.width = c.height = 1;
      img.onload = () => { c.width = c.height = 320; c.getContext('2d').drawImage(img, 0, 0, 320, 320); };
      img.onerror = () => { delete art[kind]; Log.add('art: ' + kind); };
      img.src = `assets/elements/${kind}.svg`;
    }
  }
  function drawElements() {
    const seen = [], names = []; shown = [];
    for (const e of Trail.elements) {
      const d = Trail.distance(e.s);
      const far = Math.hypot(d, e.x - Trail.view.position.x);
      if (far < .5 || far > Trail.SHOW || !art[e.kind]) continue;
      const z = -(Trail.s + d), at = project(e.x, e.lift + (e.float && !still.matches ? Math.sin(time * 1.3 + e.phase) * .03 : 0), z);
      if (at && at.x > -at.scale * e.size && at.x < W + at.scale * e.size) seen.push({ e, d: far, z, at });
    }
    for (const { e, d, z, at: up } of seen.sort((a, b) => b.d - a.d)) {
      const s = e.size * up.scale, alpha = Math.min(1, (Trail.SHOW - d) / 1.5, (d - .5) / .5), foot = project(e.x, 0, z);
      // צל על הרצפה, כדי שהאלמנט ייראה עומד בחדר
      if (foot && !e.lift) {
        ctx.globalAlpha = alpha * .26; ctx.fillStyle = '#10201c';
        ctx.beginPath(); ctx.ellipse(foot.x, foot.y, s * .36, s * .36 * Math.max(.12, Trail.view.position.y / Math.hypot(Trail.view.position.y, d)), 0, 0, TAU); ctx.fill();
      }
      ctx.globalAlpha = alpha;
      if (alpha > .25) shown.push({ kind: e.kind, x: up.x, y: up.y - s / 2, r: s / 2 });
      if (e.stand) drawIsland(up, s);
      ctx.drawImage(art[e.kind], up.x - s / 2, up.y - s * .98, s, s);
      if (e.name && d < NAMES) names.push({ text: e.name, kind: e.kind, d, x: up.x, y: up.y, alpha: alpha * Math.min(1, (NAMES - d) / .8) });
    }
    ctx.globalAlpha = 1;
    drawNames(names.reverse());
  }
  /* איזה אלמנט נמצא מתחת לאצבע. קודם השמות, ואחריהם הקרוב אלינו. לקטנים יש שטח לחיצה גדול יותר מהציור */
  function pick(x, y) {
    const label = labels.find(l => Math.abs(x - l.x) < l.w / 2 + 4 && Math.abs(y - l.y) < l.h / 2 + 6);
    if (label) return label.kind;
    const near = [...shown].reverse(), hit = pad => near.find(e => Math.hypot(x - e.x, y - e.y) < Math.max(e.r, pad));
    return (hit(0) || hit(28))?.kind || null;
  }
  /* אי קטן מתחת לאלמנט שעומד בגובה, כדי שפרה או לול לא ייראו תלויים באוויר */
  function drawIsland(p, s) {
    const w = s * .5, h = s * .07;
    ctx.fillStyle = blend([layer.colors[0], '#4a3626'], .55); ctx.strokeStyle = '#1f3a36'; ctx.lineWidth = Math.max(1, s * .02); ctx.lineJoin = 'round';
    ctx.beginPath(); ctx.moveTo(p.x - w, p.y); ctx.quadraticCurveTo(p.x - w * .5, p.y + h * 2.6, p.x, p.y + h * 3.2); ctx.quadraticCurveTo(p.x + w * .5, p.y + h * 2.6, p.x + w, p.y); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = blend([layer.colors[Math.min(1, layer.colors.length - 1)], '#ffffff'], .15);
    ctx.beginPath(); ctx.ellipse(p.x, p.y, w, h, 0, 0, TAU); ctx.fill(); ctx.stroke();
  }
  /* שם בתחתית כל אלמנט קרוב. הקרוב ביותר קודם, ושם שהיה מכסה שם אחר לא מצויר */
  function drawNames(names) {
    const taken = []; labels = [];
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.direction = 'rtl';
    for (const { text, kind, d, x, y, alpha } of names) {
      const px = Math.round(Math.min(17, Math.max(13, 34 / d)));
      ctx.font = `700 ${px}px Assistant, Arial, sans-serif`;
      const w = ctx.measureText(text).width + px * 2.5, h = px * 1.7;
      if (x < 0 || x > W) continue;
      const cx = Math.min(W - w / 2 - 6, Math.max(w / 2 + 6, x)), cy = Math.min(H - NAME_LOW, y);
      if (taken.some(t => Math.abs(t.x - cx) < (t.w + w) / 2 + 4 && Math.abs(t.y - cy) < (t.h + h) / 2 + 3)) continue;
      taken.push({ x: cx, y: cy, w, h });
      ctx.globalAlpha = alpha; ctx.fillStyle = 'rgba(255,253,246,.94)';
      ctx.beginPath(); ctx.roundRect ? ctx.roundRect(cx - w / 2, cy - h / 2, w, h, h / 2) : ctx.rect(cx - w / 2, cy - h / 2, w, h); ctx.fill();
      ctx.fillStyle = '#1f3a36'; ctx.fillText(text, cx + px * .65, cy + px * .06);
      // סימן קטן ליד השם: יש כאן הסבר, אפשר ללחוץ
      const ix = cx - w / 2 + px * .92;
      ctx.beginPath(); ctx.arc(ix, cy, px * .56, 0, TAU); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.fillRect(ix - px * .07, cy - px * .1, px * .14, px * .38); ctx.fillRect(ix - px * .07, cy - px * .32, px * .14, px * .14);
      if (alpha > .3) labels.push({ kind, x: cx, y: cy, w, h });
    }
    ctx.globalAlpha = 1;
  }

  /* ---------- חלקיקים ---------- */
  const DRAW = {                                   // כל צורה מצוירת ברדיוס 1 סביב האפס
    spark(g, c) { const f = g.createRadialGradient(0, 0, 0, 0, 0, 1); f.addColorStop(0, '#fff'); f.addColorStop(.25, c); f.addColorStop(1, rgba(c, 0)); g.fillStyle = f; g.fillRect(-1, -1, 2, 2); },
    star(g, c) { g.fillStyle = c; g.beginPath(); g.moveTo(0, -1); for (let i = 1; i < 5; i++) { const a = -Math.PI / 2 + i * TAU / 4; g.quadraticCurveTo(0, 0, Math.cos(a), Math.sin(a)); } g.fill(); },
    leaf(g, c) { g.fillStyle = c; g.beginPath(); g.moveTo(-.95, 0); g.quadraticCurveTo(0, -.95, .95, 0); g.quadraticCurveTo(0, .95, -.95, 0); g.fill(); g.strokeStyle = 'rgba(30,80,30,.6)'; g.lineWidth = .08; g.beginPath(); g.moveTo(-.95, 0); g.lineTo(.7, 0); g.stroke(); },
    snow(g, c) { g.strokeStyle = c; g.lineWidth = .15; g.lineCap = 'round'; for (let i = 0; i < 6; i++) { g.save(); g.rotate(i * TAU / 6); g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -.9); g.moveTo(-.25, -.75); g.lineTo(0, -.5); g.lineTo(.25, -.75); g.stroke(); g.restore(); } },
    feather(g, c) { g.fillStyle = c; g.beginPath(); g.moveTo(-.95, .1); g.quadraticCurveTo(-.3, -.65, .95, -.25); g.quadraticCurveTo(.3, .55, -.95, .1); g.fill(); g.strokeStyle = 'rgba(110,70,40,.65)'; g.lineWidth = .06; g.beginPath(); g.moveTo(-1, .14); g.quadraticCurveTo(0, -.1, .8, -.2); g.stroke(); },
    wind(g, c) { g.strokeStyle = c; g.lineWidth = .07; g.lineCap = 'round'; g.beginPath(); g.moveTo(-.92, .1); g.bezierCurveTo(-.4, -.2, 0, .3, .5, .05); g.bezierCurveTo(.95, -.2, .8, -.6, .5, -.42); g.moveTo(-.6, .36); g.quadraticCurveTo(-.1, .2, .4, .4); g.stroke(); },
    redcell(g, c) { g.fillStyle = c; g.beginPath(); g.ellipse(0, 0, .95, .72, 0, 0, TAU); g.fill(); g.fillStyle = 'rgba(110,8,30,.5)'; g.beginPath(); g.ellipse(0, -.03, .5, .32, 0, 0, TAU); g.fill(); },
    cell(g, c) { const f = g.createRadialGradient(-.2, -.25, .1, 0, 0, .95); f.addColorStop(0, '#fff'); f.addColorStop(.6, rgba(c, .8)); f.addColorStop(1, rgba(c, .55)); g.fillStyle = f; g.beginPath(); for (let a = 0; a <= TAU; a += .12) { const r = .84 + .09 * Math.sin(a * 7); g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } g.fill(); g.strokeStyle = '#fff'; g.lineWidth = .04; g.stroke(); g.fillStyle = 'rgba(80,70,170,.75)'; for (const [x, y, r] of [[-.2, -.1, .27], [.17, -.17, .24], [.05, .2, .26]]) { g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); } },
    antibody(g, c) { g.lineCap = g.lineJoin = 'round'; for (const [s, w] of [['rgba(30,60,60,.55)', .42], [c, .27]]) { g.strokeStyle = s; g.lineWidth = w; g.beginPath(); g.moveTo(0, .75); g.lineTo(0, 0); g.lineTo(-.55, -.62); g.moveTo(0, 0); g.lineTo(.55, -.62); g.stroke(); } },
    air(g, c) { for (const x of [-.36, .36]) { const f = g.createRadialGradient(x - .15, -.18, .04, x, 0, .5); f.addColorStop(0, '#fff'); f.addColorStop(.4, c); f.addColorStop(1, c); g.fillStyle = f; g.beginPath(); g.arc(x, 0, .5, 0, TAU); g.fill(); g.strokeStyle = 'rgba(255,255,255,.7)'; g.lineWidth = .05; g.stroke(); } },
    bubble(g, c) { g.fillStyle = rgba(c, .22); g.strokeStyle = rgba(c, .9); g.lineWidth = .08; g.beginPath(); g.arc(0, 0, .9, 0, TAU); g.fill(); g.stroke(); g.lineWidth = .13; g.lineCap = 'round'; g.beginPath(); g.arc(0, 0, .6, 3.4, 4.5); g.stroke(); },
    grain(g, c) { g.fillStyle = c; g.beginPath(); g.ellipse(0, 0, .9, .52, 0, 0, TAU); g.fill(); g.strokeStyle = 'rgba(90,50,10,.55)'; g.lineWidth = .09; g.beginPath(); g.moveTo(-.65, 0); g.lineTo(.65, 0); g.stroke(); },
    drop(g, c) { g.fillStyle = c; g.beginPath(); g.moveTo(0, -.95); g.bezierCurveTo(.3, -.4, .62, -.1, .62, .3); g.arc(0, .3, .62, 0, Math.PI); g.bezierCurveTo(-.62, -.1, -.3, -.4, 0, -.95); g.fill(); g.strokeStyle = 'rgba(255,255,255,.9)'; g.lineWidth = .1; g.lineCap = 'round'; g.beginPath(); g.arc(0, .3, .38, 2, 3.1); g.stroke(); },
    egg(g, c) { let f = g.createRadialGradient(0, 0, .5, 0, 0, 1); f.addColorStop(0, rgba(c, .75)); f.addColorStop(1, rgba(c, 0)); g.fillStyle = f; g.fillRect(-1, -1, 2, 2); f = g.createRadialGradient(-.2, -.2, .05, 0, 0, .66); f.addColorStop(0, '#fff'); f.addColorStop(1, c); g.fillStyle = f; g.beginPath(); g.arc(0, 0, .64, 0, TAU); g.fill(); g.strokeStyle = 'rgba(255,255,255,.95)'; g.lineWidth = .06; g.stroke(); g.fillStyle = 'rgba(214,72,110,.8)'; g.beginPath(); g.arc(.1, .06, .22, 0, TAU); g.fill(); },
    paw(g, c) { g.fillStyle = c; g.beginPath(); g.ellipse(0, .36, .52, .44, 0, 0, TAU); g.fill(); for (const [x, y] of [[-.68, -.14], [-.26, -.56], [.26, -.56], [.68, -.14]]) { g.beginPath(); g.ellipse(x, y, .2, .29, x * .4, 0, TAU); g.fill(); } },
    swimmer(g, c) { g.fillStyle = g.strokeStyle = c; g.beginPath(); g.ellipse(.68, 0, .27, .18, 0, 0, TAU); g.fill(); g.lineWidth = .08; g.lineCap = 'round'; g.beginPath(); g.moveTo(.45, 0); g.bezierCurveTo(.1, -.35, -.2, .35, -.5, 0); g.quadraticCurveTo(-.7, -.2, -.92, .05); g.stroke(); }
  };
  const SIZE = { spark: 9, star: 9, leaf: 12, snow: 9, feather: 16, wind: 52, redcell: 10, cell: 25, antibody: 12, air: 13, bubble: 13, grain: 9, drop: 10, egg: 25, swimmer: 19, paw: 11 };
  const LEVEL = { wind: 1, swimmer: 1 };           // צורות שנשארות אופקיות

  function sprite(kind, color, r) {
    const key = kind + color;
    if (!sprites[key]) {
      const [c, g] = sheet(r * 2.2, r * 2.2);
      g.translate(r * 1.1, r * 1.1); g.scale(r, r);
      (DRAW[kind] || DRAW.spark)(g, color);
      sprites[key] = c;
    }
    return sprites[key];
  }

  /* החלקיקים מרחפים בקופסה שנעה איתנו, והולכים ביניהם */
  const BOX = 5, CEILING = 2.6;
  function buildFloating() {
    const r = Math.random;
    for (const p of layer.particles) {
      const from = p.from || 0, to = p.to === undefined ? 1 : p.to, size = (SIZE[p.kind] || 10) / 330;
      for (let i = 0; i < p.count * 2; i++) {
        const v = .1 + r() * .16, a = r() * TAU;
        bits.push({
          img: sprite(p.kind, p.colors[i % p.colors.length], (SIZE[p.kind] || 10) * 2), size: size * (.6 + r() * .8),
          x: r() * BOX, y: r() * CEILING, z: r() * BOX, low: (1 - to) * CEILING, high: (1 - from) * CEILING,
          vx: p.move === 'side' ? v * 1.6 : p.move === 'drift' ? Math.cos(a) * .08 : 0, vz: p.move === 'drift' ? Math.sin(a) * .08 : 0,
          vy: p.move === 'fall' ? -v : p.move === 'rise' ? v : 0,
          phase: a, spin: LEVEL[p.kind] ? 0 : (r() - .5) * 1.1, turn: LEVEL[p.kind] ? 0 : a, twinkle: p.kind === 'spark' || p.kind === 'star'
        });
      }
    }
  }
  const wrap = (v, size) => ((v % size) + size) % size;
  function drawFloating(dt) {
    const c = Trail.view.position, seen = [];
    for (const b of bits) {
      b.x += b.vx * dt; b.y += b.vy * dt; b.z += b.vz * dt; b.turn += b.spin * dt;
      const span = b.high - b.low, y = b.low + wrap(b.y, span);
      const dx = wrap(b.x - c.x, BOX) - BOX / 2, dz = wrap(b.z - c.z, BOX) - BOX / 2;
      const p = project(c.x + dx + Math.sin(time * .8 + b.phase) * .06, y, c.z + dz);
      if (!p || p.depth < .4 || p.x < -90 || p.x > W + 90 || p.y < -90 || p.y > H + 90) continue;
      const edge = BOX / 2 - Math.max(Math.abs(dx), Math.abs(dz)), rim = Math.min(y - b.low, b.high - y);
      p.a = Math.min(.95, edge * 2.5, rim * 5, (p.depth - .4) * 3) * (b.twinkle ? .6 + .4 * Math.sin(time * 3 + b.phase) : 1);
      if (p.a > .02) { p.b = b; seen.push(p); }
    }
    for (const p of seen.sort((a, b) => b.depth - a.depth)) {
      const s = Math.min(44, p.b.size * p.scale * .9);
      ctx.save(); ctx.globalAlpha = p.a; ctx.translate(p.x, p.y); ctx.rotate(p.b.turn);
      ctx.drawImage(p.b.img, -s, -s, s * 2, s * 2); ctx.restore();
    }
  }

  /* מה שזורם לאורך השבילים: תאי דם בכלי הדם, נקודות אור בשאר */
  function drawFlow() {
    const blood = layer.path === 'vessel', c = Trail.view.position;
    for (const edge of Trail.edges) {
      const gap = blood ? .3 : .48, shift = time * .22;
      for (let i = Math.ceil((edge.from - shift) / gap); i * gap + shift < edge.to; i++) {
        const q = Trail.at(edge, i * gap + shift);
        if (Math.hypot(q.x - c.x, q.z - c.z) > DETAIL) continue;
        const p = ground(q);
        if (!p) continue;
        const side = Math.sin(i * 2.4 + time * .5) * (blood ? .75 : .85), s = p.m * (blood ? .05 : .055);
        const img = blood ? sprite('redcell', '#ff5a6c', 16) : sprite('spark', layer.glow, 24);
        ctx.save();
        ctx.globalAlpha = p.fade * edge.alpha;
        ctx.translate(p.x + p.nx * p.w * side, p.y + p.ny * p.w * side);
        if (blood) ctx.rotate(i + time * .6);
        ctx.drawImage(img, -s, -s, s * 2, s * 2); ctx.restore();
      }
    }
  }

  /* ---------- תחנות ---------- */
  function buildStations() {
    holder.textContent = '';
    buttons = Trail.stations.map((s, i) => {
      const el = document.createElement('button'), orb = document.createElement('i'), bubble = document.createElement('span');
      el.type = 'button'; el.className = 'station'; el.setAttribute('aria-label', `תחנה ${s.id}`);
      el.style.setProperty('--wait', -i * .7 + 's');
      orb.textContent = s.id;
      bubble.className = 'soon'; bubble.setAttribute('role', 'status');
      el.append(orb, bubble); holder.append(el);
      const b = { s, el, bubble };
      el.onclick = () => { if (bubble.textContent) bubble.textContent = ''; else say(b); };
      return b;
    });
  }
  function placeStations() {
    for (const { s, el } of buttons) {
      const d = Math.hypot(Trail.distance(s.s), s.x - Trail.view.position.x), p = d > .4 && d < RANGE - 2 && project(s.x, .5, -(Trail.s + Trail.distance(s.s)));
      const seen = p && p.x > -50 && p.x < W + 50 && p.y > -50 && p.y < H + 50;
      el.style.visibility = seen ? '' : 'hidden';
      if (!seen) continue;
      el.style.transform = `translate(${p.x}px,${p.y}px)`;
      el.style.zIndex = Math.round(100 - p.depth * 5);
      el.style.setProperty('--size', Math.min(84, Math.max(16, p.scale * .3)) + 'px');
      el.style.opacity = Math.min(1, (RANGE - 2 - d) / 3, (d - .4) / .5);
      el.classList.toggle('visited', s.visited);
    }
  }
  function say(b) {
    clearTimeout(say.timer);
    buttons.forEach(o => { o.bubble.textContent = ''; });
    b.bubble.textContent = 'בקרוב';
    say.timer = setTimeout(() => { b.bubble.textContent = ''; }, 2600);
  }

  /* ---------- לולאת הציור ---------- */
  let broke = false;
  function draw(dt) {
    if (!pathPen) return;
    Trail.update(dt);
    lens = Trail.lens(W / H); facing = Trail.view.path; from = Trail.view.stand;
    paintPath(); placeStations();
    const status = Trail.check();
    if (status.reached) {
      const b = buttons.find(b => b.s === status.reached);
      if (b) b.el.classList.add('visited');
      try { navigator.vibrate?.(60); } catch {}
    }
    news?.(status);
    ctx.clearRect(0, 0, W, H);
    facing = Trail.view.rotation; from = Trail.view.position;
    drawTube();
    ctx.globalAlpha = .94;                         // קצת שקוף, כדי שהשביל ישתלב ברצפה האמיתית
    ctx.drawImage(pathImage, 0, 0, W, H);
    ctx.globalAlpha = 1;
    facing = Trail.view.path; from = Trail.view.stand;
    drawFlow();
    facing = Trail.view.rotation; from = Trail.view.position;
    drawElements(); drawFloating(still.matches ? 0 : dt);
  }
  function tick(now) {
    const dt = Math.min(.05, (now - last) / 1000 || 0);
    last = now; if (!still.matches) time += dt;
    frame = requestAnimationFrame(tick);
    try { draw(dt); } catch (err) { if (!broke) { broke = true; Log.add('draw: ' + err.message); console.error(err); } }
  }

  function layout() {
    if (!layer) return;
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h) return;
    cancelAnimationFrame(frame);
    W = w; H = h; dpr = Math.min(devicePixelRatio || 1, 1.5);
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    [pathImage, pathPen] = sheet(W, H); bits = []; sprites = {};
    buildFloating();
    last = performance.now(); frame = requestAnimationFrame(tick);
  }

  function start(world, onNews) {
    stop();
    news = onNews; layer = world.layer; broke = false;
    Trail.load(world); loadArt();
    holder.style.setProperty('--glow', layer.glow);
    buildStations(); layout();
  }
  function stop() {
    cancelAnimationFrame(frame); clearTimeout(say.timer);
    layer = pathImage = pathPen = news = null; bits = []; sprites = {}; runs = []; buttons = []; shown = []; labels = [];
    holder.textContent = '';
    ctx.clearRect(0, 0, W, H);
  }

  new ResizeObserver(layout).observe(canvas);
  return { start, stop, pick };
})();
