/*
  השכבה הקסומה: שביל, נקודות זוהרות וחלקיקים. הכול מצויר לפי layer שבקובץ data/worlds.js.
  השביל אינסופי, ויש שני מצבים:
  בלי AR   השביל מוצמד למסך. walked הוא המרחק שהלכנו, והוא גדל עם הצעדים או בגרירה.
  עם AR    השביל מונח על הרצפה, במטרים. pose הוא מקום הטלפון, וכל נקודה מוטלת ממנו למסך.
*/
const Overlay = (() => {
  const canvas = document.getElementById('overlay');
  const holder = document.getElementById('stations');
  const ctx = canvas.getContext('2d');
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  const TAU = Math.PI * 2;

  let layer = null, W = 0, H = 0, dpr = 1, frame = 0, last = 0, time = 0;
  let line = [], pathImage = null, pathPen = null, bits = [], sprites = {}, stations = [];
  let walked = 0, target = 0, speed = 0, painted = -1;
  let runs = [], pose = null, onReach = null;

  const HORIZON = .124, NEAR = 1.06, FAR = 1.53;   // גבהים במסך, ועומק השביל שרואים
  const STEP = .07;                                // כמה מתקדמים בצעד אחד
  const SPACING = .42, FIRST = .62, REACHED = .36; // מרחק בין נקודות, הראשונה, ומתי מגיעים אליה

  const GROUND = {                                 // מידות במצב AR, במטרים
    half: .2, start: .45, back: 2.5, ahead: 6.5, first: 1.5, spacing: 1.5, reach: .75,
    grain: .305                                    // מתאים את קצב הדוגמאות והפיתולים למטרים
  };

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

  /* ---------- גאומטריה של השביל ---------- */
  /* נקודה על השביל במרחק z לפנינו. u הוא המקום הקבוע שלה בעולם, t הוא 0 קרוב ו-1 רחוק */
  function point(z) {
    const p = Math.exp(-z), u = walked + z, b = layer.bend, base = Math.min(W, H * .62);
    const wave = Math.sin(u * b.turns + b.start) + .3 * Math.sin(u * b.turns * 1.7 + b.start * 2);
    const swing = b.size * p ** .45 * Math.min(1, .45 + Math.max(0, z) * 1.6);
    return { x: W * .5 + wave * swing * base, y: (HORIZON + (NEAR - HORIZON) * p) * H, w: base * .135 * p, z, u, t: (1 - p) / (1 - Math.exp(-FAR)) };
  }
  function withNormal(z) {
    const a = point(z - .01), b = point(z + .01), o = point(z), len = Math.hypot(b.x - a.x, b.y - a.y) || 1;
    o.nx = -(b.y - a.y) / len; o.ny = (b.x - a.x) / len;
    return o;
  }
  function buildLine() {
    runs = [];
    if (pose) {
      // דגימה צפופה ליד הטלפון ודלילה רחוק ממנו. runs הם קטעי השביל שנמצאים לפני המצלמה
      let run = null; const here = -pose.position.z;
      for (let i = -26; i <= 46; i++) {
        const m = here + Math.sign(i) * (i < 0 ? GROUND.back : GROUND.ahead) * Math.abs(i / (i < 0 ? 26 : 46)) ** 1.6;
        const p = m < GROUND.start ? null : ground(m);
        if (!p) { run = null; continue; }
        if (!run) runs.push(run = []);
        run.push(p);
      }
      return;
    }
    line = [];
    for (let i = 0; i <= 60; i++) line.push(withNormal(-.05 + (FAR + .05) * i / 60));
    runs = [line];
  }

  /* ---------- מצב AR: מהרצפה למסך ---------- */
  function project(x, y, z) {
    const { position: c, rotation: q, lens: k } = pose;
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
  /* נקודה על השביל, m מטרים מתחילתו */
  function ground(m) {
    const at = u => { const g = u * GROUND.grain, b = layer.bend, ease = Math.min(1, u / 2); return (Math.sin(g * b.turns + b.start) - Math.sin(b.start) * (1 - ease) + .3 * Math.sin(g * b.turns * 1.7 + b.start * 2)) * b.size * 2.2 * ease; };
    const x = at(m), slope = (at(m + .02) - at(m - .02)) / .04, len = Math.hypot(1, slope), h = GROUND.half;
    const mid = project(x, 0, -m), left = project(x - h / len, 0, -m - h * slope / len), right = project(x + h / len, 0, -m + h * slope / len);
    if (!mid || !left || !right) return null;
    const w = h * mid.scale, turn = m / 6 % 2;
    return { x: mid.x, y: mid.y, w, nx: (right.x - left.x) / 2 / w, ny: (right.y - left.y) / 2 / w, side: x, u: m * GROUND.grain, depth: mid.depth, t: turn > 1 ? 2 - turn : turn };
  }

  /* ---------- ציור השביל (מחדש רק כשמתקדמים) ---------- */
  function ribbon(g, scale, alpha, shade) {
    for (const run of runs) for (let i = 0; i < run.length - 1; i++) {
      const a = run[i], b = run[i + 1], c = shade ? shade(a.t) : blend(layer.colors, a.t);
      g.fillStyle = g.strokeStyle = rgba(c, alpha);
      g.beginPath();
      g.moveTo(a.x + a.nx * a.w * scale, a.y + a.ny * a.w * scale);
      g.lineTo(b.x + b.nx * b.w * scale, b.y + b.ny * b.w * scale);
      g.lineTo(b.x - b.nx * b.w * scale, b.y - b.ny * b.w * scale);
      g.lineTo(a.x - a.nx * a.w * scale, a.y - a.ny * a.w * scale);
      g.closePath(); g.fill();
      if (alpha === 1) { g.lineWidth = .8; g.stroke(); }
    }
  }
  function rail(g, offset, width, color) {
    g.lineCap = 'round';
    for (const run of runs) for (let i = 0; i < run.length - 1; i++) {
      const a = run[i], b = run[i + 1], o = typeof offset === 'function' ? offset : () => offset;
      g.strokeStyle = typeof color === 'function' ? color(a.t) : color;
      g.lineWidth = Math.max(.8, a.w * width);
      g.beginPath();
      g.moveTo(a.x + a.nx * a.w * o(a), a.y + a.ny * a.w * o(a));
      g.lineTo(b.x + b.nx * b.w * o(b), b.y + b.ny * b.w * o(b));
      g.stroke();
    }
  }
  /* צורות לאורך השביל, מהרחוק לקרוב. k קבוע לכל צורה, כך שהיא נשארת עצמה כשמתקרבים */
  function along(gap, fn) {
    if (pose) {
      const d = gap * GROUND.half, here = -pose.position.z;
      const shapes = [];
      for (let k = Math.max(Math.ceil(GROUND.start / d), Math.ceil((here - 1.5) / d)); k <= (here + 5) / d; k++) {
        const p = ground(k * d);
        if (p && p.w > 2 && p.x > -p.w * 2 && p.x < W + p.w * 2 && p.y > -p.w * 2 && p.y < H + p.w * 2) shapes.push([p, k]);
      }
      shapes.sort((a, b) => b[0].depth - a[0].depth).forEach(([p, k]) => fn(p, k));
      return;
    }
    const d = gap * Math.min(W, H * .62) * .135 / ((NEAR - HORIZON) * H);
    for (let k = Math.floor((walked + FAR) / d); k >= Math.max(0, Math.ceil((walked - .12) / d)); k--) fn(withNormal(k * d - walked), k);
  }
  function halo(g, scale, alpha) {
    g.fillStyle = rgba(layer.glow, alpha);
    for (const run of runs) {
      g.beginPath();
      for (const p of run) g.lineTo(p.x + p.nx * p.w * scale, p.y + p.ny * p.w * scale);
      for (const p of [...run].reverse()) g.lineTo(p.x - p.nx * p.w * scale, p.y - p.ny * p.w * scale);
      g.fill();
    }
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

  const PATHS = {
    furrows(g) {
      ribbon(g, 1, .86);
      for (const o of [-.66, -.22, .22, .66]) rail(g, o, .13, t => rgba(blend(['#4a2a14', '#2f6f2c', '#7fb53c'], t), .8));
      along(1.1, (p, k) => {
        for (const side of [-1, 1]) {
          const x = p.x + p.nx * p.w * 1.02 * side, y = p.y + p.ny * p.w * 1.02 * side, s = p.w * .52;
          g.strokeStyle = '#2f7d35'; g.lineWidth = s * .16; g.lineCap = 'round';
          g.beginPath(); g.moveTo(x, y); g.lineTo(x, y - s); g.stroke();
          for (const d of [-1, 1]) {
            g.fillStyle = d === side ? '#a6e05a' : '#6cc04a';
            g.beginPath(); g.moveTo(x, y - s * .55); g.quadraticCurveTo(x + d * s * .8, y - s * .7, x + d * s * .85, y - s * 1.35); g.quadraticCurveTo(x + d * s * .1, y - s * 1.3, x, y - s * .55); g.fill();
          }
        }
      });
    },
    'ice-fire'(g) {
      ribbon(g, 1, .62, t => blend(['#2f9fe6', '#8fd6fb', '#ffab4a', '#f2541b'], t));
      for (const o of [-1, 1]) rail(g, o, .07, t => blend(['#e6f8ff', '#ffffff', '#fff0c0', '#ffd35c'], t));
      along(1.05, (p, k) => {
        const side = (k % 2 ? 1 : -1) * .34, x = p.x + p.nx * p.w * side, y = p.y + p.ny * p.w * side, c = blend(layer.colors, p.t);
        g.fillStyle = rgba(blend(['#1f6fae', '#7a5a5a', '#8f2a08'], p.t), .75); blob(g, x, y + p.w * .13, p.w * .66, p.w * .4, noise(k * 7919 + 101), 7); g.fill();
        const f = g.createLinearGradient(x, y - p.w * .4, x, y + p.w * .4);
        f.addColorStop(0, blend(['#ffffff', '#fff7e0', '#ffe08a'], p.t)); f.addColorStop(1, c);
        g.fillStyle = f; blob(g, x, y, p.w * .66, p.w * .4, noise(k * 7919 + 101), 7); g.fill();
        g.strokeStyle = 'rgba(255,255,255,.8)'; g.lineWidth = Math.max(1, p.w * .035);
        g.beginPath(); g.moveTo(x - p.w * .3, y - p.w * (.05 + (k % 3) * .04)); g.lineTo(x, y + p.w * .06); g.lineTo(x + p.w * .26, y - p.w * .12); g.stroke();
      });
    },
    wind(g) {
      ribbon(g, 1, .38);
      for (let i = 0; i < 7; i++) {
        const base = -.9 + i * .3;
        rail(g, p => base + Math.sin(p.u * 10 + i * 1.1) * .16, i % 2 ? .07 : .15, t => rgba(blend(i % 3 ? layer.colors : ['#ffffff', '#ffffff'], t), .92));
      }
      along(2.6, p => {
        const s = p.w * .3, x = p.x + p.nx * p.w * 1.25, y = p.y + p.ny * p.w * 1.25;
        g.strokeStyle = 'rgba(255,255,255,.9)'; g.lineWidth = Math.max(1, s * .22); g.beginPath();
        for (let a = 0; a < 9; a += .3) { const q = s * (1 - a / 10); g.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q * .8); }
        g.stroke();
      });
    },
    vessel(g) {
      ribbon(g, 1.16, 1, t => blend(['#7d0f26', '#a31f38', '#cf5563'], t));
      ribbon(g, .96, 1);
      ribbon(g, .62, .35, () => '#ffb0b0');
      rail(g, -.62, .1, 'rgba(255,255,255,.6)');
      along(3.4, (p, k) => {
        const d = k % 2 ? 1 : -1, l = p.w * 1.5, x = p.x + p.nx * p.w * d, y = p.y + p.ny * p.w * d;
        g.strokeStyle = 'rgba(200,45,70,.85)'; g.lineCap = 'round';
        g.lineWidth = p.w * .22; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + d * l * .5, y - l * .1, x + d * l, y - l * .55); g.stroke();
        g.lineWidth = p.w * .11; g.beginPath(); g.moveTo(x + d * l * .55, y - l * .2); g.lineTo(x + d * l * 1.05, y - l * .05); g.stroke();
      });
    },
    bubbles(g) {
      ribbon(g, .8, .45);
      along(.42, (p, k) => {
        const r = noise(k * 7919 + 23); r();
        const o = (r() * 2 - 1) * .85, s = p.w * (.2 + r() * .32), x = p.x + p.nx * p.w * o, y = p.y + p.ny * p.w * o, c = blend(layer.colors, p.t);
        const f = g.createRadialGradient(x - s * .35, y - s * .4, s * .1, x, y, s);
        f.addColorStop(0, '#ffffff'); f.addColorStop(.35, rgba(c, .75)); f.addColorStop(1, rgba(c, .95));
        g.fillStyle = f; g.beginPath(); g.arc(x, y, s, 0, TAU); g.fill();
        g.strokeStyle = 'rgba(255,255,255,.75)'; g.lineWidth = Math.max(.8, s * .07); g.stroke();
      });
    },
    folds(g) {
      ribbon(g, 1.12, 1, t => blend(['#8f2f3c', '#b8505a', '#e08a78'], t));
      along(.42, p => {
        const a = Math.atan2(p.ny, p.nx), c = blend(layer.colors, p.t);
        const f = g.createLinearGradient(p.x - p.nx * p.w, p.y - p.ny * p.w, p.x + p.nx * p.w, p.y + p.ny * p.w);
        f.addColorStop(0, blend([c, '#8f2f3c'], .35)); f.addColorStop(.4, blend([c, '#ffffff'], .4)); f.addColorStop(1, blend([c, '#8f2f3c'], .45));
        g.fillStyle = f; g.beginPath(); g.ellipse(p.x, p.y, p.w * 1.1, p.w * .27, a, 0, TAU); g.fill();
        g.strokeStyle = 'rgba(130,35,50,.55)'; g.lineWidth = Math.max(.8, p.w * .05); g.stroke();
      });
    },
    helix(g) {
      const a = p => Math.sin(p.u * 15) * .95, b = p => -a(p);
      ribbon(g, 1, .2);
      along(.5, p => {
        const o = a(p); if (Math.abs(o) < .25) return;
        g.lineCap = 'round'; g.lineWidth = p.w * .11;
        for (const [d, c] of [[o, layer.colors[1]], [-o, layer.colors[2]]]) {
          g.strokeStyle = c; g.beginPath(); g.moveTo(p.x, p.y); g.lineTo(p.x + p.nx * p.w * d, p.y + p.ny * p.w * d); g.stroke();
        }
      });
      rail(g, b, .3, '#7d2c8f'); rail(g, b, .2, layer.colors[2]);
      rail(g, a, .3, '#a81d50'); rail(g, a, .2, layer.colors[0]);
    }
  };

  function paintPath() {
    const g = pathPen;
    buildLine();
    g.globalCompositeOperation = 'source-over';
    g.clearRect(0, 0, W, H);
    for (const [size, alpha] of [[1.9, .07], [1.65, .09], [1.42, .12], [1.22, .16]]) halo(g, size, alpha);
    (PATHS[layer.path] || PATHS.furrows)(g);
    // קצה השביל נמוג באופק
    const last = runs.length && runs[runs.length - 1], end = last && last[last.length - 1];
    painted = walked;
    if (!end || (pose && end.depth < 4)) return;
    const tip = end.y, fade = g.createLinearGradient(0, tip - 4, 0, tip + H * .06);
    fade.addColorStop(0, '#000'); fade.addColorStop(1, 'rgba(0,0,0,0)');
    g.globalCompositeOperation = 'destination-out'; g.fillStyle = fade; g.fillRect(0, 0, W, tip + H * .06);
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

  function buildBits() {
    const r = Math.random; bits = []; sprites = {};
    const room = Math.min(1.5, Math.max(.7, Math.sqrt(W * H / 330000)));
    if (pose) { buildFloating(); return; }
    for (const p of layer.particles) {
      const from = p.from || 0, to = p.to === undefined ? 1 : p.to;
      for (let i = 0; i < p.count * room; i++) {
        const depth = .55 + r() * .75, size = (SIZE[p.kind] || 10) * depth;
        const color = p.colors[i % p.colors.length], v = (14 + r() * 22) * depth;
        bits.push({
          img: sprite(p.kind, color, (SIZE[p.kind] || 10) * 1.3), size, x: r() * W, y: (from + r() * (to - from)) * H, top: from * H, bottom: to * H,
          vx: p.move === 'side' ? v * 1.7 : p.move === 'drift' ? (r() - .5) * 18 : 0,
          vy: p.move === 'fall' ? v : p.move === 'rise' ? -v : p.move === 'drift' ? (r() - .5) * 14 : 0,
          sway: p.move === 'side' ? 5 : 12, phase: r() * TAU, spin: LEVEL[p.kind] ? 0 : (r() - .5) * 1.1, turn: LEVEL[p.kind] ? 0 : r() * TAU,
          twinkle: p.kind === 'spark' || p.kind === 'star'
        });
      }
    }
  }

  /* במצב AR החלקיקים מרחפים בחדר, בקופסה שנעה עם הטלפון, והולכים ביניהם */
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
    const c = pose.position, seen = [];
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

  function drawBits(dt) {
    if (pose) { drawFloating(dt); return; }
    for (const b of bits) {
      // בהליכה החלקיקים נפתחים מהאופק וחולפים על פנינו
      const rush = Math.min(speed, 1) * 1.5 * dt;
      b.x += b.vx * dt + (b.x - W / 2) * rush; b.y += b.vy * dt + (b.y - H * HORIZON) * rush; b.turn += b.spin * dt;
      const m = b.size + 14, span = b.bottom - b.top;
      if (b.x > W + m) b.x = -m; else if (b.x < -m) b.x = W + m;
      if (b.y > b.bottom + m) b.y = b.top - m; else if (b.y < b.top - m) b.y = b.bottom + m;
      // היעלמות הדרגתית בקצה הטווח, כשהוא לא קצה המסך
      let a = .95;
      if (b.top > 0) a = Math.min(a, (b.y - b.top) / (span * .25));
      if (b.bottom < H) a = Math.min(a, (b.bottom - b.y) / (span * .25));
      if (b.twinkle) a *= .6 + .4 * Math.sin(time * 3 + b.phase);
      if (a <= .02) continue;
      const s = b.size * 1.1;
      ctx.save(); ctx.globalAlpha = a;
      ctx.translate(b.x + Math.sin(time * .8 + b.phase) * b.sway, b.y + (b.vx ? Math.sin(time * 1.4 + b.phase) * 5 : 0));
      ctx.rotate(b.turn); ctx.drawImage(b.img, -s, -s, s * 2, s * 2); ctx.restore();
    }
  }

  /* מה שזורם לאורך השביל: תאי דם בכלי הדם, נקודות אור בשאר */
  function drawFlow() {
    const blood = layer.path === 'vessel', n = blood ? 16 : 11;
    for (let i = 0; i < n; i++) {
      const t = (i / n + time * .035) % 1, p = pose ? ground(Math.max(GROUND.start, -pose.position.z - 1) + t * 6) : withNormal(t * FAR);
      if (!p) continue;
      const side = Math.sin(i * 2.4 + time * .5) * (blood ? .45 : .7);
      const s = p.w * (blood ? .3 : .5), img = blood ? sprite('redcell', '#ff5a6c', 16) : sprite('spark', layer.glow, 24);
      ctx.save();
      ctx.globalAlpha = Math.min(1, t * 8, (1 - t) * 6);
      ctx.translate(p.x + p.nx * p.w * side, p.y + p.ny * p.w * side);
      if (blood) ctx.rotate(i + time * .6);
      ctx.drawImage(img, -s, -s, s * 2, s * 2); ctx.restore();
    }
  }

  function placeOnGround() {
    const here = -pose.position.z, lap = GROUND.spacing * stations.length;
    for (const s of stations) {
      while (s.at < here - lap / 2) { s.at += lap; s.met = false; }
      while (s.at > here + lap / 2 + 1 && s.at - lap >= GROUND.first - .001) { s.at -= lap; s.met = false; }
      const p = ground(s.at), top = p && project(p.side, .1, -s.at), style = s.el.style;
      const near = p ? Math.hypot(p.side - pose.position.x, -s.at - pose.position.z) : Math.abs(s.at - here);
      style.visibility = top && top.y > -40 && top.y < H + 40 ? '' : 'hidden';
      if (top) {
        style.transform = `translate(${top.x}px,${top.y}px)`;
        style.setProperty('--size', Math.min(84, Math.max(12, top.scale * .17)) + 'px');
        style.opacity = Math.min(1, Math.max(0, GROUND.ahead - top.depth));
      }
      if (near > GROUND.reach * 1.6) s.met = false;
      else if (near < GROUND.reach && !s.met && pose.steady) { s.met = true; onReach?.(); try { navigator.vibrate?.(60); } catch {} }
    }
  }
  function placeStations() {
    for (const s of stations) {
      while (s.at - walked < -.12) { s.at += SPACING * stations.length; s.met = false; s.bubble.textContent = ''; }
      while (s.at - walked > SPACING * stations.length - .12 && s.at - SPACING * stations.length >= FIRST - .001) s.at -= SPACING * stations.length;
      const z = s.at - walked, p = point(z);
      s.el.style.transform = `translate(${p.x}px,${p.y}px)`;
      s.el.style.setProperty('--size', 14 + 34 * Math.exp(-Math.max(0, z)) + 'px');
      s.el.style.opacity = Math.min(1, Math.max(0, (FAR - z) * 9));
      s.el.style.visibility = z > FAR - .01 ? 'hidden' : '';
      if (z > REACHED) s.met = false;
      else if (!s.met) { s.met = true; say(s); try { navigator.vibrate?.(60); } catch {} }
    }
  }
  function say(s) {
    clearTimeout(say.timer);
    stations.forEach(o => { o.bubble.textContent = ''; });
    s.bubble.textContent = 'בקרוב';
    say.timer = setTimeout(() => { s.bubble.textContent = ''; }, 2600);
  }

  function draw(dt) {
    if (pose) { paintPath(); placeOnGround(); }
    else if (painted !== walked) { paintPath(); placeStations(); }
    ctx.clearRect(0, 0, W, H);
    ctx.globalAlpha = .93 + .07 * Math.sin(time * 1.6);
    ctx.drawImage(pathImage, 0, 0, W, H);
    ctx.globalAlpha = 1;
    drawFlow(); drawBits(dt);
  }
  function tick(now) {
    const dt = Math.min(.05, (now - last) / 1000 || 0);
    last = now; time += dt;
    const gap = target - walked, move = Math.abs(gap) < .0005 ? gap : gap * (1 - Math.exp(-dt * 4.5));
    walked += move; speed = dt ? Math.max(0, move / dt) : 0;
    draw(dt);
    frame = requestAnimationFrame(tick);
  }

  function layout() {
    if (!layer) return;
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h) return;
    cancelAnimationFrame(frame);
    W = w; H = h; dpr = Math.min(devicePixelRatio || 1, pose ? 1.5 : 2);
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    [pathImage, pathPen] = sheet(W, H); painted = -1;
    buildBits();
    if (pose) return;                              // במצב AR מציירים יחד עם כל תמונה מהמצלמה
    if (still.matches) draw(0);
    else { last = performance.now(); frame = requestAnimationFrame(tick); }
  }

  /* התקדמות על השביל. steps יכול להיות גם חלק מצעד, או שלילי כשגוררים אחורה */
  function advance(steps) {
    if (!layer || pose) return;
    target = Math.max(0, target + steps * STEP);
    if (still.matches) { walked = target; draw(0); }
  }
  const drag = pixels => advance(pixels / ((NEAR - HORIZON) * H) / STEP);

  /* נקראת בכל תמונה ממנוע ה-AR. null מחזיר למצב הרגיל */
  function setPose(next) {
    if (!layer) return;
    const entering = !pose !== !next;
    pose = next;
    if (entering) { walked = target = speed = 0; placeAll(); layout(); last = performance.now(); }
    if (!pose || !pathPen) return;
    const now = performance.now(), dt = Math.min(.05, (now - last) / 1000);
    last = now; if (!still.matches) time += dt;
    draw(still.matches ? 0 : dt);
  }
  /* מחזיר את הנקודות לתחילת השביל */
  function placeAll() {
    stations.forEach((s, i) => { s.at = pose ? GROUND.first + i * GROUND.spacing : FIRST + i * SPACING; s.met = false; s.bubble.textContent = ''; s.el.style.visibility = ''; });
  }

  function start(world, reached) {
    stop();
    onReach = reached;
    layer = world.layer;
    holder.style.setProperty('--glow', layer.glow);
    for (let i = 0; i < 4; i++) {                 // שלוש נראות יחד, והרביעית כבר מחכה מעבר לאופק
      const el = document.createElement('button'), bubble = document.createElement('span'), s = { el, bubble, at: FIRST + i * SPACING, met: false };
      el.type = 'button'; el.className = 'station'; el.setAttribute('aria-label', 'תחנה עתידית');
      el.style.setProperty('--wait', -i * .7 + 's');
      bubble.className = 'soon'; bubble.setAttribute('role', 'status');
      el.append(document.createElement('i'), bubble);
      el.onclick = () => { if (bubble.textContent) bubble.textContent = ''; else say(s); };
      stations.push(s); holder.append(el);
    }
    layout();
  }
  function stop() {
    cancelAnimationFrame(frame); clearTimeout(say.timer);
    layer = pose = onReach = null; pathImage = pathPen = null; runs = []; bits = []; sprites = {}; stations = [];
    walked = target = speed = 0; painted = -1;
    holder.textContent = '';
    ctx.clearRect(0, 0, W, H);
  }

  new ResizeObserver(layout).observe(canvas);
  still.addEventListener?.('change', layout);
  return { start, stop, advance, drag, setPose, restart: placeAll };
})();
