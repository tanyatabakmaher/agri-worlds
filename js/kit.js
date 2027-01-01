/* ארגז הכלים לבניית עולם: משטחים, צינורות, קרקע, שמיים, בעלי חיים ופיזור של צמחייה. את החלקים עצמם (תאים, מולקולות, מכשירים) ראו ב-parts.js */
function Kit({ scene, loaded, uniforms, world, plan }) {
  const T = THREE, V = T.Vector3, { sin, cos, PI, max, min, abs, hypot, random } = Math;
  const ranged = [], ticks = [], mixers = [], elements = new Map();
  const both = new T.Group(), branch = new T.Group(), other = new T.Group(); other.scale.x = -1; scene.add(both, branch, other);
  let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647, between = (a, b) => a + (b - a) * rnd();
  const col = c => new T.Color(c);

  /* רעש חלק, לקרקע ולדפנות */
  const hash = (x, y) => { const n = sin(x * 127.1 + y * 311.7) * 43758.5453; return n - Math.floor(n); };
  function noise(x, y) { const i = Math.floor(x), j = Math.floor(y), f = x - i, g = y - j, u = f * f * (3 - 2 * f), v = g * g * (3 - 2 * g), a = hash(i, j), b = hash(i + 1, j), c = hash(i, j + 1), d = hash(i + 1, j + 1); return (a + (b - a) * u) * (1 - v) + (c + (d - c) * u) * v; }
  const fbm = (x, y) => noise(x, y) * .55 + noise(x * 2.1 + 9, y * 2.1) * .3 + noise(x * 4.3, y * 4.3 + 5) * .15;
  const smooth = (a, b, x) => { const t = min(1, max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
  /* ערך שמשתנה לאורך המסע. keys: [[s, ערך], ...] */
  const along = (keys, s) => { if (s <= keys[0][0]) return keys[0][1]; for (let i = 1; i < keys.length; i++) if (s < keys[i][0]) { const [a, x] = keys[i - 1], [b, y] = keys[i]; return x + (y - x) * smooth(a, b, s); } return keys[keys.length - 1][1]; };
  const alongColor = (keys, s, out = new T.Color()) => { if (s <= keys[0][0]) return out.copy(keys[0][1]); for (let i = 1; i < keys.length; i++) if (s < keys[i][0]) return out.copy(keys[i - 1][1]).lerp(keys[i][1], smooth(keys[i - 1][0], keys[i][0], s)); return out.copy(keys[keys.length - 1][1]); };
  const shades = keys => keys.map(([s, c]) => [s, col(c)]);

  /* ---------- חומרים ---------- */
  const cache = new Map();
  const mat = (color, o = {}) => { const key = color + JSON.stringify(o); if (!cache.has(key)) cache.set(key, new T.MeshStandardMaterial({ color, roughness: .6, ...o })); return cache.get(key); };
  const wet = (color, o = {}) => mat(color, { roughness: .28, envMapIntensity: 1.3, ...o });
  const clear = (color, opacity = .35, o = {}) => mat(color, { roughness: .15, transparent: true, opacity, depthWrite: false, envMapIntensity: 1.6, ...o });
  const glow = (color, k = 1) => mat(color, { emissive: color, emissiveIntensity: k });
  function canvas(w, h, draw) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return t; }
  let bumpy = null;
  /* מפת שקעים ובליטות עדינה שחוזרת על עצמה */
  function bumps() {
    if (bumpy) return bumpy;
    const n = 128, h = new Float32Array(n * n), data = new Uint8Array(n * n * 4), spots = Array.from({ length: 190 }, () => [rnd() * n, rnd() * n, 3 + rnd() * 9, rnd() - .35]);
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) for (const [a, b, r, k] of spots) { let dx = abs(x - a), dy = abs(y - b); dx = min(dx, n - dx); dy = min(dy, n - dy); const d = (dx * dx + dy * dy) / (r * r); if (d < 1) h[y * n + x] += k * (1 - d) ** 2; }
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const g = (a, b) => h[((b + n) % n) * n + (a + n) % n], dx = (g(x - 1, y) - g(x + 1, y)) * 2.2, dy = (g(x, y - 1) - g(x, y + 1)) * 2.2, l = hypot(dx, dy, 1), i = (y * n + x) * 4; data[i] = (dx / l * .5 + .5) * 255; data[i + 1] = (dy / l * .5 + .5) * 255; data[i + 2] = (1 / l * .5 + .5) * 255; data[i + 3] = 255; }
    bumpy = new T.DataTexture(data, n, n); bumpy.wrapS = bumpy.wrapT = T.RepeatWrapping; bumpy.minFilter = T.LinearMipmapLinearFilter; bumpy.magFilter = T.LinearFilter; bumpy.generateMipmaps = true; bumpy.needsUpdate = true;
    return bumpy;
  }
  /* רקמה חיה: לחה, עם זוהר עדין בשוליים, ויכולה לפעום בגלים (wave) כמו תנועת שרירים */
  function flesh({ wave = 0, freq = 1.6, speed = 2, rough = .36, rim = '#ff7a6a', rimK = .35, bump = .8, opacity = 1, tile = true } = {}) {
    const m = new T.MeshStandardMaterial({ vertexColors: true, roughness: rough, envMapIntensity: 1.1, transparent: opacity < 1, opacity, side: T.DoubleSide });
    if (tile) { m.normalMap = bumps(); m.normalScale.set(bump, bump); }
    m.onBeforeCompile = sh => {
      sh.uniforms.uTime = uniforms.time; sh.uniforms.uRim = { value: col(rim) };
      sh.vertexShader = 'attribute float along;attribute float cut;varying float vCut;uniform float uTime;\n' + sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>\nvCut=cut;transformed+=objectNormal*${wave.toFixed(3)}*pow(.5+.5*sin(along*${freq.toFixed(2)}-uTime*${speed.toFixed(2)}),3.);`);
      sh.fragmentShader = 'varying float vCut;uniform vec3 uRim;\n' + sh.fragmentShader.replace('#include <clipping_planes_fragment>', '#include <clipping_planes_fragment>\nif(vCut<0.)discard;').replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>\ntotalEmissiveRadiance+=uRim*pow(1.-abs(dot(normalize(vViewPosition),normal)),2.5)*${rimK.toFixed(2)};`);
    };
    return m;
  }

  /* ---------- הוספה לעולם ---------- */
  const late = s => plan.mirror && s > plan.mirror.at;
  function add(obj, from, to = from, parent = null) {
    (parent || (late((from + to) / 2) ? branch : both)).add(obj);
    obj.userData.from = from; obj.userData.to = to; ranged.push(obj);
    return obj;
  }
  /* מקום ליד המסלול: dx ימינה, dy למעלה, במטרים. הפנים של האובייקט אל ההולכים, ועוד turn */
  const spot = (s, dx = 0, dy = 0) => { const f = Trail.frame(s); return f.p.clone().addScaledVector(f.r, dx).add(new V(0, dy, 0)); };
  function put(obj, s, dx = 0, dy = 0, { turn = null, scale = 1, face = 2.5, ground = true, parent } = {}) {
    const p = spot(s, dx, dy); if (ground && api.height) p.y = api.height(p.x, p.z) + dy;
    obj.position.copy(p); if (scale !== 1) obj.scale.multiplyScalar(scale);
    if (turn === null) { const e = spot(max(0, s - face)); obj.rotation.y = Math.atan2(e.x - p.x, e.z - p.z); } else { const t = Trail.frame(s).t; obj.rotation.y = Math.atan2(-t.x, -t.z) + turn; }
    return add(obj, s, s, parent);
  }
  /* אלמנט לימודי: נרשם עם השם שלו, ולחיצה עליו פותחת הסבר. top מקום התווית מעליו, r כמה רחוק ממנו עוד נחשב לחיצה */
  function element(kind, s, dx, dy, obj, o = {}) {
    if (!obj) { const p = spot(s, dx, dy); if (api.height) p.y = api.height(p.x, p.z) + dy; obj = new T.Object3D(); obj.position.copy(p); add(obj, s); elements.set(kind, { s, obj, top: new V(), mid: null, r: .5 }); return obj; }
    put(obj, s, dx, dy, o); obj.updateWorldMatrix(true, true); if (api.height) keep(s, dx, 1.5);
    obj.updateMatrixWorld(true); obj.traverse(m => { if (m.isSkinnedMesh) { m.skeleton.update(); m.computeBoundingBox(); m.computeBoundingSphere(); } });
    const b = new T.Box3().setFromObject(obj, !!o.exact), c = b.getCenter(new V()), sz = b.getSize(new V()), inv = obj.matrixWorld.clone().invert(), topAt = new V(c.x, b.max.y + .12, c.z);
    if (o.top !== undefined) topAt.y = obj.position.y + o.top;
    elements.set(kind, { s, obj, top: topAt.applyMatrix4(inv), mid: c.applyMatrix4(inv), r: o.r || min(1.6, max(.45, max(sz.x, sz.y, sz.z) * .55)) });
    return obj;
  }
  const group = (...list) => { const g = new T.Group(); for (const o of list.flat()) if (o) g.add(o); return g; };
  const mesh = (geo, m, x = 0, y = 0, z = 0, o = {}) => { const a = new T.Mesh(geo, m); a.position.set(x, y, z); if (o.r) a.rotation.set(...o.r); if (o.s) typeof o.s === 'number' ? a.scale.setScalar(o.s) : a.scale.set(...o.s); a.castShadow = o.cast !== false && !m.transparent; a.receiveShadow = true; return a; };
  const tick = fn => ticks.push(fn);
  /* אנימציה שרצה רק כשהאובייקט על המסך */
  const live = (obj, fn) => { obj.userData.moves = true; ticks.push((t, dt, s) => { let o = obj; while (o) { if (!o.visible) return; o = o.parent; } fn(t, dt, s, obj); }); return obj; };
  /* חלקים שזזים בתוך גוף שלם, כדי שלא יאוחדו איתו */
  const free = (...list) => { for (const o of list.flat()) o.userData.moves = true; return list[0]; };
  /* מאחד את כל החלקים הקבועים של כל גוף לרשת אחת, כדי שהטלפון יצייר פחות פריטים */
  const packed = new Map();
  function pack(root) {
    const sets = new Map(), moving = [], gone = [], inv = new T.Matrix4(), M = new T.Matrix4(), c = new T.Color(); root.updateMatrixWorld(true); inv.copy(root.matrixWorld).invert();
    (function walk(o) {
      for (const k of o.children) {
        if (k.userData.moves) { moving.push(k); continue; }
        if (k.isInstancedMesh || k.isSkinnedMesh || k.isPoints || k.isBone) continue;
        if (k.isMesh && !k.userData.keep && k.material.isMeshStandardMaterial) { const m = k.material, plain = !m.transparent && !m.map && !m.normalMap && !m.metalness && m.emissive.getHex() === 0 && !m.vertexColors && !Object.hasOwn(m, 'onBeforeCompile'), key = (plain ? 'p' + Math.round(m.roughness * 10) + m.side + (m.envMapIntensity > 1 ? 'w' : '') : m.uuid) + k.castShadow; if (!sets.has(key)) sets.set(key, { m, plain, cast: k.castShadow, list: [] }); sets.get(key).list.push(k); gone.push(k); }
        walk(k);
      }
    })(root);
    for (const { m, plain, cast, list } of sets.values()) {
      if (list.length < 2) { gone.splice(gone.indexOf(list[0]), 1); continue; }
      const geos = list.map(k => { let g = k.geometry.index ? k.geometry.toNonIndexed() : k.geometry.clone(); const keep = ['position', 'normal', 'uv', ...(m.vertexColors ? ['color'] : [])]; for (const a of Object.keys(g.attributes)) if (!keep.includes(a)) g.deleteAttribute(a); for (const a of Object.keys(g.attributes)) if (!(g.attributes[a].array instanceof Float32Array)) { const q = g.attributes[a], f = new Float32Array(q.count * q.itemSize); for (let i = 0; i < q.count; i++) for (let j = 0; j < q.itemSize; j++) f[i * q.itemSize + j] = q.getComponent(i, j); g.setAttribute(a, new T.BufferAttribute(f, q.itemSize)); }
        const n = g.attributes.position.count; if (!g.attributes.uv || !m.map && !m.normalMap) g.setAttribute('uv', new T.BufferAttribute(new Float32Array(n * 2), 2)); if (plain) { c.copy(k.material.color); const a = new Float32Array(n * 3); for (let i = 0; i < n; i++) a.set([c.r, c.g, c.b], i * 3); g.setAttribute('color', new T.BufferAttribute(a, 3)); }
        M.multiplyMatrices(inv, k.matrixWorld); g.applyMatrix4(M); if (M.determinant() < 0) { const p = g.attributes; for (const a in p) for (let i = 0; i < n; i += 3) for (let j = 0; j < p[a].itemSize; j++) { const s = p[a].itemSize, x = p[a].array, t = x[(i + 1) * s + j]; x[(i + 1) * s + j] = x[(i + 2) * s + j]; x[(i + 2) * s + j] = t; } } return g; });
      const g = T.mergeGeometries(geos); if (!g) { for (const k of list) gone.splice(gone.indexOf(k), 1); continue; }
      let mm = m; if (plain) { const q = [Math.round(m.roughness * 10), m.side, m.envMapIntensity > 1].join(); if (!packed.has(q)) packed.set(q, new T.MeshStandardMaterial({ vertexColors: true, roughness: m.roughness, side: m.side, envMapIntensity: m.envMapIntensity })); mm = packed.get(q); }
      const o = new T.Mesh(g, mm); o.castShadow = cast; o.receiveShadow = true; o.renderOrder = list[0].renderOrder; root.add(o);
    }
    for (const k of gone) { for (const ch of [...k.children]) k.parent.attach(ch); k.removeFromParent(); }
    moving.forEach(pack);
  }
  const packAll = () => { for (const o of ranged) if (!o.isMesh || o.children.length) pack(o); };
  const float = (obj, a = .06, w = 1.1) => { const k = rnd() * 9; let y = null; return live(obj, t => { if (y === null) y = obj.position.y; obj.position.y = y + sin(t * w + k) * a; }); };
  const spin = (obj, w = .4, axis = 'y') => live(obj, (t, dt) => { obj.rotation[axis] += w * dt; });

  /* ---------- דגמים ובעלי חיים ---------- */
  function prop(name, scale = 1) { const g = loaded[name]; if (!g) return new T.Group(); const o = g.scene.clone(true); const w = new T.Group(); w.add(o); o.scale.multiplyScalar(scale); return w; }
  /* clip: Idle, Walk, Run. pose: סיבוב של עצמות, למשל { Head: [.5, 0, 0] }. tint: שינוי צבע */
  function animal(name, { scale = 1, clip = 'Idle', rate = 1, pose = null, tint = null, sizes = null, plump = null } = {}) {
    const g = loaded[name], w = new T.Group(); if (!g) return w;
    const o = T.cloneSkinned(g.scene); o.scale.multiplyScalar(scale); w.add(o);
    const bones = {}; o.traverse(b => { if (b.isBone) bones[b.name] = b; if (b.isMesh && tint) { b.geometry = recolor(b.geometry, tint); b.userData = { ...b.userData, model: false }; } });
    const rest = {}; for (const b in bones) rest[b] = bones[b].scale.clone();
    let mixer = null; const a = g.animations.find(c => c.name === clip);
    if (a) { mixer = new T.AnimationMixer(o); const act = mixer.clipAction(a); act.timeScale = rate; act.play(); act.time = rnd() * a.duration; mixer.update(0); }
    const q = new T.Quaternion(), e = new T.Euler(), saved = {};
    const apply = () => { if (pose) for (const b in pose) if (bones[b]) { const p = pose[b]; (saved[b] = saved[b] || new T.Quaternion()).copy(bones[b].quaternion); bones[b].quaternion.multiply(q.setFromEuler(e.set(p[0], p[1], p[2]))); } if (sizes) for (const b in sizes) if (bones[b]) bones[b].scale.copy(rest[b]).multiplyScalar(sizes[b]); };
    const undo = () => { for (const b in saved) bones[b].quaternion.copy(saved[b]); };
    if (pose && !mixer) apply();
    if (mixer) { apply(); mixers.push({ w, mixer, apply, undo }); }
    if (plump) o.scale.multiply(new V(...plump));
    w.userData.bones = bones;
    return w;
  }
  /* צביעה מחדש של דגם: tint מקבל צבע ומחזיר צבע */
  function recolor(geo, tint) { const g = geo.clone(), c = g.attributes.color, out = new Float32Array(c.count * 3), k = new T.Color(); for (let i = 0; i < c.count; i++) { k.setRGB(c.getX(i), c.getY(i), c.getZ(i)); tint(k); out[i * 3] = k.r; out[i * 3 + 1] = k.g; out[i * 3 + 2] = k.b; } g.setAttribute('color', new T.BufferAttribute(out, 3)); return g; }
  /* הרבה עותקים של אותו דגם או גוף. places: [{ p, turn, scale }]. מחולק לקטעים, כדי לצייר רק מה שקרוב */
  function many(what, places, { shadow = true, m = null, part = 14 } = {}) {
    const sets = []; 
    if (what.isBufferGeometry) sets.push([what, m, new T.Matrix4()]);
    else if (loaded[what]) { loaded[what].scene.updateMatrixWorld(true); loaded[what].scene.traverse(o => { if (o.isMesh) sets.push([o.geometry, o.material, o.matrixWorld.clone()]); }); }
    const bins = new Map(); for (const q of places) { const b = Math.floor((q.s || 0) / part); if (!bins.has(b)) bins.set(b, []); bins.get(b).push(q); }
    const M = new T.Matrix4(), Q = new T.Quaternion(), up = new V(0, 1, 0), S = new V(), N = new V();
    for (const list of bins.values()) for (const [geo, mt, base] of sets) {
      const im = new T.InstancedMesh(geo, mt, list.length); im.userData.model = !what.isBufferGeometry; let a = 1e9, z = -1e9;
      list.forEach((q, i) => { Q.setFromAxisAngle(up, q.turn ?? 0); if (q.up) Q.premultiply(new T.Quaternion().setFromUnitVectors(up, N.copy(q.up))); S.setScalar(q.scale || 1); if (q.tall) S.y *= q.tall; M.compose(q.p, Q, S).multiply(base); im.setMatrixAt(i, M); if (q.color) im.setColorAt(i, q.color); a = min(a, q.s || 0); z = max(z, q.s || 0); });
      im.castShadow = shadow; im.receiveShadow = true; im.computeBoundingSphere(); add(im, a, z);
    }
  }
  /* פיזור אקראי לצדי המסלול, בלי לגעת בו ובלי לכסות אלמנטים */
  const blocked = [];
  const keep = (s, dx, r) => blocked.push({ p: spot(s, dx), r });
  function scatter(what, n, { from = 0, to = Trail.length, near = 3, far = 14, size = [.8, 1.2], sink = 0, side = 0, ...rest } = {}) {
    const list = [];
    for (let i = 0, guard = 0; i < n && guard < n * 12; guard++) {
      const s = between(from, to), sd = side || (rnd() < .5 ? -1 : 1), dx = sd * (near + (far - near) * rnd() ** 1.4), p = spot(s, dx);
      if (blocked.some(b => hypot(b.p.x - p.x, b.p.z - p.z) < b.r)) continue;
      if (Trail.forks.some(f => abs(dx - Trail.bulge(f, s)) < 1.1 && s > f.from && s < f.to)) continue;
      if (api.height) p.y = api.height(p.x, p.z); p.y -= sink;
      list.push({ p, s, turn: rnd() * 6.3, scale: between(...size) }); i++;
    }
    many(what, list, rest); return list;
  }

  /* ---------- צינור חי: ושט, קנה נשימה, כלי דם ---------- */
  /* r(s, th): רדיוס. th הוא הזווית, 90- מעלות למטה. color(s, th, r): צבע. from/to לאורך המסלול */
  function tube({ from, to, r, color, material, ds = .22, around = 56, parent, split = null, lift = null, tileU = 5, tileV = .45 }) {
    const n = max(2, Math.round((to - from) / ds)), pos = [], colr = [], alongA = [], cutA = [], uv = [], idx = [], c = new T.Color(), p = new V();
    for (let i = 0; i <= n; i++) {
      const s = from + (to - from) * i / n, f = Trail.frame(s), cy = lift ? lift(s) : r(s, -PI / 2) - .02;
      for (let j = 0; j <= around; j++) {
        const th = -PI / 2 + j / around * 2 * PI, q = r(s, j === around ? -PI / 2 : th);
        p.copy(f.p).addScaledVector(f.r, cos(th) * q).addScaledVector(f.u, cy + sin(th) * q);
        pos.push(p.x, p.y, p.z); color(s, th, q, c); colr.push(c.r, c.g, c.b); alongA.push(s); uv.push(j / around * tileU, s * tileV);
        cutA.push(split ? split(p, s) : 1);
        if (i < n && j < around) { const a = i * (around + 1) + j, b = a + around + 1; idx.push(a, a + 1, b, b, a + 1, b + 1); }
      }
    }
    const g = new T.BufferGeometry(); g.setIndex(idx);
    g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new T.Float32BufferAttribute(colr, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setAttribute('along', new T.Float32BufferAttribute(alongA, 1)); g.setAttribute('cut', new T.Float32BufferAttribute(cutA, 1));
    g.computeVertexNormals();
    const N = g.attributes.normal; for (let i = 0; i <= n; i++) { const a = i * (around + 1), b = a + around, v = new V(N.getX(a) + N.getX(b), N.getY(a) + N.getY(b), N.getZ(a) + N.getZ(b)).normalize(); N.setXYZ(a, v.x, v.y, v.z); N.setXYZ(b, v.x, v.y, v.z); }
    const m = new T.Mesh(g, material); m.receiveShadow = false; m.frustumCulled = false; add(m, from, to, parent); return m;
  }
  /* מקום על הדופן של צינור, ולאן פונה פנימה */
  function wall(r, s, th, deep = 0) { const f = Trail.frame(s), q = r(s, th) - deep, cy = r(s, -PI / 2) - .02, inward = new V().addScaledVector(f.r, -cos(th)).addScaledVector(f.u, -sin(th)); return { p: f.p.clone().addScaledVector(f.r, cos(th) * q).addScaledVector(f.u, cy + sin(th) * q), up: inward, s }; }
  /* כמה הנקודה רחוקה מהשביל שברצפה, כדי שהקפלים לא יבלטו מתחת לרגליים: 0 על השביל, 1 בצדדים */
  const offFloor = (th, wide = .35) => smooth(wide * .6, wide * 1.9, abs(Math.atan2(cos(th), -sin(th))));

  /* ---------- השביל שהולכים עליו ---------- */
  const TRAILS = {
    dirt(g, w, h) { g.fillStyle = '#9a6f45'; g.fillRect(0, 0, w, h); for (let i = 0; i < 900; i++) { g.fillStyle = ['#7c5734', '#b08656', '#8b6340', '#c49a68'][i % 4]; g.globalAlpha = .5; g.beginPath(); g.ellipse(rnd() * w, rnd() * h, 1 + rnd() * 4, 1 + rnd() * 2.5, rnd() * 3, 0, 7); g.fill(); } g.globalAlpha = .28; g.fillStyle = '#4f361f'; g.fillRect(w * .24, 0, w * .13, h); g.fillRect(w * .63, 0, w * .13, h); g.globalAlpha = 1; },
    paws(g, w, h) { TRAILS.dirt(g, w, h); g.fillStyle = '#5d4126'; g.globalAlpha = .75; for (const [x, y] of [[.36, .18], [.62, .42], [.36, .68], [.62, .92]]) { g.beginPath(); g.ellipse(x * w, y * h, 11, 9, 0, 0, 7); g.fill(); for (const [a, b] of [[-12, -11], [-4.5, -17], [4.5, -17], [12, -11]]) { g.beginPath(); g.ellipse(x * w + a, y * h + b, 4, 5.5, 0, 0, 7); g.fill(); } } g.globalAlpha = 1; },
    soil(g, w, h) { g.fillStyle = '#fff'; g.fillRect(0, 0, w, h); for (let i = 0; i < 700; i++) { g.fillStyle = i % 2 ? '#d9d9d9' : '#c2c2c2'; g.globalAlpha = .5; g.beginPath(); g.ellipse(rnd() * w, rnd() * h, 1 + rnd() * 4, 1 + rnd() * 3, rnd() * 3, 0, 7); g.fill(); } g.globalAlpha = 1; },
    flow(g, w, h) { g.fillStyle = '#fff'; g.fillRect(0, 0, w, h); for (let i = 0; i < 60; i++) { g.strokeStyle = i % 2 ? '#ffffff' : '#b9b9b9'; g.globalAlpha = .5; g.lineWidth = 1 + rnd() * 3; const x = rnd() * w, y = rnd() * h; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (rnd() - .5) * 8, y + 20 + rnd() * 40); g.stroke(); } g.globalAlpha = 1; },
    fold(g, w, h) { g.fillStyle = '#fff'; g.fillRect(0, 0, w, h); for (let y = 0; y < h; y += 32) { const k = g.createLinearGradient(0, y, 0, y + 32); k.addColorStop(0, '#bdbdbd'); k.addColorStop(.5, '#fff'); k.addColorStop(1, '#bdbdbd'); g.fillStyle = k; g.fillRect(0, y, w, 32); } },
    concrete(g, w, h) { g.fillStyle = '#b9b6ae'; g.fillRect(0, 0, w, h); for (let i = 0; i < 1200; i++) { g.fillStyle = i % 2 ? '#a5a29a' : '#cac7bf'; g.globalAlpha = .4; g.fillRect(rnd() * w, rnd() * h, 1 + rnd() * 3, 1 + rnd() * 3); } g.globalAlpha = .5; g.fillStyle = '#8a877f'; g.fillRect(0, 0, w, 3); g.globalAlpha = 1; }
  };
  function trail({ style = 'dirt', width = .95, tint = null, lift = .035, flow = 0, opacity = 1, from = 0, to = Trail.length, glow: gl = 0, soft = .2 } = {}) {
    const W = 128, H = 256, map = canvas(W, H, g => { TRAILS[style](g, W, H); g.globalCompositeOperation = 'destination-in'; const k = g.createLinearGradient(0, 0, W, 0); k.addColorStop(0, 'rgba(0,0,0,0)'); k.addColorStop(soft, '#000'); k.addColorStop(1 - soft, '#000'); k.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = k; g.fillRect(0, 0, W, H); });
    map.wrapT = T.RepeatWrapping;
    const m = new T.MeshStandardMaterial({ map, transparent: true, opacity, roughness: .8, vertexColors: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, side: T.DoubleSide });
    if (gl) { m.emissiveMap = map; m.emissive = new T.Color(gl === true ? '#ffffff' : '#ffffff'); m.emissiveIntensity = typeof gl === 'number' ? gl : .3; }
    const keys = tint && shades(tint), c = new T.Color('#fff');
    const strip = (a, b, f) => {
      const n = Math.ceil((b - a) / .3), pos = [], uv = [], cl = [], idx = [];
      for (let i = 0; i <= n; i++) { const s = a + (b - a) * i / n, q = Trail.frame(s), off = f ? Trail.bulge(f, s) : 0; if (keys) alongColor(keys, s, c);
        for (const k of [-1, 1]) { const p = q.p.clone().addScaledVector(q.r, off + k * width / 2); if (api.height) p.y = api.height(p.x, p.z); p.y += lift + (f ? .004 : 0); pos.push(p.x, p.y, p.z); uv.push((k + 1) / 2, s / (width * 2)); cl.push(c.r, c.g, c.b); }
        if (i < n) idx.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 2, i * 2 + 1, i * 2 + 3); }
      const g = new T.BufferGeometry(); g.setIndex(idx); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setAttribute('color', new T.Float32BufferAttribute(cl, 3)); g.computeVertexNormals();
      const o = new T.Mesh(g, m); o.receiveShadow = true; o.renderOrder = 1; o.frustumCulled = false; return o;
    };
    const cutAt = plan.mirror && plan.mirror.at > from && plan.mirror.at < to ? plan.mirror.at : null;
    if (cutAt) { add(strip(from, cutAt), from, cutAt); add(strip(cutAt, to), cutAt, to); add(strip(cutAt, min(to, cutAt + 9)), cutAt, cutAt + 9, other); }
    else add(strip(from, to), from, to);
    for (const f of Trail.forks) add(strip(f.from, f.to, f), f.from, f.to);
    if (flow) tick(t => { map.offset.y = -t * flow % 1; });
  }

  /* ---------- בחוץ: שמיים, קרקע, עשב ---------- */
  function sky() {
    const m = new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, fog: false, uniforms: { top: { value: col('#4a90d9') }, low: { value: col('#dcefff') }, cloud: { value: .5 }, night: { value: 0 }, uTime: uniforms.time },
      vertexShader: 'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader: `varying vec3 d;uniform vec3 top,low;uniform float cloud,night,uTime;
        float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
        void main(){vec3 v=normalize(d);float y=max(v.y,0.);vec3 c=mix(low,top,pow(y,.55));
        float s=max(dot(v,normalize(vec3(14.,26.,10.))),0.);c+=vec3(1.,.9,.7)*(pow(s,600.)*3.+pow(s,8.)*.12)*(1.-night);
        vec2 q=v.xz/(y+.18)*1.5+uTime*.008;float k=n(q)*.55+n(q*2.3)*.3+n(q*5.1)*.15;c=mix(c,mix(vec3(1.),vec3(.3,.34,.42),night),smoothstep(.52,.8,k)*cloud*smoothstep(.02,.22,v.y));
        if(night>0.){vec2 g=v.xz/(y+.3)*60.;float st=step(.985,h(floor(g)));c+=st*night*.8*smoothstep(.05,.3,v.y);}
        gl_FragColor=vec4(c,1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
        }` });
    const o = new T.Mesh(new T.SphereGeometry(180, 24, 16), m); o.renderOrder = -1; o.frustumCulled = false; scene.add(o); return o;
  }
  /* קרקע לאורך כל המסלול. color(s, d, out): צבע לפי המקום במסע והמרחק מהשביל. hills: גובה הגבעות */
  function ground({ color, hills = () => 5, flat = 7, wide = 62, rough = .95 }) {
    const zs = [], L = Trail.length, rows = []; for (let s = -14; s <= L + 46; s += 1.3) rows.push(s);
    const ref = s => { const p = Trail.raw(min(L, max(0, s))), q = Trail.raw(min(L, max(0, s))).clone(); if (s < 0) { const t = Trail.frame(.2).t; q.addScaledVector(t, s); } if (s > L) { const t = Trail.frame(L - .2).t; q.addScaledVector(t, s - L); } q.y = p.y; return q; };
    const table = rows.map(s => ({ s, p: ref(s) }));
    /* המסלולים הפתוחים מתקדמים תמיד לכיוון z שלילי, ולכן אפשר למצוא לפי z את המקום במסע */
    const find = z => { let a = 0, b = table.length - 1; while (b - a > 1) { const m = (a + b) >> 1; if (table[m].p.z > z) a = m; else b = m; } const A = table[a], B = table[b], k = min(1, max(0, (A.p.z - z) / (A.p.z - B.p.z || 1))); return { s: A.s + (B.s - A.s) * k, x: A.p.x + (B.p.x - A.p.x) * k, y: A.p.y + (B.p.y - A.p.y) * k }; };
    const height = (x, z) => { const f = find(z), d = abs(x - f.x), e = smooth(flat, flat + 22, d); return f.y + (fbm(x * .5 + 40, z * .5) - .5) * .12 * smooth(1, 3, d) + e * (fbm(x * .05 + 7, z * .05 + 3) * 1.5 - .25) * hills(f.s) + smooth(34, wide, d) * hills(f.s) * .8; };
    api.height = height; api.find = find;
    const xs = []; for (let i = -26; i <= 26; i++) xs.push(Math.sign(i) * (abs(i) / 26) ** 1.7 * wide);
    const pos = [], cl = [], idx = [], c = new T.Color(), w = xs.length;
    rows.forEach((s, i) => { const p = table[i].p; xs.forEach((dx, j) => { const x = p.x + dx, z = p.z; pos.push(x, height(x, z), z); color(s, abs(dx), c, x, z); const k = .88 + fbm(x * .7, z * .7) * .26; cl.push(c.r * k, c.g * k, c.b * k); if (i < rows.length - 1 && j < w - 1) { const a = i * w + j; idx.push(a, a + 1, a + w, a + w, a + 1, a + w + 1); } }); });
    const g = new T.BufferGeometry(); g.setIndex(idx); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new T.Float32BufferAttribute(cl, 3)); g.computeVertexNormals();
    const m = new T.Mesh(g, new T.MeshStandardMaterial({ vertexColors: true, roughness: rough, envMapIntensity: .2 })); m.receiveShadow = true; m.frustumCulled = false; scene.add(m); void zs; return m;
  }
  /* צמח קטן שמתנועע ברוח. blades: [זווית, נטייה, גובה, רוחב], ear: שיבולת */
  function plant({ blades = 7, h = .34, w = .035, lean = .5, low = '#3f7a2a', high = '#9ccb4e', ear = null, sway = .05 } = {}) {
    const pos = [], cl = [], a = col(low), b = col(high);
    const tri = (...v) => { for (const [x, y, z, c] of v) { pos.push(x, y, z); cl.push(c.r, c.g, c.b); } };
    for (let i = 0; i < blades; i++) { const t = i / blades * 6.28 + rnd(), H = h * (.65 + rnd() * .5), L = lean * H * (.4 + rnd()), x = cos(t), z = sin(t), px = -z * w, pz = x * w, bx = x * .03, bz = z * .03, mid = a.clone().lerp(b, .5);
      tri([bx - px, 0, bz - pz, a], [bx + px, 0, bz + pz, a], [bx + x * L * .35 + px * .8, H * .55, bz + z * L * .35 + pz * .8, mid]); tri([bx + x * L * .35 + px * .8, H * .55, bz + z * L * .35 + pz * .8, mid], [bx + x * L * .35 - px * .8, H * .55, bz + z * L * .35 - pz * .8, mid], [bx - px, 0, bz - pz, a]);
      tri([bx + x * L * .35 - px * .8, H * .55, bz + z * L * .35 - pz * .8, mid], [bx + x * L * .35 + px * .8, H * .55, bz + z * L * .35 + pz * .8, mid], [bx + x * L, H, bz + z * L, b]);
      if (ear) { const c = col(ear), d = c.clone().multiplyScalar(.7), cx = bx + x * L, cz = bz + z * L, r = .02, e = .12; for (let k = 0; k < 4; k++) { const u = k * PI / 2, v = (k + 1) * PI / 2; tri([cx + cos(u) * r, H + e * .4, cz + sin(u) * r, k % 2 ? c : d], [cx + cos(v) * r, H + e * .4, cz + sin(v) * r, c], [cx, H + e, cz, c]); tri([cx + cos(v) * r, H + e * .4, cz + sin(v) * r, d], [cx + cos(u) * r, H + e * .4, cz + sin(u) * r, c], [cx, H - .02, cz, d]); } } }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new T.Float32BufferAttribute(cl, 3)); const n = new Float32Array(pos.length); for (let i = 1; i < n.length; i += 3) n[i] = 1; g.setAttribute('normal', new T.BufferAttribute(n, 3));
    const m = new T.MeshStandardMaterial({ vertexColors: true, side: T.DoubleSide, roughness: .9, envMapIntensity: .2 });
    m.onBeforeCompile = sh => { sh.uniforms.uTime = uniforms.time; sh.vertexShader = 'uniform float uTime;\n' + sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>\n#ifdef USE_INSTANCING\nfloat wv=uTime*1.7+instanceMatrix[3].x*.6+instanceMatrix[3].z*.5;transformed.x+=sin(wv)*${sway}*position.y/${h.toFixed(2)};transformed.z+=cos(wv*.8)*${(sway * .6).toFixed(3)}*position.y/${h.toFixed(2)};\n#endif`).replace('#include <defaultnormal_vertex>', '#include <defaultnormal_vertex>'); sh.fragmentShader = sh.fragmentShader.replace('#include <normal_fragment_begin>', 'vec3 normal=normalize(vNormal);vec3 nonPerturbedNormal=normal;'); };
    return { geo: g, m };
  }
  const plants = (p, n, o) => scatter(p.geo, n, { m: p.m, shadow: false, ...o });

  /* ---------- חלקיקים: שלג, אבק, רסס, חמצן ---------- */
  let dotMap = null;
  /* from/to לאורך המסע. box: רוחב וגובה. move: [x, y, z] מהירות, flow: התקדמות עם המסלול */
  function motes({ n = 120, from = 0, to = Trail.length, color = '#fff', size = .05, wide = 5, high = 4, base = 0, move = [0, .1, 0], opacity = .8, add: additive = false, flow = 0, shape = null }) {
    if (!dotMap) dotMap = canvas(32, 32, g => { const k = g.createRadialGradient(16, 16, 0, 16, 16, 16); k.addColorStop(0, '#fff'); k.addColorStop(.5, 'rgba(255,255,255,.8)'); k.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = k; g.fillRect(0, 0, 32, 32); });
    const a = new Float32Array(n * 3), seeds = Array.from({ length: n }, () => [rnd() * (to - from), (rnd() - .5) * 2, rnd(), rnd() * 9]), g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(a, 3));
    const o = new T.Points(g, new T.PointsMaterial({ color, size, map: shape || dotMap, transparent: true, opacity, depthWrite: false, blending: additive ? T.AdditiveBlending : T.NormalBlending, sizeAttenuation: true })); o.frustumCulled = false; add(o, from, to);
    const span = to - from, wrap = (v, m) => ((v % m) + m) % m;
    live(o, t => { o.material.opacity = opacity * (1 - api.calm.k); seeds.forEach(([u, x, y, k], i) => { const s = from + wrap(u + t * flow, span), f = Trail.raw(s), q = Trail.raw(s + .2).sub(f), l = hypot(q.x, q.z) || 1, d = x * wide + sin(t * .6 + k) * .25 + (move[0] * t) % .01; a[i * 3] = f.x - q.z / l * d; a[i * 3 + 1] = f.y + base + wrap(y * high + move[1] * t * (.7 + y * .5), high); a[i * 3 + 2] = f.z + q.x / l * d; }); g.attributes.position.needsUpdate = true; });
    return o;
  }
  /* גוף שנע לאורך המסלול שוב ושוב, למשל תאי דם */
  function drift(obj, { from, to, dx = 0, dy = 1, speed = .6, wob = .25, tumble = .5, phase = rnd() }) {
    add(obj, from, to); const span = to - from, k = phase * 9, size = obj.scale.clone();
    return live(obj, (t, dt) => { const s = from + (((phase * span + t * speed) % span) + span) % span, f = Trail.frame(s); obj.position.copy(f.p).addScaledVector(f.r, dx + sin(t * .7 + k) * wob); obj.position.y += dy + sin(t * .9 + k * 2) * wob * .6; obj.rotation.x += tumble * dt; obj.rotation.z += tumble * .6 * dt; const c = api.calm; if (c.k || c.was) obj.scale.copy(size).multiplyScalar(s > c.from && s < c.to ? 1.001 - c.k : 1); });
  }

  const api = {
    T, V, scene, world, both, branch, other, elements, ranged, uniforms, rnd, between, noise, fbm, smooth, along, shades, alongColor, col, mat, wet, clear, glow, canvas, flesh, bumps, add, spot, put, element, group, mesh, tick: null, each: tick, live, free, pack, packAll, float, spin,
    prop, animal, recolor, many, keep, scatter, tube, wall, offFloor, trail, sky, ground, plant, plants, motes, drift, loaded, height: null,
    ahead: plan.ahead || 60, behind: plan.behind || 12, reach: plan.reach || 11,
    calm: { k: 0, was: 0, from: 0, to: 0 },        // ליד תחנת לימוד מפנים את מה שצף בדרך
    flip(side) { branch.scale.x = side; other.scale.x = -side; }
  };
  api.tick = (t, dt, s, cam) => { for (const m of mixers) { let o = m.w, on = true; while (o) { if (!o.visible) { on = false; break; } o = o.parent; } if (on && abs((m.w.userData.from ?? s) - s) < 30) { m.undo(); m.mixer.update(dt); m.apply(); } } for (const f of ticks) f(t, dt, s, cam); };
  return Object.assign(api, Parts(api));
}
