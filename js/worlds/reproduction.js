/* מערכת הרבייה: מההורמונים והשחלה, דרך החצוצרה וקרן הרחם של הכלבה, עד ההמלטה ומעבדת ההפריה. השביל הוא סליל דנ״א */
WORLD3D.reproduction = {
  inside: true, ahead: 34, behind: 9, reach: 9.5, rest: 11, models: ['dog', 'microscope', 'tubes', 'incubator'],
  mirror: { at: 21, ask: 'מכאן אפשר להיכנס לחצוצרה הימנית או לחצוצרה השמאלית.' },
  path: [[0, 0, 4], [0, 0, 0], [0, 0, -8], [0, 0, -14], [0, 0, -17], [0, 0, -19], [2.4, .1, -22.6], [5.4, .3, -26], [7.6, .3, -31], [7, 0, -37], [4.6, -.3, -42], [3.6, -.5, -48], [5, -.7, -54], [6.6, -1, -60], [6.4, -1.3, -67], [4.6, -1.6, -74], [2.6, -1.8, -81], [1.4, -1.9, -87], [1, -2, -92], [1, -2, -98], [1, -2, -104], [1, -2, -112], [1, -2, -118]],
  zones: [
    { s: 0, fog: '#a8546a', near: 6, far: 30, hemi: 1, sky: '#ffe6ea', ground: '#a85a68', sun: .6, head: 12 },
    { s: 23, fog: '#8a3350', near: 4, far: 24, hemi: .85, sky: '#ffd9e2', ground: '#9a4058', sun: .35, head: 13 },
    { s: 62, fog: '#7a2233', near: 5, far: 27, hemi: .9, sky: '#ffd2c8', ground: '#9a3a44', sun: .4, head: 15 },
    { s: 96, fog: '#8a3a40', near: 4, far: 26, hemi: .9, sky: '#ffe0d4', ground: '#9a4a48', sun: .4, head: 12 },
    { s: 104, fog: '#f3e8d8', near: 14, far: 60, hemi: 1.7, sky: '#fffaf0', ground: '#b09a80', sun: 1.5, head: 3 }],
  build(K) {
    const { PI, sin, cos, max, min, abs } = Math, { along, smooth, tube, flesh, offFloor, wall, wet, clear, mat, ball, small, group, mesh, col, element, put, add, live, free, float, fbm, prop, animal, T, V } = K, L = Trail.length, F = Trail.mirror.at;
    const horn = 62, neck = 94, out = 101;
    const base = s => along([[-2, 3.5], [3, 5], [F - 6, 4.6], [F - 1, 2.6], [F + 4, 2.5], [F + 10, 1.75], [horn - 5, 1.75], [horn + 2, 3], [neck - 7, 3.1], [neck, 1.55], [out - 1, 1.6], [out, 1.9]], s);
    const r = (s, th) => { const q = offFloor(th, .42), a = smooth(F + 1, F + 6, s) * smooth(horn, horn - 5, s), b = smooth(horn - 1, horn + 4, s) * smooth(neck, neck - 5, s); return base(s) * (1 + q * (a * (.11 * abs(sin(th * 5 + sin(s * .5))) - .1) + b * (.13 * sin(th * 4 + s * .25) * sin(s * .9 + th) + .05 * sin(s * 2.4)) + .05 * (fbm(th * 2, s * .5) - .5))); };
    const keys = [[0, '#e8a0a4'], [F - 4, '#e8a0a4'], [F + 2, '#ea8a9e'], [horn - 3, '#e88298'], [horn + 3, '#d85c66'], [neck - 4, '#d4585e'], [neck, '#e8948c'], [out, '#f0b4a4']].map(([s, c]) => [s, col(c)]), dark = col('#8a2038'), pale = col('#ffd8d6');
    const color = (s, th, q, c) => { K.alongColor(keys, s, c); const n = fbm(th * 3 + 1, s); c.lerp(dark, max(0, n - .52) * .9); c.lerp(pale, max(0, .4 - n) * .8 + .35 * smooth(.1, -.06, q / base(s) - 1) * smooth(F, F + 5, s)); };
    const inner = []; for (let s = F; s < F + 10; s += .25) { const p = Trail.raw(s); p.x *= -1; p.y += base(s) - .02; inner.push([p, base(s)]); }
    const split = p => { let d = 9; for (const [c, R] of inner) d = min(d, p.distanceTo(c) - R * .93); return d; }, skin = o => flesh({ rim: '#ff9ab4', rimK: .4, ...o });
    tube({ from: 0, to: F, r, color, material: skin(), around: 72 });
    tube({ from: F, to: horn, r, color, material: skin({ wave: .09, freq: .7, speed: 1.8 }), ds: .18, around: 72, split: (p, s) => s < F + 10 ? split(p) : 1 });
    tube({ from: F, to: F + 10, r, color, material: skin(), parent: K.other, split });
    tube({ from: horn, to: out, r, color, material: skin({ rim: '#ff8a80', wave: .05, freq: .4, speed: 1.2 }), ds: .2, around: 84 });
    K.dna(0, F); K.dna(F, L); K.dna(F, F + 9, K.other);
    K.trail({ style: 'flow', width: .95, tint: [[0, '#ffe0f0'], [60, '#ffd0d8'], [out, '#fff']], flow: .2, glow: .35, opacity: .4, lift: -.06 });

    /* ריסים בחצוצרה, שמניעים את הביצית אל הרחם */
    const cil = new T.ConeGeometry(.014, .2, 4).translate(0, .09, 0), cm = new T.MeshStandardMaterial({ color: '#f0a8b8', roughness: .6 }), list = [];
    cm.onBeforeCompile = sh => { sh.uniforms.uTime = K.uniforms.time; sh.vertexShader = 'uniform float uTime;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nfloat q=uTime*4.+instanceMatrix[3].z*2.+instanceMatrix[3].x;transformed.x+=sin(q)*.3*position.y;transformed.z+=cos(q)*.3*position.y;'); };
    for (let i = 0; i < 2600; i++) { const s = K.between(F + 6, horn - 2), th = K.rnd() * 6.283; if (offFloor(th, .4) < .7) continue; list.push({ ...wall(r, s, th), scale: K.between(.7, 1.3) }); } K.many(cil, list, { m: cm, shadow: false, part: 7 });
    /* שולי המשפך של החצוצרה, כמו אצבעות סביב הפתח */
    for (const par of [null, K.other]) for (let i = 0; i < 15; i++) { const th = -.55 + i / 14 * (PI + 1.1), w = wall(r, F + 2.6, th), f = Trail.frame(F + 2.6), a = w.p.clone(), b = a.clone().addScaledVector(f.t, -.9).addScaledVector(w.up, .35), c = b.clone().addScaledVector(f.t, -.45).addScaledVector(w.up, .5 + .15 * sin(i * 4)); if (c.x < .25 || a.x < .2) continue; add(K.pipe([a, b, c], .11, wet('#f0a0b0')), F + 2, F + 3, par); }

    element('hormones', 6, -1.7, 1.55, float(K.brain(.72), .03));
    K.motes({ n: 70, from: 4, to: 18, color: '#ffc04a', size: .12, wide: 2.6, high: 3.2, base: .3, move: [0, -.12, 0], flow: .7, opacity: .9, add: true });
    element('testis', 11, 1.75, 1.05, K.testis(.5));
    element('ovary', 16, -1.85, 1.3, float(K.ovary(.62), .03));
    element('ovum', F + 8.5, 1.1, 1.35, float(K.spin(K.ovum(.42), .15)));
    /* תאי הזרע שוחים מכיוון הרחם אל הביצית, ולכן הם באים מולנו */
    for (let i = 0; i < 26; i++) { const o = K.sperm(K.between(.5, .75)), s0 = F + 15, span = 34, dx = (i % 2 ? 1 : -1) * K.between(.65, 1.15), dy = K.between(.6, 2.4), v = K.between(.7, 1.3), k = i / 26; add(o, s0, s0 + span); live(o, t => { const s = s0 + span - (k * span + t * v) % span, f = Trail.frame(s); o.position.copy(f.p).addScaledVector(f.r, dx + sin(t * 1.1 + i) * .12); o.position.y += dy + sin(t * 1.4 + i * 2) * .1; o.rotation.y = Math.atan2(f.t.x, f.t.z) + sin(t * 2 + i) * .15; }); }
    element('sperm', F + 15.5, -1.05, 1.4, float(group(K.sperm(1.1)), .06), { turn: PI * .7 });
    const egg = group(K.ovum(.4)), dir = new V(); for (let i = 0; i < 15; i++) { const o = K.sperm(.5), y = 1 - (i + .5) / 15 * 2, a = i * 2.4, q = Math.sqrt(1 - y * y); dir.set(cos(a) * q, y, sin(a) * q); o.position.copy(dir).multiplyScalar(i === 4 ? .44 : .56); o.quaternion.setFromUnitVectors(new V(0, 0, 1), dir); egg.add(o); }
    element('fertilize', F + 23.5, 1.15, 1.4, float(egg));
    const div = group([K.embryo(.2, 2), K.embryo(.2, 8), K.embryo(.2, 30), K.blastocyst(.22)].map((o, i) => { o.position.set((i % 2 - .5) * .5, (i < 2 ? .25 : -.25), 0); return free(o); }));
    element('division', F + 32, -1.1, 1.45, div);

    /* קרן הרחם: העוברים נקלטים ברירית, ולכל אחד שליה */
    element('uterus', horn + 3.5, 0, 3.7, null);
    const bed = (k = 1) => { const w = wet('#c8434e', { roughness: .45 }), g = group(K.lump(.62, .08, 3, w, { s: [1.1, .5, .8], y: -.3 })); for (let i = 0; i < 11; i++) { const a = i / 11 * 6.28; g.add(K.lump(.2, .1, 3, w, { d: 3, x: cos(a) * .42, y: -.06, z: sin(a) * .36 })); } const b = K.blastocyst(.34); b.position.y = .1; g.add(free(b)); for (let i = 0; i < 6; i++) { const a = i * 1.05; g.add(K.pipe([[cos(a) * .2, -.1, sin(a) * .2], [cos(a + .3) * .45, -.34, sin(a + .3) * .36], [cos(a) * .7, -.4, sin(a) * .5]], .03, wet(i % 2 ? '#e0202e' : '#5a4ac0'))); } g.scale.setScalar(k); return g; };
    element('implant', horn + 10, 1.5, 1.1, bed());
    for (const [s, th] of [[6, 2.5], [8, .9], [13, 2.2], [14, .35]]) { const w = wall(r, horn + s, th, .15), o = bed(.7); o.position.copy(w.p).addScaledVector(w.up, .15); o.quaternion.setFromUnitVectors(new V(0, 1, 0), w.up); add(o, horn + s); }
    element('fetus', horn + 20, -1.75, 1.35, float(K.fetus(.78, 1), .03), { turn: .3 });
    for (const [s, q, y, k] of [[17, 1, 1.6, .7], [24, 1, 1.3, .8], [26.5, -1, 1.7, .72]]) put(float(K.fetus(k, 1), .03), horn + s, q * 2.05, y, { turn: q > 0 ? -.3 : .3 });
    K.motes({ n: 80, from: horn, to: neck, color: '#ffe0d0', size: .07, wide: 2.2, high: 3.5, move: [0, .08, 0], opacity: .7 });

    /* החוצה: פינת ההמלטה, ולידה מעבדת ההפריה החוץ גופית */
    const f = Trail.frame(out), room = new T.Group(), Z = -9.5, cream = mat('#f5ead6', { roughness: .95, side: T.DoubleSide, emissive: '#f5ead6', emissiveIntensity: .28 }), wood = mat('#c99a68', { roughness: .8 }); room.position.copy(f.p); room.rotation.y = Math.atan2(-f.t.x, -f.t.z);
    room.add(K.box(13, .1, 21, wood, 0, -.06, Z), K.box(13, .1, 21, cream, 0, 5, Z), K.box(.1, 5, 21, cream, -6.5, 2.5, Z), K.box(.1, 5, 21, cream, 6.5, 2.5, Z), K.box(13, 5, .1, cream, 0, 2.5, -20));
    for (let i = -6; i < 7; i++) room.add(K.box(.02, .012, 21, mat('#a87c4e'), i, 0, Z)); for (const x of [-3.3, 3.3]) { const w = mesh(new T.PlaneGeometry(3, 2.2), new T.MeshBasicMaterial({ map: K.view(), toneMapped: false }), x, 2.7, -19.9); room.add(w, K.box(3.2, .1, .1, mat('#fff'), x, 1.56, -19.85), K.box(3.2, .1, .1, mat('#fff'), x, 3.84, -19.85), K.box(.08, 2.2, .1, mat('#fff'), x, 2.7, -19.85)); }
    const sh = new T.Shape(); sh.moveTo(-6.5, 0); sh.lineTo(6.5, 0); sh.lineTo(6.5, 5); sh.lineTo(-6.5, 5); sh.closePath(); const hole = new T.Path(); hole.absarc(0, 1.87, 1.86, 0, 6.283); sh.holes.push(hole); room.add(mesh(new T.ShapeGeometry(sh, 40), mat('#e89a8c', { side: T.DoubleSide }), 0, 0, .05)); add(room, out, L);
    const nest = group(K.soft(2.3, .16, 1.5, .07, mat('#6fa8c8', { roughness: 1 }), 0, .08, 0), K.soft(2.4, .34, .14, .06, mat('#a87848'), 0, .17, -.78), K.soft(.14, .34, 1.6, .06, mat('#a87848'), -1.18, .17, 0), K.soft(.14, .34, 1.6, .06, mat('#a87848'), 1.18, .17, 0)), mom = K.lying(1.05); mom.position.set(.1, .16, -.28); nest.add(free(mom));
    for (let i = 0; i < 4; i++) { const p = K.pup(.3, i); p.position.set(-.5 + i * .3, .16, .28 + (i % 2) * .08); p.rotation.y = PI + (i - 1.5) * .12; nest.add(free(p)); }
    element('puppy', out + 6, -2.1, 0, nest, { turn: .55, top: 1.1, scale: 1.25 });
    const white = mat('#fbfbf8', { roughness: .4 }), lab = group(K.soft(2.2, .08, .9, .03, white, 0, .92, 0), K.box(2, .88, .75, mat('#a9c8d4'), 0, .45, 0)), bits = [[prop('microscope', 1.1), -.6, .96, 0], [prop('tubes', 1.3), .05, .96, .15], [prop('incubator', .55), .7, .96, -.05]]; for (const [o, x, y, z] of bits) { o.position.set(x, y, z); lab.add(o); }
    const dish = group(K.cyl(.24, .04, clear('#dff2ff', .6), 0, 0, 0), K.ovum(.09, false)); dish.children[1].position.y = .1; dish.position.set(.05, 1, -.25); const pip = group(K.link([.5, .32, 0], [.1, .11, 0], .012, clear('#e8f6ff', .9)), K.link([.9, .54, 0], [.5, .32, 0], .03, mat('#3f8fb8'))); dish.add(pip); lab.add(dish);
    element('ivf', out + 12.5, 2.1, 0, lab, { turn: -.8 });
  }
};
