/* ויסות חום בבעלי חיים: מהשלג, דרך האזור הממוזג והבריכה, ועד המדבר. בכל אזור רואים את המנגנונים שמתאימים לו */
WORLD3D['heat-animals'] = {
  ahead: 62, behind: 12, reach: 16, rest: 10,
  models: ['hen', 'sheep', 'frog', 'dog', 'cow', 'bear', 'fox', 'hare', 'penguin', 'wolf', 'deer', 'camel', 'ibex', 'spruce', 'snowrock', 'boulder', 'rock', 'reeds', 'cattail', 'lily', 'oak', 'birch', 'bush', 'palm', 'tamarisk', 'thorn', 'creosote', 'straw', 'flower', 'pine', 'trough2'],
  path: [[0, 0, 4], [0, 0, 0], [0, 0, -8], [-2, 0, -18], [-3, 0, -30], [-.5, 0, -42], [2, 0, -54], [2.5, 0, -66], [0, 0, -78], [-3, 0, -90], [-2.5, 0, -102], [.5, 0, -114], [1, 0, -126], [1, 0, -134]],
  forks: [{ from: 46, to: 63, side: 1, out: 8.5 }, { from: 90, to: 107, side: -1, out: 7.5 }],
  zones: [
    { s: 0, fog: '#dfeaf4', near: 14, far: 70, top: '#7fa6c8', low: '#eef5fb', sky: '#eaf4ff', ground: '#a8bccc', hemi: 1.6, sun: 1.5, sunColor: '#eaf2ff', cloud: 1, exposure: .92 },
    { s: 50, fog: '#d6ebf0', near: 26, far: 95, top: '#3f8fdc', low: '#def1fa', sky: '#eaf6ff', ground: '#6a7a3a', hemi: 1.6, sun: 2.5, cloud: .55 },
    { s: 74, fog: '#f3dcb0', near: 24, far: 95, top: '#4f9ad0', low: '#f8e6c0', sky: '#fff0d0', ground: '#b88a50', hemi: 1.6, sun: 3.1, sunColor: '#ffe2a8', cloud: .08 }],
  build(K) {
    const { PI, sin, cos, max, min, abs } = Math, { smooth, col, mat, wet, glow, clear, group, mesh, prop, animal, put, element, add, keep, scatter, ball, small, soft, link, pipe, live, free, float, spot, pond, T, V } = K, L = Trail.length;
    const snow = col('#eef4fa'), blue = col('#c4d8e8'), grass = col('#76ab42'), sand = col('#dcb574'), red = col('#c8935a'), SN = 40, DS = 70;
    const cold = s => smooth(SN + 4, SN - 4, s), dry = s => smooth(DS - 4, DS + 5, s);
    K.ground({ flat: 10, hills: s => 6 * cold(s) + 2.5 + 5 * dry(s), color(s, d, c, x, z) { const n = K.fbm(x * .2, z * .2); c.copy(grass).lerp(snow, cold(s)).lerp(blue, cold(s) * max(0, n - .5) * 1.6).lerp(sand, dry(s)).lerp(red, dry(s) * max(0, n - .5) * 1.5); } });
    K.trail({ style: 'dirt', width: 1.25, tint: [[0, new T.Color(1.55, 2.2, 3.4)], [SN - 4, new T.Color(1.55, 2.2, 3.4)], [SN + 6, '#fff'], [DS, '#fff'], [DS + 8, '#ffe6b8']] });
    K.motes({ n: 420, from: 0, to: SN + 4, color: '#fff', size: .12, wide: 8, high: 7, move: [0, -.75, 0], opacity: .95 });
    K.motes({ n: 90, from: DS, to: L, color: '#ffe2a0', size: .05, wide: 8, high: 3, move: [0, .1, 0], opacity: .5 });

    /* ---------- הקור ---------- */
    element('thermo-cold', 5.5, 1.75, 0, K.thermometer(.18, '#3f9be8', 1.6));
    const fat = animal('hen', { scale: 1.35, plump: [1.55, 1.12, 1.25], pose: { Neck: [-.1, 0, 0], LeftWing: [0, 0, .12], RightWing: [0, 0, -.12] }, rate: .5 }), fluff = group(free(fat)); { const fe = new T.ConeGeometry(.018, .11, 4).translate(0, .05, 0), m = mat('#fff8ee', { roughness: 1 }); for (let i = 0; i < 150; i++) { const y = K.between(-.35, .95), a = K.rnd() * 6.28, q = Math.sqrt(1 - y * y), v = new V(cos(a) * q, y, sin(a) * q), o = mesh(fe, m, v.x * .33, .5 + v.y * .21, v.z * .35 - .03); if (v.z > .55 && y > .2) continue; o.quaternion.setFromUnitVectors(new V(0, 1, 0), v.clone().add(new V(0, 0, -.35)).normalize()); fluff.add(o); } }
    element('hen-fluff', 12.5, -1.7, .02, fluff, { turn: .8 });
    put(prop('straw', 1.1), 12.5, -1.75, 0);

    /* כלב מכורבל: הגב החוצה, הזנב על האף */
    const curl = (() => { const g = group(), grey = mat('#77828e', { roughness: .95 }), dark = mat('#505a66', { roughness: .95 }), white = mat('#f4f5f4', { roughness: .95 }), pink = mat('#e8b8b0'), ink = mat('#1c1c1e');
      g.add(ball(1, grey, -.02, .2, -.08, { s: [.5, .25, .4] }), ball(1, grey, .3, .2, .02, { s: [.27, .235, .3] }), ball(1, grey, -.3, .2, .02, { s: [.29, .25, .33] }), ball(1, dark, 0, .31, -.12, { s: [.42, .17, .27] }), ball(1, white, 0, .12, .2, { s: [.34, .12, .2] }));
      const h = group(ball(1, grey, 0, 0, 0, { s: [.155, .14, .16] }), ball(1, white, 0, -.045, .075, { s: [.13, .09, .11] }), ball(1, white, 0, -.05, .17, { s: [.065, .055, .1] }), ball(1, ink, 0, -.03, .265, { s: [.028, .022, .02] })); for (const q of [-1, 1]) h.add(mesh(new T.ConeGeometry(.058, .15, 12), dark, q * .095, .15, -.03, { r: [-.12, 0, -q * .22], s: [1, 1, .55] }), mesh(new T.ConeGeometry(.032, .09, 10), pink, q * .095, .145, .0, { r: [-.12, 0, -q * .22], s: [1, 1, .5] }), ball(1, white, q * .06, .055, .115, { s: [.032, .018, .02] }), pipe([[q * .095, .022, .128], [q * .068, .008, .148], [q * .04, .016, .152]], .008, ink));
      h.position.set(.34, .2, .25); h.rotation.set(.1, -.55, .1); g.add(h);
      for (let i = 0; i < 16; i++) { const u = i / 15, a = 2.75 - u * 1.75, r = .07 + .065 * sin(u * PI * .9); g.add(ball(r, i > 11 ? white : i % 3 ? grey : dark, cos(a) * .47, .1 + u * .03, sin(a) * .42)); }
      for (const [x, z] of [[.5, .32], [.42, .42]]) g.add(ball(1, white, x, .05, z, { s: [.065, .05, .12] })); live(g, t => { g.scale.y = 1 + sin(t * 1.5) * .018; }); return g; })();
    element('dog-curl', 20, 1.75, .02, curl, { turn: -.25, scale: 1.3 });
    element('vessel-narrow', 28, -1.85, .35, K.skinCut(0, false));
    /* עופות שמצטופפים */
    const pack = group(); for (let i = 0; i < 9; i++) { const o = free(animal('hen', { scale: .95, rate: .6, plump: [1.25, 1, 1.1], tint: i % 2 ? c => c.lerp(col('#a8582a'), .55) : null })); o.position.set((i % 3 - 1) * .33 + (i > 2 && i < 6 ? .1 : 0), 0, (Math.floor(i / 3) - 1) * .36); o.rotation.y = K.between(-.5, .5); pack.add(o); } element('huddle', 36, 2, 0, pack);
    for (let i = 0; i < 15; i++) put(animal('penguin', { scale: 1.2, clip: i % 4 ? 'Idle' : 'Walk', rate: .6 }), 15.5 + K.rnd() * 7, -3.6 - K.rnd() * 3.4, 0, { turn: K.rnd() * 6 });
    put(animal('bear', { tint: c => c.lerp(col('#fbfaf4'), .82) }), 9, 8, 0, { turn: -.8 }); put(animal('hare', { scale: 1.1, tint: c => c.lerp(col('#fff'), .6) }), 24, 4, 0, { turn: .6 }); put(animal('fox', { clip: 'Walk', rate: .5 }), 31, 6.5, 0, { turn: 1.3 }); put(animal('wolf'), 32, -8.5, 0, { turn: 1 });
    keep(9, 8, 4); keep(19, -5.3, 4.5); scatter('spruce', 46, { from: 0, to: SN + 3, near: 5.5, far: 30, size: [.6, 1.3] }); scatter('snowrock', 16, { from: 0, to: SN, near: 5, far: 24, size: [.4, 1.1] });

    /* ---------- האזור הממוזג והבריכה ---------- */
    const water = group(pond(3.3, 4, '#3f9ab8'), mesh(new T.RingGeometry(.96, 1.16, 44), mat('#8a6f48', { roughness: 1 }), 0, .02, 0, { r: [-PI / 2, 0, 0], s: [3.3, 4, 1], cast: false })); put(water, 54.5, 5, .06, { turn: 0 }); keep(54.5, 5, 4.6);
    for (const [s, d, k] of [[53, 4, .6], [55.5, 6, .7], [56, 3.9, .5], [53.4, 6.4, .55]]) put(prop('lily', k), s, d, .06); for (const [s, d] of [[51, 6], [51.4, 4.2], [58.2, 5.6], [57.8, 3.6], [56, 8], [53, 8]]) put(prop('reeds', .8), s, d, 0, { turn: s });
    const rock = group(ball(1, mat('#8f9287', { roughness: .9 }), 0, .1, 0, { s: [.55, .24, .42] })), fr = animal('frog', { scale: 4.2 }); fr.position.y = .32; rock.add(free(fr)); element('frog', 50, 2, 0, rock, { turn: .2 });
    put(animal('deer', { pose: { Neck: [.7, 0, 0], Head: [.3, 0, 0] } }), 47, -7, 0, { turn: 1.2 }); put(animal('deer'), 50, -8.5, 0, { turn: 2 }); for (let i = 0; i < 4; i++) put(animal('sheep', { rate: .7, pose: i % 2 ? { Neck: [.5, 0, 0], Head: [.3, 0, 0] } : null }), 54 + i * 2.1, -5 - i % 2 * 2.2, 0, { turn: i * 1.8 });
    const bowl = group(prop('trough2', .8), mesh(new T.PlaneGeometry(1.05, .32), mat('#58b4dc', { roughness: .06 }), 0, .33, 0, { r: [-PI / 2, 0, 0], cast: false })), drinker = free(animal('dog', { pose: { Neck: [.75, 0, 0], Head: [.5, 0, 0], Jaw: [.2, 0, 0] } })); drinker.position.set(0, 0, -.92); bowl.add(drinker); element('drink', 63.5, -1.9, 0, bowl, { turn: .9 });
    const g1 = K.plant({ blades: 6, h: .24, low: '#4f8430', high: '#9cc850' }); K.plants(g1, 900, { from: SN + 3, to: DS - 2, near: 1, far: 15 }); scatter('oak', 7, { from: SN + 6, to: DS - 2, near: 13, far: 30 }); scatter('birch', 9, { from: SN + 2, to: DS - 4, near: 12, far: 28 }); scatter('bush', 9, { from: SN + 6, to: DS, near: 10, far: 20 }); scatter('flower', 34, { from: SN + 7, to: DS - 4, near: 1, far: 9 });

    /* ---------- החום ---------- */
    element('thermo-hot', 74, 1.75, 0, K.thermometer(.9, '#f0502a', 1.6));
    const pant = free(animal('dog', { scale: 1.1, pose: { Jaw: [.42, 0, 0], Neck: [-.12, 0, 0] }, rate: 1.6 })), pd = group(pant), head = pant.userData.bones && pant.userData.bones.Jaw; if (head) { const tongue = ball(1, wet('#f0788a'), 0, 0, 0, { s: [.028, .009, .085] }); K.scene.updateMatrixWorld(); pd.updateMatrixWorld(true); const q = new V(); head.getWorldPosition(q); tongue.position.copy(pd.worldToLocal(q)).add(new V(0, -.03, .13)); tongue.rotation.x = .55; tongue.userData.moves = true; pd.add(tongue); live(tongue, t => { tongue.scale.z = .085 + sin(t * 9) * .012; }); }
    const breath = K.puff('#fff', 6, .22, .05); breath.position.set(0, .68, .72); pd.add(free(breath)); element('dog-pant', 81, -1.7, 0, pd, { turn: .75, top: 1.25 });
    const sweat = group(free(animal('cow', { rate: 1.3 }))); for (let i = 0; i < 26; i++) { const q = i % 2 ? 1 : -1, x = q * K.between(.33, .4), y = K.between(.85, 1.22), z = K.between(-.75, .6), d = free(small(.024, wet('#8fdcff'), x, y, z)); sweat.add(d); live(d, t => { const u = (t * .3 + i * .37) % 1; d.position.y = y - u * .35; d.scale.setScalar(.03 * sin(min(1, u * 1.1) * PI) + .002); }); } element('cow-sweat', 89, 2.35, 0, sweat, { turn: -.95, top: 1.75 });
    element('vessel-wide', 98, 1.85, .35, K.skinCut(1, true));
    const wings = group(free(animal('hen', { scale: 1.5, rate: 1.4, tint: c => c.lerp(col('#c0682e'), .45), pose: { LeftWing: [0, 0, 1.05], RightWing: [0, 0, -1.05], LeftWingTip: [0, 0, .2], RightWingTip: [0, 0, -.2] } }))); element('hen-wings', 109, -1.75, 0, wings, { turn: .3 });
    const slab = group(ball(1, mat('#c89a62', { roughness: .9 }), 0, .18, 0, { s: [.75, .36, .5] }), ball(1, mat('#b8864e', { roughness: .9 }), .55, .1, .2, { s: [.4, .22, .32] })), lz = K.lizard(1.5); lz.position.set(0, .5, .02); lz.rotation.y = .9; slab.add(free(lz)); for (let i = 0; i < 3; i++) { const a = free(K.arrow('#ff8a2a', .2, .018)); a.position.set(-.35 + i * .35, 1.25, .1); a.rotation.z = PI; slab.add(a); live(a, t => { a.position.y = 1.3 - (t * .4 + i / 3) % 1 * .35; }); }
    element('lizard', 119, 1.8, 0, slab, { turn: -.2, top: 1.5 });
    for (const [s, d, t, c] of [[78, 8, -1, 'Idle'], [82, 10.5, -1.4, 'Walk'], [85.5, 8.5, -.6, 'Idle']]) put(animal('camel', { clip: c, rate: .5 }), s, d, 0, { turn: t }); for (const [s, d] of [[93, 7], [96, 9], [113, -7], [116, -9]]) put(animal('ibex', { rate: .7 }), s, d, 0, { turn: s }); put(animal('fox', { scale: .75, tint: c => c.lerp(col('#e8c890'), .55) }), 121, -5, 0, { turn: 1 }); put(animal('hare', { tint: c => c.lerp(col('#d8b880'), .4) }), 103, 4, 0, { turn: 2 });
    put(pond(2.2, 1.7, '#3fa0b8'), 98.5, -3.9, .07, { turn: 0 }); keep(98.5, -3.9, 2.8); for (const [s, d, k] of [[96.3, -3.4, .8], [100.6, -3.2, .9], [98, -11, 1], [101, -12, 1.1], [95, -11.5, .9]]) put(prop('palm', k), s, d, 0, { turn: s * 2 });
    scatter('tamarisk', 14, { from: DS + 2, to: L, near: 6, far: 26 }); scatter('thorn', 22, { from: DS, to: L, near: 2.6, far: 18, size: [.6, 1.1] }); scatter('creosote', 16, { from: DS, to: L, near: 5, far: 24 }); scatter('boulder', 22, { from: DS, to: L, near: 7, far: 30, size: [.6, 2] }); scatter('rock', 40, { from: DS, to: L, near: 1.6, far: 14, size: [.3, .9] });
    const g2 = K.plant({ blades: 7, h: .3, low: '#a08a48', high: '#dcc47a' }); K.plants(g2, 170, { from: DS, to: L, near: 1.3, far: 14 });
  }
};
