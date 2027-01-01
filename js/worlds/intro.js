/* מבוא לחקלאות: מהשדה הישן ומהתחזית של מלתוס, דרך השיפורים של המהפכה הירוקה, ועד ההשפעה על הסביבה */
WORLD3D.intro = {
  ahead: 62, behind: 12, reach: 16, rest: 10,
  models: ['farmer', 'cow', 'hen', 'goat', 'oak', 'oak2', 'bush', 'wheat', 'wheat1', 'corn', 'tomato', 'sack', 'bread', 'bale', 'barn', 'farmhouse', 'windpump', 'fence', 'tractor', 'truck', 'greenhouse', 'cheese', 'churn', 'eggs', 'straw', 'boulder', 'tuft', 'flower', 'deadtree', 'apple'],
  path: [[0, 0, 4], [0, 0, 0], [0, 0, -8], [2, 0, -18], [3.5, 0, -30], [1, 0, -42], [-2, 0, -54], [-2.5, 0, -66], [.5, 0, -78], [3, 0, -90], [2, 0, -102], [-1, 0, -113], [-1, 0, -124]],
  forks: [{ from: 29, to: 46, side: 1, out: 6.5 }, { from: 67, to: 84, side: -1, out: 6.5 }],
  zones: [
    { s: 0, fog: '#e6d3a8', near: 22, far: 92, top: '#b99a5e', low: '#f3e4bd', sky: '#fff0cc', ground: '#8a6a3a', hemi: 1.5, sun: 2.3, sunColor: '#ffdf9e', cloud: .7 },
    { s: 15, fog: '#dcebf2', near: 28, far: 105, top: '#3f8fdc', low: '#dff1fb', sky: '#eaf6ff', ground: '#6a7a3a', hemi: 1.7, sun: 2.8, cloud: .5 },
    { s: 84, fog: '#e2ecec', near: 28, far: 100, top: '#4a92d4', low: '#e6f1f2', sky: '#eef6fa', ground: '#74783f', hemi: 1.7, sun: 2.7, cloud: .55 },
    { s: 112, fog: '#eec9a0', near: 20, far: 82, top: '#a8793f', low: '#f7d8ae', sky: '#ffe2b8', ground: '#8a6a3a', hemi: 1.6, sun: 2.6, sunColor: '#ffc27a', cloud: .8 }],
  build(K) {
    const { PI, sin, cos, abs, max, min } = Math, { smooth, col, mat, wet, glow, clear, group, mesh, prop, animal, put, element, add, keep, scatter, ball, small, box, soft, cyl, link, pipe, live, free, float, spot, T, V } = K, L = Trail.length;
    const dry = col('#b8954f'), grass = col('#6fa83c'), lush = col('#5a9a34'), earth = col('#8a5f38'), tan = col('#a88a4a'), c2 = col('#fff');
    const beds = [[11, 24, 1], [11, 24, -1], [28, 50, -1]];
    K.ground({ flat: 9, hills: s => 4 + 3 * smooth(60, 110, s), color(s, d, c, x) {
      c.copy(dry).lerp(grass, smooth(9, 20, s)).lerp(lush, smooth(28, 44, s) * .7).lerp(tan, smooth(96, 116, s) * .75);
      for (const [a, b] of beds) { const k = smooth(a - 1, a + 1, s) * smooth(b + 1, b - 1, s) * smooth(1.6, 2.4, d) * smooth(11, 9, d); c.lerp(earth, k * .75); }
      c2.copy(earth); c.lerp(c2, smooth(1.5, .5, d) * .6);
    } });
    K.trail({ style: 'dirt', width: 1.25 });

    /* 1: לפני המהפכה. שדה דל, הרבה אנשים ומעט מזון */
    const graph = (() => { const g = group(soft(2.1, 1.5, .08, .05, mat('#fffaf0'), 0, 1.45, 0), cyl(.05, 1.5, mat('#6b5138'), -.8, .75, -.06), cyl(.05, 1.5, mat('#6b5138'), .8, .75, -.06)), dark = mat('#4a3a2a'); g.add(link([-.85, .85, .07], [-.85, 2.05, .07], .016, dark), link([-.85, .85, .07], [.9, .85, .07], .016, dark));
      const A = [], B = []; for (let i = 0; i <= 12; i++) { const u = i / 12; A.push([-.82 + u * 1.55, .9 + .05 * 2 ** (u * 4.4), .08]); B.push([-.82 + u * 1.55, 1.02 + u * .42, .08]); } g.add(pipe(A, .028, glow('#d8402a', .3)), pipe(B, .028, glow('#4a9a34', .3)));
      const a = K.plate('אוכלוסייה', .8, .24, { color: '#c8321e', size: 46 }), b = K.plate('מזון', .5, .24, { color: '#2f7a2a', size: 50 }); a.position.set(-.05, 1.92, .075); b.position.set(.52, 1.12, .075); g.add(a, b); return g; })();
    element('malthus', 7, -2, 0, graph);
    for (let i = 0; i < 9; i++) put(animal('farmer', { scale: .92 + (i % 3) * .06, clip: 'Idle', tint: c => { if (c.b > c.r * 1.1 || c.g > c.r * 1.15) c.offsetHSL(i * .13, -.1, 0); } }), 9 + i % 3 * 1.3 + i * .2, -4.2 - i % 4 * .9, 0, { turn: 1 + i });
    const pile = group(prop('sack', .9)); [[.5, 0, .2], [.65, 0, -.1], [.4, 0, .45]].forEach(([x, y, z]) => { const b = prop('bread', 1.5); b.position.set(x, y, z); pile.add(b); }); put(pile, 8.5, -3.2, 0);
    const old = K.plant({ blades: 6, h: .95, w: .022, lean: .35, low: '#a08a3a', high: '#d9bf62', ear: '#d9b04a', sway: .09 });
    K.plants(old, 260, { from: 1, to: 11, near: 2.2, far: 9, side: 1, size: [.7, 1.1] });
    put(animal('farmer', { clip: 'Idle' }), 5.5, 2.4, 0, { turn: -.6 }); put(animal('goat'), 3.5, 5, 0, { turn: 1 });
    scatter('deadtree', 4, { from: 0, to: 12, near: 12, far: 26 }); keep(8, -3, 6);

    /* 2: זן משופר: קנה קצר וחזק ושיבולת גדולה, לעומת הזן הישן */
    const dwarf = K.plant({ blades: 8, h: .62, w: .03, lean: .16, low: '#4f8a2a', high: '#a9c04a', ear: '#f0c440', sway: .035 }), tall = old;
    const rows = (p, from, to, near, far, side, o = {}) => { const list = []; for (let s = from; s < to; s += o.ds || .34) for (let d = near; d < far; d += o.dd || .42) { const q = spot(s + K.rnd() * .1, side * (d + K.rnd() * .1)); q.y = K.height(q.x, q.z); list.push({ p: q, s, turn: K.rnd() * 6, scale: K.between(.9, 1.1) * (o.k || 1) }); } K.many(p.geo || p, list, { m: p.m, shadow: !!o.shadow }); };
    rows(dwarf, 12, 23, 2.2, 9, 1); rows(tall, 12, 23, 2.2, 9, -1);
    const ear = group(); for (let i = 0; i < 3; i++) { const g = group(link([0, 0, 0], [0, .78, 0], .018, mat('#8fb03a'))); for (let j = 0; j < 9; j++) for (const q of [-1, 1]) g.add(ball(1, wet('#f2c744', { roughness: .5 }), q * .045, .76 + j * .05, (j % 2) * .03, { s: [.042, .05, .04], r: [0, 0, q * .4] })); for (let j = 0; j < 6; j++) g.add(link([0, 1.15, 0], [(j - 2.5) * .05, 1.42, .04], .004, mat('#e0b84a'))); g.position.set((i - 1) * .24, 0, (i % 2) * .1); g.rotation.z = (1 - i) * .12; ear.add(g); }
    element('wheat', 17, 1.75, 0, ear);

    /* 3: דשן */
    const npk = group(); [['N', '#3f7fc0'], ['P', '#e0782a'], ['K', '#a8406a']].forEach(([t, c], i) => { const s = group(soft(.56, .78, .34, .12, mat(c, { roughness: .8 }), 0, .39, 0), box(.5, .07, .28, mat('#f4efe2'), 0, .79, 0)), p = K.plate(t, .36, .36, { size: 190, h: 256 }); p.position.set(0, .42, .178); s.add(p); s.position.set((i - 1) * .62, 0, i === 1 ? .12 : 0); s.rotation.y = (1 - i) * .18; npk.add(s); }); const heap = group(); for (let i = 0; i < 60; i++) heap.add(small(.022, mat(['#f2f4f6', '#e8a05a', '#d78aa8'][i % 3]), K.between(-.7, .7), .02, K.between(.35, .7))); npk.add(heap);
    element('npk', 26, -1.95, 0, npk);

    /* 4: השקיה בטפטוף, ומזלג שביל סביב החלקה */
    const hose = mat('#262a2c', { roughness: .5 }); for (const d of [3, 4.6, 6.2, 7.8]) { const P = []; for (let s = 29; s <= 49; s += 1) { const q = spot(s, -d); q.y = K.height(q.x, q.z) + .07; P.push(q); } add(pipe(P, .028, hose), 28, 50); }
    rows('tomato', 29.5, 49, 3, 5, -1, { ds: 1.3, dd: 1.6, shadow: true, k: .9 }); rows('corn', 29.5, 49, 6.2, 8.2, -1, { ds: 1.2, dd: 1.6, shadow: true });
    const dr = group(pipe([[-.9, .3, 0], [0, .28, 0], [.9, .3, 0]], .04, hose), cyl(.03, .3, mat('#6b5138'), -.75, .15, 0), cyl(.03, .3, mat('#6b5138'), .75, .15, 0), box(1.9, .06, .7, mat('#5f3f24', { roughness: 1 }), 0, .03, 0)); for (const x of [-.45, .45]) { const p = prop('tomato', .62); p.position.set(x, .05, -.12); dr.add(p, small(.05, mat('#3a74b8'), x, .27, .02)); } dr.add(free(K.drops([[-.45, .24, .03], [.45, .24, .03], [-.45, .24, .03], [.45, .24, .03]])));
    element('drip', 35.5, -1.75, 0, dr, { scale: 1.1 });
    put(prop('greenhouse', 1), 39, 11.5, 0, { turn: 0 }); scatter('apple', 5, { from: 30, to: 46, near: 11, far: 22, side: 1, size: [.7, 1] }); scatter('flower', 26, { from: 29, to: 46, near: 1.2, far: 4.6, side: 1, size: [.8, 1.3] });
    keep(39, 11.5, 5);

    /* 5: הדברה: חרק על עלה וריסוס */
    const bug = group(ball(1, wet('#c8321e'), 0, 0, 0, { s: [.12, .09, .16] }), ball(.07, wet('#2a2a2a'), 0, .01, .17), box(.008, .1, .28, mat('#2a2a2a'), 0, .045, 0)); for (const [x, z] of [[.06, .05], [-.06, .05], [.06, -.06], [-.06, -.06]]) bug.add(small(.025, mat('#2a2a2a'), x, .075, z)); for (const q of [-1, 1]) for (const z of [-.08, 0, .08]) bug.add(link([q * .09, -.01, z], [q * .2, -.08, z * 1.5], .01, mat('#2a2a2a')));
    const leaf = mesh(new T.SphereGeometry(1, 20, 10), mat('#5aa53a', { roughness: .6 }), 0, .9, 0, { s: [.34, .03, .62], r: [.18, 0, 0] }), pest = group(leaf, link([0, 0, -.1], [0, .88, -.25], .03, mat('#4a8a30')), ball(1, mat('#4f9a34'), -.3, .55, -.1, { s: [.26, .025, .36], r: [0, .6, .3] }), ball(1, mat('#4f9a34'), .32, .42, -.1, { s: [.26, .025, .36], r: [0, -.6, -.3] })); bug.position.set(0, .99, .1); pest.add(free(bug)); live(bug, t => { bug.position.x = sin(t * .8) * .12; bug.rotation.y = sin(t * .8 + 1) * .5; });
    const gun = group(link([0, 0, 0], [.55, -.18, 0], .03, mat('#f2c22e')), cyl(.17, .5, mat('#f2c22e'), .8, -.35, 0), cyl(.05, .1, mat('#333'), .8, -.06, 0)); gun.position.set(.5, 1.35, .05); pest.add(gun); const mist = K.puff('#f2fbff', 9, .1, .1); mist.position.set(.45, 1.35, .05); pest.add(free(mist)); mist.rotation.set(0, -PI / 2, 0);
    element('pest', 51, 1.7, 0, pest);
    put(animal('farmer', { clip: 'Walk', rate: .7 }), 53.5, 5, 0, { turn: 1.4 });
    rows('corn', 48, 57, 3.6, 9, 1, { ds: 1.15, dd: 1.2, shadow: true }); keep(53, 6, 4);

    /* 6: מיכון */
    const tr = prop('tractor', 1.05); element('tractor', 60, -2.9, 0, tr, { turn: PI - .5 });
    const plow = group(box(2, .1, .12, mat('#c8402a'), 0, .5, 0)); for (let i = -3; i < 4; i++) plow.add(pipe([[i * .3, .5, 0], [i * .3, .3, -.12], [i * .3, .04, .06]], .03, mat('#888', { metalness: .6, roughness: .4 }))); put(plow, 57.6, -3.9, 0, { turn: .5 - PI / 1 });
    for (let d = 3.2; d < 10; d += .55) { const P = []; for (let s = 50; s < 58; s += 1) { const q = spot(s, -d); q.y = K.height(q.x, q.z) + .03; P.push(q); } const o = pipe(P, .11, mat('#7a5230', { roughness: 1 }), { m: 5 }); add(o, 50, 58); } keep(55, -6, 7);
    put(prop('barn', 1.1), 62, 14, 0, { turn: -.9 }); put(prop('windpump'), 56, 15, 0); for (const [s, d] of [[59.5, 5], [60.3, 5.4], [59.8, 6.2], [61, 4.6]]) put(prop('bale', 1.2), s, d, 0, { turn: s }); keep(62, 14, 7); keep(60, 5, 3);

    /* 7, 8: תרנגולת מטילה ומזון מן החי */
    const nest = group(box(1.3, .5, .9, mat('#a87c4c'), 0, .25, 0), box(1.15, .1, .76, mat('#e2c26a', { roughness: 1 }), 0, .5, 0)), hen = animal('hen', { scale: 1.15 }); hen.position.set(-.22, .5, 0); hen.rotation.y = .4; nest.add(free(hen)); [[.3, .1], [.42, -.05], [.34, -.2], [.18, .22], [.5, .14]].forEach(([x, z]) => nest.add(ball(1, mat('#f6e6d0', { roughness: .5 }), x, .6, z, { s: [.055, .072, .055] })));
    element('layer', 69.5, 1.75, 0, nest);
    for (let i = 0; i < 7; i++) put(animal('hen', { scale: .95, clip: i % 3 ? 'Idle' : 'Walk', rate: .8, tint: i % 2 ? c => c.lerp(col('#b5622e'), .55) : null }), 67 + i * 1.1, 3.4 + (i * 1.7) % 3, 0, { turn: i * 1.4 });
    const shelf = group(soft(1.9, .09, .8, .03, mat('#b5834f'), 0, .84, 0)); for (const x of [-.82, .82]) for (const z of [-.3, .3]) shelf.add(box(.09, .82, .09, mat('#8a6038'), x, .41, z)); [['churn', .72, -.66, 0], ['cheese', 2, -.1, .1], ['eggs', .95, .55, .05]].forEach(([n, k, x, z]) => { const o = prop(n, k); o.position.set(x, .885, z); shelf.add(o); }); const steak = group(soft(.34, .07, .24, .03, wet('#b8333a'), 0, 0, 0), soft(.36, .05, .06, .02, mat('#f6e6dc'), 0, .01, -.12)); steak.position.set(-.1, .93, .3); shelf.add(steak);
    element('animalfood', 76, 1.9, 0, shelf);
    for (let i = 0; i < 5; i++) put(animal('cow', { clip: i % 2 ? 'Idle' : 'Walk', rate: .6, pose: i % 2 ? { Neck: [.55, 0, 0], Head: [.35, 0, 0] } : null }), 72 + i * 3.4, 7 + i % 3 * 2.6, 0, { turn: i * 1.9 });
    for (let s = 66; s < 90; s += 2) put(prop('fence', 1), s, 5.4, 0, { turn: PI / 2 }); put(prop('farmhouse', 1), 74, -14.5, 0, { turn: .9 }); keep(74, -14.5, 7); scatter('bush', 10, { from: 66, to: 86, near: 1.4, far: 4.6, side: -1, size: [.5, .8] });

    /* 9: הובלה בקירור */
    const lorry = group(prop('truck', .92)); const flake = group(); for (let i = 0; i < 6; i++) { const a = i * PI / 3, b = [cos(a) * .42, sin(a) * .42, 0]; flake.add(link([0, 0, 0], b, .028, glow('#4ab4ff', .6))); for (const q of [-.5, .5]) flake.add(link([cos(a) * .26, sin(a) * .26, 0], [cos(a) * .26 + cos(a + q) * .15, sin(a) * .26 + sin(a + q) * .15, 0], .02, glow('#4ab4ff', .6))); } flake.position.set(-1.28, 1.75, -.9); flake.rotation.y = -PI / 2; lorry.add(flake); const f2 = flake.clone(); f2.position.x = 1.28; f2.rotation.y = PI / 2; lorry.add(f2); const smoke = K.puff('#8a8a8a', 8, .9, .13); smoke.position.set(.6, .5, -3); lorry.add(free(smoke));
    element('truck', 91, -3.4, 0, lorry, { turn: PI - .35 });

    /* 10: מתאן */
    const c = animal('cow', { clip: 'Idle' }), gas = group(free(c)); for (let i = 0; i < 6; i++) { const m = free(K.methane(.1)); gas.add(m); live(m, t => { const u = (t * .16 + i / 6) % 1; m.position.set(.25 + sin(i * 2 + t * .5) * .3, 1.35 + u * 1.5, 1.3 + u * .3); m.rotation.y = t + i; m.scale.setScalar(min(1, u * 5) * min(1, (1 - u) * 4) + .001); }); }
    element('methane', 101, 2.3, 0, gas, { turn: -.7, top: 2.5 });
    for (let i = 0; i < 4; i++) put(animal('cow', { rate: .7, pose: { Neck: [.5, 0, 0], Head: [.35, 0, 0] } }), 99 + i * 2.4, 6 + i % 2 * 2.6, 0, { turn: i * 2 });

    /* 11: אפקט החממה: קרני השמש נכנסות, והגזים לוכדים את החום */
    const map = K.canvas(512, 256, (g, w, h) => { g.fillStyle = '#2f7fc4'; g.fillRect(0, 0, w, h); g.fillStyle = '#5aa84a'; for (const [x, y, r] of [[90, 80, 34], [120, 100, 28], [140, 160, 26], [148, 186, 16], [262, 70, 24], [290, 62, 30], [270, 120, 30], [285, 150, 22], [350, 70, 42], [392, 82, 34], [368, 104, 24], [430, 168, 22], [60, 62, 20], [200, 40, 14]]) { g.beginPath(); g.ellipse(x, y, r * 1.15, r * .85, x, 0, 7); g.fill(); } g.fillStyle = '#f4f8fb'; g.fillRect(0, 0, w, 16); g.fillRect(0, h - 20, w, 20); });
    const globe = mesh(new T.SphereGeometry(.62, 40, 26), new T.MeshStandardMaterial({ map, roughness: .6 })), E = group(free(globe), ball(.92, clear('#ffb066', .24)), ball(.99, clear('#ffd9a8', .12))); live(globe, (t, dt) => { globe.rotation.y += dt * .25; });
    const ray = (from, to, c, k) => { const o = group(link([0, 0, 0], [0, .3, 0], .025, glow(c, .9)), K.cone(.07, .13, glow(c, .9), 0, .36, 0)), A = new V(...from), B = new V(...to); o.quaternion.setFromUnitVectors(new V(0, 1, 0), B.clone().sub(A).normalize()); E.add(free(o)); live(o, t => { const u = (t * .45 + k) % 1; o.position.copy(A).lerp(B, u); o.scale.setScalar(max(.01, sin(u * PI))); }); };
    for (let i = 0; i < 3; i++) ray([-1.5, 1.2 - i * .3, .5], [-.5, .42 - i * .22, .35], '#ffe04a', i / 3); for (let i = 0; i < 3; i++) { ray([.42, .3 - i * .25, .45], [.72, .48 - i * .3, .55], '#ff5a2a', i / 3); ray([.74, .46 - i * .3, .56], [.46, .1 - i * .22, .5], '#ff5a2a', i / 3 + .5); }
    element('greenhouse', 112, -1.9, 1.5, E);
    for (let i = 0; i < 9; i++) { const o = i % 3 === 0 ? K.co2(.09) : i % 3 === 1 ? K.methane(.09) : K.n2o(.09); put(float(o, .15), 104 + i * 1.9, (i % 2 ? 1 : -1) * K.between(2.6, 5), K.between(1.8, 3.6)); }

    /* צמחייה ברקע */
    const g1 = K.plant({ blades: 6, h: .24, low: '#4f8430', high: '#9cc850' }), g2 = K.plant({ blades: 6, h: .26, low: '#8a7434', high: '#d0b860' });
    K.plants(g1, 1500, { from: 16, to: 104, near: 1, far: 15 }); K.plants(g2, 320, { from: 0, to: 14, near: 1, far: 15 }); K.plants(g2, 420, { from: 100, to: L, near: 1, far: 14 });
    scatter('oak', 16, { from: 14, to: 104, near: 15, far: 36, size: [.8, 1.25] }); scatter('oak2', 12, { from: 20, to: 104, near: 14, far: 36, size: [.8, 1.2] }); scatter('bush', 22, { from: 14, to: 108, near: 10, far: 24 }); scatter('deadtree', 5, { from: 104, to: L, near: 9, far: 24 }); scatter('boulder', 9, { from: 0, to: L, near: 10, far: 26 }); scatter('flower', 40, { from: 24, to: 98, near: 1, far: 9, size: [.7, 1.2] });
    K.motes({ n: 60, from: 0, to: 22, color: '#ffe8b0', size: .05, wide: 6, high: 3, move: [0, .04, 0], opacity: .6 }); K.motes({ n: 60, from: 104, to: L, color: '#ffb070', size: .09, wide: 6, high: 4, move: [0, .25, 0], opacity: .6 });
  }
};
