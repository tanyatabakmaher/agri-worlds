/* ויסות חום על ידי החקלאי: בתוך לול קונבנציונלי, החוצה אל הצל, דרך האורווה ורפת החלב, ועד הלול המבוקר */
WORLD3D['heat-farmer'] = {
  ahead: 48, behind: 11, reach: 14, rest: 9,
  models: ['hen', 'horse', 'cow', 'farmer', 'oak', 'oak2', 'bush', 'bale', 'straw', 'trough', 'fence', 'churn', 'sack', 'windpump', 'flower', 'pine', 'barn'],
  path: [[0, 0, 4], [0, 0, 0], [0, 0, -10], [0, 0, -24], [0, 0, -38], [0, 0, -42], [2.5, 0, -50], [4, 0, -58], [4, 0, -63], [4, 0, -70], [4, 0, -84], [4, 0, -88], [3, 0, -94], [3, 0, -98], [3, 0, -108], [3, 0, -122], [3, 0, -126], [1, 0, -134], [0, 0, -141], [0, 0, -146], [0, 0, -158], [0, 0, -176], [0, 0, -184]],
  zones: [
    { s: 0, fog: '#dcebf2', near: 26, far: 95, top: '#3f8fdc', low: '#dff1fb', sky: '#eaf6ff', ground: '#9a8a5a', hemi: 1.8, sun: 2.8, cloud: .4 },
    { s: 46, fog: '#f2e2b8', near: 26, far: 95, top: '#4a98d8', low: '#f6ecd0', sky: '#fff4dc', ground: '#8a8a4a', hemi: 1.8, sun: 3.2, sunColor: '#ffe9b8', cloud: .15 },
    { s: 66, fog: '#e6ddc8', near: 24, far: 90, top: '#4a94d8', low: '#eaf2f2', sky: '#fff6e6', ground: '#a88a5a', hemi: 2, sun: 2.8, cloud: .3 },
    { s: 136, fog: '#dce8ee', near: 24, far: 90, top: '#3f8fdc', low: '#dff1fb', sky: '#eef8ff', ground: '#a89a78', hemi: 2, sun: 2.6, cloud: .4 },
    { s: 150, fog: '#8a8478', near: 10, far: 46, top: '#3f8fdc', low: '#dff1fb', sky: '#fff2d6', ground: '#8a7450', hemi: 1.35, sun: .7, head: 2 },
    { s: 180, fog: '#dce8ee', near: 24, far: 90, top: '#3f8fdc', low: '#dff1fb', sky: '#eef8ff', ground: '#8a9a5a', hemi: 1.8, sun: 2.6, cloud: .4 }],
  build(K) {
    const { PI, sin, cos, max, min } = Math, { smooth, col, mat, wet, glow, clear, group, mesh, prop, animal, put, element, add, keep, scatter, ball, small, box, soft, cyl, link, pipe, live, free, float, spot, hall, T, V } = K, L = Trail.length;
    const grass = col('#7fae48'), dirt = col('#b89a68'), S = z => { let a = 0, b = L; for (let i = 0; i < 40; i++) { const m = (a + b) / 2; if (Trail.raw(m).z > z) a = m; else b = m; } return a; };
    const A = [S(-9), S(-37)], B = [S(-65), S(-83)], C = [S(-99), S(-121)], D = [S(-147), S(-175)], houses = [A, B, C, D];
    K.ground({ flat: 12, hills: () => 4, color(s, d, c) { c.copy(grass); let k = smooth(1.6, .5, d) * .5; for (const [a, b] of houses) k = max(k, smooth(a - 3, a - .5, s) * smooth(b + 3, b + .5, s) * smooth(8, 6, d)); c.lerp(dirt, k); } });
    K.trail({ style: 'concrete', width: 1.3, soft: .1 });
    const birds = (from, to, n, near, far, o = {}) => { for (let i = 0; i < n; i++) { const s = from + (to - from) * (i + K.rnd() * .6) / n; put(animal('hen', { scale: K.between(.75, .95), clip: i % 3 ? 'Idle' : 'Walk', rate: .7, pose: i % 4 === 1 ? { Neck: [.9, 0, 0], Head: [.3, 0, 0] } : null, ...o }), s, (i % 2 ? 1 : -1) * K.between(near, far), .06, { turn: K.rnd() * 6, ground: true }); } };
    /* קש או נסורת על הרצפה */
    const chip = new T.BoxGeometry(.09, .008, .014), litter = (from, to, n, half) => K.scatter(chip, n, { from, to, near: .8, far: half, size: [.6, 1.4], sink: -.07, m: mat('#e6cc8c', { roughness: 1 }), shadow: false });

    /* תרמונטרליות */
    const th = K.thermometer(.52, '#3fae5a', 1.6); th.add(box(.1, .34, .02, glow('#3fae5a', .5), .17, 1.22, .065)); element('neutral', 4.5, 1.7, 0, th);

    /* ---------- לול קונבנציונלי: פתוח בצדדים ---------- */
    hall({ from: A[0], to: A[1], w: 9, h: 2.5, rise: 1.7, over: 1.3, roof: '#e4e8ea', post: '#9a7650', wall: 'open', lowWall: .55, vent: true, floor: '#d2b47a' });
    element('coop-open', A[0] + .2, 0, 3.1, null); litter(A[0], A[1], 900, 4.2);
    for (let s = A[0] + .5; s < A[1]; s += 3.15) for (const q of [-1, 1]) { const net = mesh(new T.PlaneGeometry(3.1, 1.9), new T.MeshStandardMaterial({ map: NET(), transparent: true, side: T.DoubleSide, depthWrite: false }), 0, 0, 0, { cast: false }); put(net, s + 1.5, q * 4.45, 1.5, { turn: PI / 2 }); }
    function NET() { return NET.t || (NET.t = (() => { const t = K.canvas(128, 128, (g, w, h) => { g.strokeStyle = 'rgba(210,215,215,.75)'; g.lineWidth = 2; for (let i = -128; i < 256; i += 16) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i + 128, 128); g.moveTo(i + 128, 0); g.lineTo(i, 128); g.stroke(); } }); t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(4, 2.5); return t; })()); }
    const blow = (s, dx, y, o = {}) => { const g = group(free(K.fan(.55))); put(g, s, dx, y, { turn: 0, ...o }); return g; };
    const big = group(free(K.fan(.62)), link([0, .62, 0], [0, 1.6, 0], .02, mat('#555'))); element('fan', A[0] + 6, -1.75, 2, big, { r: 1 }); blow(A[0] + 14, 1.9, 2.15); blow(A[0] + 22, -1.9, 2.15);
    K.motes({ n: 70, from: A[0] + 5, to: A[1], color: '#fff', size: .05, wide: 3, high: 2.2, base: .4, move: [0, .02, 0], flow: 1.8, opacity: .55 });
    element('drinker', A[0] + 11.5, 1.65, .05, K.waterLine(2.6), { turn: PI / 2 - .3, top: 1 });
    element('feeder', A[0] + 17, -1.6, .05, K.feedPan(), { top: 1, r: .7 }); for (const [s, d] of [[19, -2.9], [14.6, -2.9], [15, 3.2], [20, 3.1]]) put(K.feedPan(), A[0] + s, d, .05);
    /* אפרוחים מתחת למחמם */
    const brood = group(cyl(.95, .3, mat('#e8dcc0', { side: T.DoubleSide }), 0, .15, 0, { open: true, n: 30 }), K.cone(.42, .26, mat('#c8402a', { side: T.DoubleSide, metalness: .2 }), 0, 1.25, 0, { n: 24 }), ball(.11, glow('#ff7a2a', 2), 0, 1.14, 0), link([0, 1.36, 0], [0, 2.4, 0], .012, mat('#444')), K.cone(.9, 1.05, clear('#ff9a4a', .13, { side: T.DoubleSide }), 0, .6, 0, { n: 28 })); for (let i = 0; i < 11; i++) { const a = i * 2.4, r = .2 + .5 * Math.sqrt(i / 11), c = chick(); c.position.set(cos(a) * r, .04, sin(a) * r); c.rotation.y = K.rnd() * 6; brood.add(free(c)); }
    function chick() { const y = mat('#ffd84a', { roughness: 1 }), g = group(ball(1, y, 0, .085, 0, { s: [.065, .065, .08] }), ball(.045, y, 0, .165, .055), K.cone(.013, .035, mat('#f08a2a'), 0, .16, .11, { r: [PI / 2, 0, 0] }), small(.008, mat('#1a1a1a'), .033, .178, .085), small(.008, mat('#1a1a1a'), -.033, .178, .085)), k = K.rnd() * 9; return live(g, t => { g.position.y = .04 + max(0, sin(t * 3 + k)) * .012; }); }
    element('heater', A[0] + 23, 2, .05, brood, { top: 1.55 });
    birds(A[0] + 1, A[1], 16, 2.3, 4);

    /* ---------- צל בחוץ ---------- */
    const sN = A[1] + 7.5, net = group(); for (const x of [-2.4, 2.4]) for (const z of [-1.9, 1.9]) net.add(cyl(.06, 2.6, mat('#7a5a3c'), x, 1.3, z)); { const g = new T.PlaneGeometry(5, 4, 20, 16); g.rotateX(-PI / 2); const p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, -.28 * cos(p.getX(i) / 2.5 * PI / 2) * cos(p.getZ(i) / 2 * PI / 2)); g.computeVertexNormals(); const m = new T.MeshStandardMaterial({ color: '#1d2420', transparent: true, opacity: .8, side: T.DoubleSide, roughness: 1 }); for (const y of [2.62, 2.78]) { const o = mesh(g, m, 0, y, 0); o.castShadow = true; net.add(o); } } const wetNet = K.drops(Array.from({ length: 14 }, () => [K.between(-2, 2), 2.5, K.between(-1.5, 1.5)])); net.add(free(wetNet));
    element('shade-net', sN, -3.3, 0, net, { turn: .1, top: 2.2, r: 1.6 }); for (const [s, d, t] of [[-.6, -2.7, 1], [.9, -4.2, 2.2]]) put(animal('cow', { rate: .6 }), sN + s, d, 0, { turn: t });
    const sT = sN + 9; element('shade-tree', sT, 3.3, 0, prop('oak', .95), { top: 2.6, r: 1.6 }); for (const [s, d, t] of [[-1.2, 2.4, -1], [.8, 4.8, 1.2]]) put(animal('horse', { rate: .7, pose: s < 0 ? { Neck: [.75, 0, 0], Head: [.2, 0, 0] } : null }), sT + s, d, 0, { turn: t }); put(prop('trough', .8), sT - 2.6, 3.6, 0, { turn: .4 }); keep(sN, -3.3, 4); keep(sT, 3.3, 4.5);

    /* ---------- אורווה ---------- */
    hall({ from: B[0], to: B[1], w: 9.4, h: 3, rise: 2, over: 1.5, roof: '#b5523a', under: '#c89a68', post: '#7a5230', wall: 'solid', wallColor: '#e2d2b0', floor: '#cdb083', vent: true });
    const plank = mat('#9a6a3c', { roughness: .85 }), steel = mat('#48535a', { metalness: .5, roughness: .45 }), stall = (s, q, W = 3.6) => { const g = group(box(.09, 1.15, W - .5, plank, 0, .6, 0), box(2.5, 1.5, .08, plank, q * 1.3, .75, W / 2), box(.12, 2.1, .12, plank, 0, 1.05, W / 2), box(.06, .05, W - .5, steel, 0, 2, 0)); for (let i = 0; i < 9; i++) g.add(link([0, 1.17, -W / 2 + .4 + i * .36], [0, 2, -W / 2 + .4 + i * .36], .012, steel)); put(g, s, q * 2.05, .03, { turn: 0 }); };
    const nB = 4, wB = (B[1] - B[0] - 1.6) / nB; for (let i = 0; i < nB; i++) for (const q of [-1, 1]) { const s = B[0] + .8 + wB * (i + .5); stall(s, q, wB); const c = [null, c => c.lerp(col('#3a2a22'), .55), c => c.lerp(col('#e8e0d4'), .6), c => c.lerp(col('#a8602e'), .4)][(i + (q > 0 ? 2 : 0)) % 4]; put(animal('horse', { tint: c, rate: .6 }), s + K.between(-.3, .3), q * 3.05, .06, { turn: q * -1.25 }); put(prop('straw', 1.3), s + .6, q * 3.4, .06, { turn: i }); }
    element('stable', B[0] + .2, 0, 3.5, null); litter(B[0], B[1], 420, 4.4); blow(B[0] + 9, -1.2, 2.75); put(prop('bale', 1), B[0] - 1.6, 3.2, 0); put(prop('bale', 1), B[0] - 1.4, 3.3, .52, { turn: .4 }); put(animal('farmer'), B[0] - 2.5, -3.1, 0, { turn: .5 });
    K.motes({ n: 60, from: B[0], to: B[1], color: '#ffe8b8', size: .035, wide: 4, high: 3, move: [0, .05, 0], opacity: .6 });

    /* ---------- רפת חלב: מאווררים והמטרה ---------- */
    hall({ from: C[0], to: C[1], w: 11, h: 3.3, rise: 1.9, over: 1.5, roof: '#dfe5e8', post: '#7d8a90', wall: 'open', lowWall: .3, floor: '#bdb9af', vent: true });
    for (const q of [-1, 1]) { const P = []; for (let s = C[0] + .6; s < C[1] - .4; s += 1) P.push(spot(s, q * 1.75, 0)); for (const y of [.55, 1.15]) add(pipe(P.map(p => p.clone().setY(y)), .03, steel), C[0], C[1]); for (let s = C[0] + .6; s < C[1]; s += 2) put(cyl(.035, 1.2, steel, 0, .6, 0), s, q * 1.75, 0); for (let i = 0; i < 6; i++) { const s = C[0] + 2 + i * 3.3; put(animal('cow', { rate: .7, tint: i % 3 === 2 ? c => c.lerp(col('#2a2a2c'), c.r < .5 ? .7 : 0) : c => { if (c.r < .55) c.set('#232326'); }, pose: i % 2 ? { Neck: [.35, 0, 0], Head: [.2, 0, 0] } : null }), s, q * 3.15, .05, { turn: -q * K.between(1, 1.6) }); } }
    const mist = (s, dx) => { const g = group(free(K.fan(.6)), link([0, .6, 0], [0, 1.1, 0], .02, steel)), n = 90, a = new Float32Array(n * 3), b = new T.BufferGeometry(); b.setAttribute('position', new T.BufferAttribute(a, 3)); const p = new T.Points(b, new T.PointsMaterial({ color: '#e6f7ff', size: .07, transparent: true, opacity: .85, depthWrite: false })); p.frustumCulled = false; g.add(ringPipe(), free(p)); live(p, t => { for (let i = 0; i < n; i++) { const u = (t * .55 + i * .618) % 1, k = i * 2.4; a[i * 3] = cos(k) * (.5 + u * .5); a[i * 3 + 1] = sin(k) * (.5 + u * .2) - u * u * 1.5; a[i * 3 + 2] = .1 + u * 2.4; } b.attributes.position.needsUpdate = true; }); void s; void dx; return g; }, ringPipe = () => K.ring(.7, .02, mat('#3f8fd0'), 0, 0, .12);
    element('dairy', C[0] + 5.5, -2.1, 2.35, mist(), { r: 1.1, turn: .35 }); put(mist(), C[0] + 13, 2.1, 2.35, { turn: -.35 }); for (const d of [-.3, .1, .5]) put(prop('churn', 1), C[1] - 1, 2.6 + d * 1.1, .05); 
    const wetFloor = mesh(new T.PlaneGeometry(9, C[1] - C[0] - 2), mat('#9fb4bc', { roughness: .08, transparent: true, opacity: .25, depthWrite: false }), 0, 0, 0, { r: [-PI / 2, 0, 0], cast: false }); { const f = spot((C[0] + C[1]) / 2); wetFloor.position.copy(f).setY(.04 + f.y); add(wetFloor, C[0], C[1]); }

    /* ---------- המטרה עקיפה על גג ---------- */
    const sR = (C[1] + D[0]) / 2 - 1, hut = group(box(3.4, .6, 2.6, mat('#e6e0d2'), 0, .3, 0)); for (const x of [-1.6, 1.6]) for (const z of [-1.2, 1.2]) hut.add(box(.1, 1.9, .1, mat('#9a7650'), x, .95, z)); for (const q of [-1, 1]) hut.add(box(2.1, .07, 3.1, mat('#dfe6ea', { metalness: .2, roughness: .3 }), q * .95, 2.28, 0, { r: [0, 0, -q * .42] })); hut.add(link([0, 2.75, -1.5], [0, 2.75, 1.5], .03, mat('#3f8fd0'))); for (const z of [-1, 0, 1]) { const o = free(K.sprinkler(50, 1.25)); o.position.set(0, 2.6, z); hut.add(o); } const dr = []; for (let i = 0; i < 20; i++) dr.push([(i % 2 ? 1 : -1) * 1.95, 1.9, -1.4 + i * .15]); hut.add(free(K.drops(dr)));
    for (let i = 0; i < 3; i++) { const h = free(animal('hen', { scale: .8 })); h.position.set(-.9 + i * .9, .6, .7); hut.add(h); } element('roof-spray', sR, 3.5, 0, hut, { turn: -.35, top: 3.3, r: 1.5 }); keep(sR, 3.5, 4);

    /* ---------- לול מבוקר: סגור, מזרון לח בכניסה ומאווררים ביציאה ---------- */
    hall({ from: D[0], to: D[1], w: 10, h: 2.7, rise: 1.2, over: .5, roof: '#eef2f4', under: '#f4f4ee', post: '#aab4b8', wall: 'solid', wallColor: '#eef0ea', floor: '#d2b47a' });
    element('coop-closed', D[0] - .2, 0, 3.05, null); litter(D[0], D[1], 900, 4.6);
    const comb = K.canvas(128, 128, (g, w, h) => { g.fillStyle = '#9a6a38'; g.fillRect(0, 0, w, h); for (let y = -16; y < h; y += 16) for (let x = 0; x < w; x += 16) { g.strokeStyle = (x / 16 + y / 16) % 2 ? '#5f3f20' : '#d8a868'; g.lineWidth = 4; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 8, y + 16); g.lineTo(x + 16, y); g.stroke(); } }); comb.wrapS = comb.wrapT = T.RepeatWrapping; comb.repeat.set(2.5, 2);
    const pad = () => { const g = group(mesh(new T.BoxGeometry(2.3, 1.7, .22), new T.MeshStandardMaterial({ map: comb, roughness: .35 }), 0, 1.25, 0), box(2.5, .12, .32, mat('#dfe7ea'), 0, 2.16, 0), box(2.5, .16, .36, mat('#3f8fd0'), 0, .34, 0)); g.add(free(K.drops(Array.from({ length: 22 }, (_, i) => [-1.05 + i * .1, 2, .13 + (i % 2) * .02])))); return g; };
    element('pad', D[0] + 5, -2.9, .05, pad(), { turn: .55, r: 1.2 }); put(pad(), D[0] + 3.5, 3.6, .05, { turn: -.9 }); K.motes({ n: 110, from: D[0], to: D[1], color: '#bfe6ff', size: .06, wide: 3.6, high: 2.4, base: .3, flow: 2.6, move: [0, .02, 0], opacity: .6 });
    for (let s = D[0] + 3; s < D[1] - 2; s += 5) for (const x of [-2.4, 2.4]) put(K.lamp(), s, x, 2.3); element('light', D[0] + 14, 1.5, 2, K.lamp(), { top: .5, r: .8 });
    for (const q of [-1, 1]) { for (let i = 0; i < 2; i++) put(group(free(K.fan(.75, 13)), box(1.8, 1.8, .06, mat('#c8d0d4'), 0, 0, -.14)), D[1] - .5, q * (2.55 + i * 1.75), 1.5, { turn: 0 }); const P = []; for (let s = D[0] + 7; s < D[1] - 2; s += 3) { put(K.feedPan(), s, q * 2.2, .05); put(K.waterLine(2.8), s + 1.5, q * 3.3, .05, { turn: PI / 2 }); } void P; } birds(D[0] + 6, D[1] - 2, 20, 1.6, 4.4);

    /* צמחייה ברקע */
    const g1 = K.plant({ blades: 6, h: .22, low: '#4f8430', high: '#a4c858' }); for (const [a, b] of [[0, A[0] - 1], [A[1] + 1, B[0] - 1], [B[1] + 1, C[0] - 1], [C[1] + 1, D[0] - 1], [D[1] + 1, L]]) { K.plants(g1, Math.round((b - a) * 20), { from: a, to: b, near: 1.1, far: 13 }); scatter('flower', Math.round((b - a) * .7), { from: a, to: b, near: 1.2, far: 8 }); }
    K.plants(g1, 900, { from: 0, to: L, near: 7.5, far: 15 }); scatter('oak', 14, { from: 0, to: L, near: 14, far: 34 }); scatter('oak2', 12, { from: 0, to: L, near: 14, far: 34 }); scatter('pine', 10, { from: 0, to: L, near: 20, far: 38, size: [.6, 1] }); scatter('bush', 20, { from: 0, to: L, near: 8.5, far: 20 }); put(prop('windpump'), S(-57), -15, 0); put(prop('barn'), S(-132), -18, 0, { turn: 1 });
    for (let s = A[1] + 2; s < B[0] - 2; s += 2) put(prop('fence'), s, 7.5, 0, { turn: PI / 2 });
  }
};
