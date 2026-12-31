/*
  השכבה הקסומה: השבילים, התחנות והחלקיקים. המראה לפי layer שבקובץ data/worlds.js,
  השביל ומקומנו עליו לפי js/trail.js. כל נקודה על הרצפה מוטלת למסך לפי נקודת המבט.
*/
const Overlay = (() => {
  const canvas = document.getElementById('overlay');
  const holder = document.getElementById('stations');
  const ctx = canvas.getContext('2d');
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  const TAU = Math.PI * 2;
  const HALF = .5;           // חצי רוחב השביל: ממלא את רוחב המסך ליד הרגליים. 
  const WIDEN = .07;                      // כמה השביל מתרחב עם המרחק, כדי שבעיניים הוא ייעשה רק מעט צר יותר
  const RANGE = 7, DETAIL = 6;          // עד איזה מרחק רואים שביל, ועד איזה מרחק מציירים פרטים

  let layer = null, W = 0, H = 0, dpr = 1, frame = 0, last = 0, time = 0;
  let runs = [], pathImage = null, pathPen = null, bits = [], sprites = {}, buttons = [];
  let ar = false, news = null, lens = null;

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
    const { position: c, rotation: q } = Trail.view, k = lens;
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
    if (!mid || mid.depth > RANGE) return null;
    const half = HALF + WIDEN * Math.hypot(p.x - Trail.view.position.x, p.z - Trail.view.position.z);
    const left = project(p.x + p.tz * half, 0, p.z - p.tx * half), right = project(p.x - p.tz * half, 0, p.z + p.tx * half);
    if (!left || !right) return null;
    const w = half * mid.scale, side = right.x < left.x ? -1 : 1;
    return { x: mid.x, y: mid.y, w, nx: side * (right.x - left.x) / 2 / w, ny: side * (right.y - left.y) / 2 / w, u: p.u, m: mid.scale, q: Math.min(1, Trail.view.position.y / Math.hypot(Trail.view.position.y, p.x - Trail.view.position.x, p.z - Trail.view.position.z)), depth: mid.depth, t: .5 - .5 * Math.cos(p.u * .6), skin: p.skin, fade: Math.min(1, (RANGE - mid.depth) / 2) * p.a };
  }
  function buildRuns() {
    runs = [];
    for (const edge of Trail.edges) {
      let run = null;
      edge.points.forEach((p, i) => {
        const far = Math.hypot(p.x - Trail.view.position.x, p.z - Trail.view.position.z);
        if (far > 2.5 && i % 2 && i < edge.points.length - 1) return;        // רחוק מספיקות פחות נקודות
        const g = ground(p);
        if (!g || g.fade * edge.alpha < .01) { run = null; return; }
        g.fade *= edge.alpha;
        // בתוך קטע אחד הצדדים לא מתחלפים, גם כשהשביל פונה לעברנו
        if (run) { const b = run[run.length - 1]; if (b.nx * g.nx + b.ny * g.ny < 0) { g.nx *= -1; g.ny *= -1; } }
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
      if (far > DETAIL || (far > 3 && gap < .12 && k % 2)) continue;
      const g = ground(p);
      if (g && g.skin > .03 && g.w > 2 && g.x > -g.w * 2 && g.x < W + g.w * 2 && g.y > -g.w * 2 && g.y < H + g.w * 2) shapes.push([g, k, Math.min(1, (DETAIL - far) / 2) * g.fade * edge.alpha * g.skin]);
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
  /* קודם שוליים לכל השבילים, אחר כך המילוי. ככה בפיצול הם מתחברים לשביל אחד רחב */
  function road(g, edge, fill) { ribbon(g, 1.07, 1, t => blend(edge, t)); ribbon(g, 1, 1, fill && (t => blend(fill, t))); }

  /* כל הגדלים במטרים, כך שהפרטים קטנים והשביל רחב */
  const PATHS = {
    furrows(g) {
      road(g, ['#3d7a2e', '#8fd44f'], ['#8a5a33', '#7a5a30', '#6f9a3c']);
      for (const o of [-.75, -.45, -.15, .15, .45, .75]) rail(g, o, .03, t => blend(['#6f4524', '#5a7a34'], t));
      along(.32, (p, k) => {
        for (const o of k % 2 ? [-1.02, -.3, .6] : [1.02, .3, -.6]) {
          const [x, y] = across(p, o), s = p.m * (Math.abs(o) > 1 ? .13 : .07);
          g.strokeStyle = '#2f7d35'; g.lineWidth = s * .14; g.lineCap = 'round';
          g.beginPath(); g.moveTo(x, y); g.lineTo(x, y - s); g.stroke();
          for (const d of [-1, 1]) {
            g.fillStyle = d > 0 ? '#a6e05a' : '#6cc04a';
            g.beginPath(); g.moveTo(x, y - s * .55); g.quadraticCurveTo(x + d * s * .8, y - s * .7, x + d * s * .85, y - s * 1.35); g.quadraticCurveTo(x + d * s * .1, y - s * 1.3, x, y - s * .55); g.fill();
          }
        }
      });
    },
    'ice-fire'(g) {
      road(g, ['#e6f8ff', '#ffd35c'], ['#5fb4e6', '#a9dcf5', '#f0934a', '#d9531f']);
      along(.27, (p, k) => {
        const r = noise(k * 7919 + 101); r();
        for (const o of k % 2 ? [-.62, 0, .62] : [-.32, .32]) {
          const [x, y] = across(p, o + (r() - .5) * .08), a = p.m * .15, b = a * p.q, seed = k * 7919 + Math.round(o * 100) + 300;
          g.fillStyle = blend(['#2f86bd', '#8a6a5c', '#8f2a08'], p.t); blob(g, x, y + p.m * .03, a, b, noise(seed), 7); g.fill();
          const f = g.createLinearGradient(x, y - b, x, y + b);
          f.addColorStop(0, blend(['#ffffff', '#fff7e0', '#ffe08a'], p.t)); f.addColorStop(1, blend(layer.colors, p.t));
          g.fillStyle = f; blob(g, x, y, a, b, noise(seed), 7); g.fill();
        }
      });
    },
    wind(g) {
      road(g, ['#ffffff', '#ffffff'], ['#7fc4ea', '#9fd8ee', '#f0c98a']);
      for (let i = 0; i < 7; i++) {
        const base = -.84 + i * .28;
        rail(g, p => base + Math.sin(p.u * 3.4 + i * 1.1) * .1, i % 2 ? .02 : .04, '#e9f6fd');
      }
      along(.8, (p, k) => {
        const s = p.m * .09, [x, y] = across(p, k % 2 ? 1.12 : -1.12);
        g.strokeStyle = '#fff'; g.lineWidth = Math.max(1, s * .2); g.lineCap = 'round'; g.beginPath();
        for (let a = 0; a < 9; a += .3) { const q = s * (1 - a / 10); g.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q * .8); }
        g.stroke();
      });
    },
    vessel(g) {
      road(g, ['#8d1730', '#b83a4c'], ['#d8324a', '#e8505f', '#f07a80']);
      ribbon(g, .7, .25, () => '#ffb0b0');
      rail(g, -.84, .025, '#ffb9bd');
      along(.7, (p, k) => {
        const d = k % 2 ? 1 : -1, l = p.m * .22, [x, y] = across(p, d);
        g.strokeStyle = '#b5283f'; g.lineCap = 'round';
        g.lineWidth = p.m * .045; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + d * l * .5, y - l * .1, x + d * l, y - l * .55); g.stroke();
        g.lineWidth = p.m * .022; g.beginPath(); g.moveTo(x + d * l * .55, y - l * .2); g.lineTo(x + d * l * 1.05, y - l * .05); g.stroke();
      });
    },
    bubbles(g) {
      road(g, ['#ffffff', '#d9f3ff'], ['#c08fd0', '#9a9ae6', '#6fc3f0']);
      along(.06, (p, k) => {
        const r = noise((Math.imul(k + 7, 2654435761) >>> 2) + 1); r();
        const s = p.m * (.025 + r() * r() * .1), [x, y] = across(p, (r() * 2 - 1) * .95), c = blend(layer.colors, p.t);
        const f = g.createRadialGradient(x - s * .35, y - s * .4, s * .1, x, y, s);
        f.addColorStop(0, '#ffffff'); f.addColorStop(.35, rgba(c, .7)); f.addColorStop(1, rgba(c, .95));
        g.fillStyle = f; g.beginPath(); g.arc(x, y, s, 0, TAU); g.fill();
        g.strokeStyle = 'rgba(255,255,255,.75)'; g.lineWidth = Math.max(.8, s * .07); g.stroke();
      });
    },
    folds(g) {
      road(g, ['#8f2f3c', '#c9685f'], ['#d98078', '#e79a88', '#eeb08f']);
      along(.17, p => {
        const a = Math.atan2(p.ny, p.nx), b = p.m * .1 * p.q, c = blend(layer.colors, p.t);
        const [x0, y0] = across(p, -1), [x1, y1] = across(p, 1), f = g.createLinearGradient(x0, y0, x1, y1);
        f.addColorStop(0, blend([c, '#8f2f3c'], .4)); f.addColorStop(.45, blend([c, '#ffffff'], .35)); f.addColorStop(1, blend([c, '#8f2f3c'], .4));
        g.fillStyle = f; g.beginPath(); g.ellipse(p.x, p.y, p.w * 1.03, b, a, 0, TAU); g.fill();
        g.strokeStyle = 'rgba(130,35,50,.4)'; g.lineWidth = Math.max(.8, p.m * .01); g.stroke();
      });
    },
    helix(g) {
      const a = p => Math.sin(p.u * 3.6) * .88, b = p => -a(p);
      road(g, ['#ffd7e6', '#ffe9c9'], ['#8c4a9e', '#a2508f', '#b85a80']);
      along(.13, p => {
        const o = a(p); if (Math.abs(o) < .15) return;
        g.lineCap = 'round'; g.lineWidth = p.m * .025;
        for (const [d, c] of [[o, layer.colors[1]], [-o, layer.colors[2]]]) { g.strokeStyle = c; g.beginPath(); g.moveTo(p.x, p.y); g.lineTo(...across(p, d)); g.stroke(); }
      });
      rail(g, b, .085, '#6a2380'); rail(g, b, .06, layer.colors[2]);
      rail(g, a, .085, '#a81d50'); rail(g, a, .06, layer.colors[0]);
    }
  };

  function paintPath() {
    const g = pathPen;
    buildRuns();
    g.clearRect(0, 0, W, H);
    for (const [size, alpha] of [[1.3, .1], [1.2, .13], [1.12, .18]]) halo(g, size, alpha);
    (PATHS[layer.path] || PATHS.furrows)(g);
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
    swimmer(g, c) { g.fillStyle = g.strokeStyle = c; g.beginPath(); g.ellipse(.68, 0, .27, .18, 0, 0, TAU); g.fill(); g.lineWidth = .08; g.lineCap = 'round'; g.beginPath(); g.moveTo(.45, 0); g.bezierCurveTo(.1, -.35, -.2, .35, -.5, 0); g.quadraticCurveTo(-.7, -.2, -.92, .05); g.stroke(); }
  };
  const SIZE = { spark: 9, star: 9, leaf: 12, snow: 9, feather: 16, wind: 52, redcell: 10, cell: 25, antibody: 12, air: 13, bubble: 13, grain: 9, drop: 10, egg: 25, swimmer: 19 };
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
      for (let i = 0; i < p.count * 3; i++) {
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
      const s = Math.min(90, p.b.size * p.scale * 1.1);
      ctx.save(); ctx.globalAlpha = p.a; ctx.translate(p.x, p.y); ctx.rotate(p.b.turn);
      ctx.drawImage(p.b.img, -s, -s, s * 2, s * 2); ctx.restore();
    }
  }

  /* מה שזורם לאורך השבילים: תאי דם בכלי הדם, נקודות אור בשאר */
  function drawFlow() {
    const blood = layer.path === 'vessel', c = Trail.view.position;
    for (const edge of Trail.edges) {
      const gap = blood ? .28 : .45, shift = time * .22;
      for (let i = Math.ceil((edge.from - shift) / gap); i * gap + shift < edge.to; i++) {
        const q = Trail.at(edge, i * gap + shift);
        if (Math.hypot(q.x - c.x, q.z - c.z) > DETAIL) continue;
        const p = ground(q);
        if (!p) continue;
        const side = Math.sin(i * 2.4 + time * .5) * (blood ? .75 : .85), s = p.m * (blood ? .055 : .08);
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
      const p = s.on && s.alpha > .02 && project(s.x, .13, s.z);
      // תחנה של שביל צדדי שיוצאת מהמסך נשארת בקצה שלו, כדי שיראו לאן אפשר לפנות
      if (p && s.on === 'path' && p.x > -W && p.x < W * 2) p.x = Math.min(W - 34, Math.max(34, p.x));
      const seen = p && p.depth < RANGE && p.x > -50 && p.x < W + 50 && p.y > -50 && p.y < H + 50;
      el.style.visibility = seen ? '' : 'hidden';
      if (!seen) continue;
      el.style.transform = `translate(${p.x}px,${p.y}px)`;
      el.style.zIndex = Math.round(100 - p.depth * 5);
      el.style.setProperty('--size', Math.min(110, Math.max(22, p.scale * .24)) + 'px');
      el.style.opacity = Math.min(1, (RANGE - p.depth) / 2) * s.alpha;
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
  function draw(dt, instant) {
    if (!pathPen) return;
    Trail.update(dt, instant);
    lens = Trail.lens(W / H);
    paintPath(); placeStations();
    const status = Trail.check();
    if (status.reached) {
      const b = buttons.find(b => b.s === status.reached);
      if (b) { b.el.classList.add('visited'); say(b); }
      try { navigator.vibrate?.(60); } catch {}
    }
    status.seen = runs.some(run => run.some(p => p.x > 0 && p.x < W && p.y > 0 && p.y < H));
    news?.(status, dt);
    ctx.clearRect(0, 0, W, H);
    ctx.globalAlpha = .8 + .04 * Math.sin(time * 1.6);          // קצת שקוף, כדי שהרצפה האמיתית תיראה דרכו
    ctx.drawImage(pathImage, 0, 0, W, H);
    ctx.globalAlpha = 1;
    drawFlow(); drawFloating(still.matches ? 0 : dt);
  }
  function tick(now) {
    const dt = Math.min(.05, (now - last) / 1000 || 0);
    last = now; time += dt; draw(dt);
    frame = requestAnimationFrame(tick);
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
    if (ar) return;                                // עם AR מציירים יחד עם כל תמונה מהמצלמה
    if (still.matches) draw(0, true);
    else { last = performance.now(); frame = requestAnimationFrame(tick); }
  }

  /* נקראת בכל תמונה ממנוע ה-AR. null מחזיר לתנועה לפי צעדים */
  function setPose(pose) {
    if (!layer) return;
    if (ar !== !!pose) { ar = !!pose; Trail.useDevice(pose); if (ar) cancelAnimationFrame(frame); else layout(); last = performance.now(); }
    if (!pose) return;
    Trail.useDevice(pose);
    const now = performance.now(), dt = Math.min(.1, (now - last) / 1000);
    last = now; if (!still.matches) time += dt;
    draw(dt);
  }
  /* אחרי צעד, גרירה או פנייה. בלי הנפשה מציירים מיד */
  function refresh() { if (layer && !ar && still.matches) draw(0, true); }

  function start(world, onNews) {
    stop();
    news = onNews; layer = world.layer;
    Trail.load(world);
    holder.style.setProperty('--glow', layer.glow);
    buildStations(); layout();
  }
  function stop() {
    cancelAnimationFrame(frame); clearTimeout(say.timer);
    layer = pathImage = pathPen = news = null; ar = false; bits = []; sprites = {}; runs = []; buttons = [];
    holder.textContent = '';
    ctx.clearRect(0, 0, W, H);
  }

  new ResizeObserver(layout).observe(canvas);
  still.addEventListener?.('change', layout);
  return { start, stop, setPose, refresh };
})();
