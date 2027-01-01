/* כלבים: מהייחום וההיריון, דרך הגורים וההתפתחות, אל פארק של כלבים מכל הסוגים, ולבסוף מטיילים על הפרווה עצמה */
WORLD3D.dogs = {
  ahead: 60, behind: 12, reach: 16, rest: 11,
  models: ['dog', 'husky', 'pug', 'doghouse', 'farmer', 'oak', 'oak2', 'bush', 'flower', 'birch', 'fence', 'wolf', 'fox', 'farmhouse', 'firstaid', 'rock', 'apple'],
  path: [[0, 0, 4], [0, 0, 0], [0, 0, -8], [2, 0, -19], [2.5, 0, -32], [-.5, 0, -45], [-3, 0, -58], [-2, 0, -71], [1, 0, -84], [3, 0, -97], [2, 0, -110], [-1, 0, -122], [-2, 0, -134], [0, 0, -146], [1, 0, -158], [1, 0, -168]],
  forks: [{ from: 41, to: 59, side: 1, out: 7 }, { from: 79, to: 97, side: -1, out: 7 }],
  zones: [
    { s: 0, fog: '#f3e4d0', near: 24, far: 90, top: '#6aa6dc', low: '#fdeeda', sky: '#fff2e0', ground: '#8a8a4a', hemi: 1.7, sun: 2.6, sunColor: '#ffe4b8', cloud: .6 },
    { s: 36, fog: '#dcecf2', near: 26, far: 98, top: '#3f8fdc', low: '#dff1fb', sky: '#eaf6ff', ground: '#6f8a3a', hemi: 1.7, sun: 2.8, cloud: .5 },
    { s: 138, fog: '#e0b884', near: 10, far: 50, top: '#a8703a', low: '#f0cf9c', sky: '#ffe8c4', ground: '#8a5a30', hemi: 1.5, sun: 2.7, sunColor: '#ffd9a0', cloud: .1 }],
  build(K) {
    const { PI, sin, cos, max, min, abs } = Math, { smooth, col, mat, wet, glow, clear, group, mesh, prop, animal, put, element, add, keep, scatter, ball, small, box, soft, cyl, link, pipe, live, free, float, spot, coat, pup, T, V } = K, L = Trail.length, FUR = 131;
    const grass = col('#7db449'), skin = col('#e0a878'), hide = col('#c98a5a'); K.ground({ flat: 10, hills: s => 4 + 5 * smooth(FUR, FUR + 8, s), color(s, d, c, x, z) { c.copy(grass).lerp(skin, smooth(FUR - 4, FUR + 3, s)).lerp(hide, smooth(FUR - 4, FUR + 3, s) * K.fbm(x * 1.5, z * 1.5) * .7); } });
    K.trail({ style: 'paws', width: 1.3, tint: [[0, '#fff'], [FUR - 4, '#fff'], [FUR + 4, '#ffd8b0']] });
    const dog = (o = {}) => animal('dog', { rate: .8, ...o, tint: o.c ? coat(o.c, o.b) : o.tint }), husk = (k = .24, clip = 'Idle') => animal('husky', { scale: k, clip }), pug = (k = .135) => animal('pug', { scale: k, clip: 'Armature|Idle' });

    /* 1: ארבעת שלבי הייחום כמעגל */
    const wheel = group(cyl(.06, 1.1, mat('#6b5138'), 0, .5, -.08)); [['#e8607a', 1], ['#f2a93a', 1], ['#7a8fd0', 1.7], ['#9ab8a8', 1.7]].reduce((a, [c, k]) => { const len = k / 5.4 * PI * 2, o = mesh(new T.TorusGeometry(.56, .13, 14, 40, len - .1), wet(c, { roughness: .5 }), 0, 1.65, 0, { r: [0, 0, a] }); wheel.add(o); return a + len; }, .3); const hand = free(group(link([0, 0, .1], [0, .52, .1], .025, mat('#4a3a2a')), ball(.06, mat('#4a3a2a'), 0, 0, .1))); hand.position.y = 1.65; wheel.add(hand); live(hand, t => { hand.rotation.z = -t * .4; });
    element('estrus', 6, 1.75, 0, wheel); put(dog({ c: '#8a5a34' }), 8, 3.1, 0, { turn: -.4 }); put(dog({ c: '#3a3230', b: '#e8d8c0', clip: 'Walk', rate: .5 }), 9.5, 4.6, 0, { turn: -1.9 });

    /* 2: כלבה בהיריון */
    const preg = group(free(dog({ c: '#c98a4a', b: '#f6e8d0', rate: .5 })), ball(1, mat('#ecc696', { roughness: .95 }), 0, .4, -.1, { s: [.215, .205, .34] })); for (let i = 0; i < 4; i++) for (const q of [-1, 1]) preg.add(small(.02, mat('#e08a8a'), q * .075, .215 + abs(i - 1.5) * .012, .1 - i * .11)); element('pregnant', 15, -1.75, 0, preg, { turn: 1.15, scale: 1.2 });
    /* 3: מניקה */
    const bed = (c = '#7a9ac0') => group(soft(2.2, .14, 1.35, .06, mat(c, { roughness: 1 }), 0, .07, 0), pipe([[-1.05, .17, .55], [-1.1, .18, -.5], [0, .2, -.68], [1.1, .18, -.5], [1.05, .17, .55]], .12, mat('#e8dcc8', { roughness: 1 }))); const nurse = bed(), mom = K.lying(1.15, '#c98a4a'); mom.position.set(0, .13, -.3); nurse.add(free(mom)); for (let i = 0; i < 5; i++) { const p = pup(.27, i, { rate: .5 }); p.position.set(-.34 + i * .19, .13, .34); p.rotation.y = PI + K.between(-.15, .15); nurse.add(free(p)); } element('nursing', 24, 2, 0, nurse, { turn: -.35, top: .95 });
    put(prop('farmhouse', 1), 20, -14, 0, { turn: .8 }); keep(20, -14, 7); for (let s = 12; s < 34; s += 2) put(prop('fence'), s, -6.5, 0, { turn: PI / 2 });
    /* 4: שלבי ההתפתחות */
    const line = group(box(2.5, .1, .5, mat('#b5834f'), 0, .05, 0)); [[.26, 1.5], [.44, 1.3], [.66, 1.12], [.92, 1]].forEach(([k, h], i) => { const d = free(dog({ scale: k, c: '#b9783e', sizes: { Head: h } })); d.position.set([-1, -.55, .05, .85][i], .1, 0); d.rotation.y = .25; line.add(d); }); element('stages', 33, -2, 0, line, { turn: .35 });
    /* 5: חיברות */
    const soc = group(); { const p = free(animal('farmer', { rate: .8, tint: c => { if (c.b > c.r) c.lerp(col('#3a8a5a'), .7); } })); p.position.set(.75, 0, -.1); p.rotation.y = -.8; soc.add(p); [[-.15, .15, .45, 0], [-.65, -.2, .5, 2], [-.3, .75, .42, 4]].forEach(([x, z, k, i]) => { const d = free(pup(k, i)); d.position.set(x, 0, z); d.rotation.y = x < -.5 ? 1.2 : .9; soc.add(d); }); } element('social', 42, -2.2, 0, soc, { turn: .1 });
    /* 6: משחק */
    const play = group(), runner = free(dog({ c: '#e0b070', clip: 'Run' })), toy = free(ball(.1, wet('#e8402a'))); play.add(runner, toy); live(runner, t => { const a = t * .9; runner.position.set(cos(a) * .9, 0, sin(a) * .7); runner.rotation.y = -a; toy.position.set(cos(a + 1) * .9, .12 + abs(sin(t * 4)) * .4, sin(a + 1) * .7); }); element('play', 50.5, 3.4, 0, play, { top: 1.25, r: 1.2 });
    for (const [s, d, c, k] of [[47, 2.7, '#4a3a32', .8], [53, 4.4, '#f0e0c8', .6]]) put(dog({ c, scale: k }), s, d, 0, { turn: s }); keep(50.5, 3.4, 3);
    /* 7: הרחה */
    const nose = group(free(dog({ c: '#a8642e', clip: 'Walk', rate: .45, pose: { Neck: [.85, 0, 0], Head: [.35, 0, 0] } }))); for (let i = 0; i < 12; i++) { const o = free(small(.035, clear('#c88ae0', .75))); nose.add(o); live(o, t => { const u = (t * .25 + i / 12) % 1; o.position.set(sin(u * 9 + i) * .16, .08 + u * .25, 2 - u * 1.25); o.scale.setScalar(.045 * sin(u * PI) + .001); }); } element('sniff', 61, -1.7, 0, nose, { turn: .5 });
    /* 8: שמירה */
    const g8 = group(free(animal('dog', { scale: 1.25, tint: coat('#2e2a2a', '#b8743a'), pose: { Neck: [-.12, 0, 0], Jaw: [.16, 0, 0], Tail: [-.4, 0, 0] } }))); for (let i = -1; i < 2; i++) { const f = prop('fence', .62); f.position.set(i * 1.24, 0, -.75); g8.add(f); } element('guard', 69, 2, 0, g8, { turn: -.35 });
    /* 9: מלונה */
    const ken = group(prop('doghouse', 1.15)), kd = free(dog({ c: '#b9783e', scale: .85 })); kd.position.set(-.95, 0, .35); kd.rotation.y = .3; const bow = (c, w, x) => group(cyl(.17, .1, mat(c), x, .05, .95, { top: .14 }), cyl(.13, .02, w, x, .1, .95)); ken.add(kd, bow('#3f7fc0', mat('#8fd8f4', { roughness: .05 }), .2), bow('#c8402a', mat('#8a5a30', { roughness: 1 }), .65)); element('kennel', 77, -2.2, 0, ken, { turn: .3 });
    /* 10: החוק */
    const law = group(soft(.95, 1.25, .07, .03, mat('#fffaf0'), 0, 1.35, 0), cyl(.05, .8, mat('#6b5138'), 0, .4, -.02)), la = K.plate('חוק|צער בעלי|חיים', .85, .72, { color: '#5a3a1c', size: 58, h: 217 }); la.position.set(0, 1.58, .045); law.add(la); for (let i = 0; i < 3; i++) law.add(box(.62 - i * .08, .025, .01, mat('#b8a890'), 0, 1.12 - i * .1, .04)); const gold = mat('#d8a428', { metalness: .6, roughness: .3 }), sc = group(cyl(.03, 1, gold, 0, .5, 0), cyl(.2, .06, gold, 0, .03, 0), link([-.38, .95, 0], [.38, .95, 0], .022, gold)); for (const q of [-1, 1]) sc.add(link([q * .38, .95, 0], [q * .5, .58, 0], .006, gold), link([q * .38, .95, 0], [q * .26, .58, 0], .006, gold), mesh(new T.SphereGeometry(.15, 20, 8, 0, 6.3, PI / 2, PI / 2), mat('#d8a428', { metalness: .6, roughness: .3, side: T.DoubleSide }), q * .38, .6, 0, { s: [1, .5, 1] })); sc.position.set(.85, 0, .25); law.add(sc); element('law', 88, 1.85, 0, law);
    /* 11: כלבת */
    const rab = group(free(animal('fox', { pose: { Jaw: [.4, 0, 0], Neck: [.15, 0, 0] }, rate: 2, tint: c => c.multiplyScalar(.8) }))); for (let i = 0; i < 7; i++) { const v = free(bullet()); rab.add(v); live(v, t => { const a = t * .6 + i * .9; v.position.set(cos(a) * .55, .75 + sin(a * 1.7 + i) * .35, .45 + sin(a) * .5); v.rotation.set(a, a * 1.3, 0); }); }
    /* נגיף הכלבת בצורת קליע */
    function bullet() { const g = group(mesh(new T.CapsuleGeometry(.05, .12, 8, 14), wet('#8e4bc4')), cyl(.05, .07, wet('#8e4bc4'), 0, -.075, 0)); for (let i = 0; i < 26; i++) { const a = i * 2.4, y = -.09 + i * .0075; g.add(link([cos(a) * .05, y, sin(a) * .05], [cos(a) * .072, y, sin(a) * .072], .005, mat('#f06c9a'))); } return g; }
    element('rabies', 98, 1.95, 0, rab, { turn: -.5, top: 1.35 });
    /* 12: חיסון */
    const vet = group(soft(1.7, .09, .75, .03, mat('#dfe7ea', { metalness: .3, roughness: .35 }), 0, .78, 0), box(1.4, .75, .55, mat('#4f9ab0'), 0, .38, 0)), vd = free(pup(.62, 2)); vd.position.set(-.15, .83, 0); vd.rotation.y = .9; const needle = K.syringe('#58c7e8', .55); needle.rotation.z = -.9; needle.position.set(.48, 1.45, 0); vet.add(vd, free(needle)); live(needle, t => { needle.position.x = .5 + sin(t * 1.2) * .05; }); const kit = prop('firstaid', 1); kit.position.set(.55, -.58, .05); vet.add(kit); element('dog-vax', 107, -2, 0, vet, { turn: .35 });
    const doc = animal('farmer', { tint: c => { if (c.b > c.r || c.r > .5) c.lerp(col('#f4f8fa'), .75); } }); put(doc, 108.5, -2.5, 0, { turn: .3 });

    /* 13: כלבים מכל הסוגים */
    element('coat', 118, 1.85, 0, husk(.27), { turn: -.5 });
    const kinds = [['#2c2828', '#b8743a', 1.1], ['#e8c890', '#fbf0da', .95], ['#f6f2ea', '#ffffff', .6], ['#7a4a2c', '#8a5a38', .8], ['#8a8f96', '#e8ecee', 1.15], ['#c8642a', '#fff4e4', .7], ['#3a3a40', '#3a3a40', .5], ['#d8a868', '#3a2c26', .9]];
    kinds.forEach(([c, b, k], i) => { put(animal('dog', { scale: k, tint: coat(c, b), clip: i % 3 === 2 ? 'Walk' : 'Idle', rate: .7, plump: i % 4 === 2 ? [1.2, .85, 1] : i % 4 === 1 ? [1.15, 1, .95] : null }), 110.5 + i * 2, (i % 2 ? 1 : -1) * (3.4 + i % 3), 0, { turn: i * 1.3 }); });
    put(husk(.25), 121.5, -2.6, 0, { turn: .7 }); put(pug(), 114.5, 2.3, 0, { turn: -.4 }); put(pug(.12), 124, 2.2, 0, { turn: -.7 }); put(husk(.22, 'Walk'), 64, 6, 0, { turn: 1 }); put(pug(.13), 51, -3.2, 0, { turn: .6 });

    /* ---------- על הפרווה: כל שערה גבוהה כמו עץ ---------- */
    const strand = (h, r, bend) => { const c = new T.CatmullRomCurve3([new V(0, 0, 0), new V(bend * .12, h * .35, 0), new V(bend * .45, h * .7, 0), new V(bend, h, 0)]), g = new T.TubeGeometry(c, 9, r, 6), p = g.attributes.position, n = []; for (let i = 0; i < p.count; i++) { const k = Math.floor(i / 7) / 9, q = c.getPoint(k), f = 1 - k * .88; p.setXYZ(i, q.x + (p.getX(i) - q.x) * f, q.y + (p.getY(i) - q.y) * f, q.z + (p.getZ(i) - q.z) * f); n.push(.55 + k * .6, .55 + k * .6, .55 + k * .6); } g.setAttribute('color', new T.Float32BufferAttribute(n, 3)); return g; };
    const hm = c => { const m = new T.MeshStandardMaterial({ color: c, vertexColors: true, roughness: .5, envMapIntensity: .5 }); m.onBeforeCompile = sh => { sh.uniforms.uTime = K.uniforms.time; sh.vertexShader = 'uniform float uTime;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n#ifdef USE_INSTANCING\ntransformed.x+=sin(uTime*1.1+instanceMatrix[3].x*.4+instanceMatrix[3].z*.3)*.035*position.y*position.y*.4;\n#endif'); }; return m; };
    const hairs = (g, m, n, o) => { const list = scatterSpots(n, o); K.many(g, list, { m, shadow: !!o.shadow, part: 10 }); }, scatterSpots = (n, { from, to, near, far, size }) => { const l = []; for (let i = 0; i < n; i++) { const s = K.between(from, to), dx = (i % 2 ? 1 : -1) * (near + (far - near) * K.rnd() ** 1.3), p = spot(s, dx); if (free2.some(([a, b, r]) => abs(a - s) < r && abs(b - dx) < r)) continue; p.y = K.height(p.x, p.z) - .05; l.push({ p, s, turn: .9 + K.between(-.45, .45), scale: K.between(...size) * min(1, .35 + max(0, s - FUR + 6) / 9) }); } return l; }, free2 = [[140, 2, 1.5], [148, -2, 1.9]];
    hairs(strand(3.6, .075, 1.5), hm('#b5713a'), 620, { from: FUR - 3, to: L + 1, near: 2.4, far: 15, size: [.7, 1.3], shadow: true }); hairs(strand(1.3, .028, .6), hm('#f2dcb8'), 1900, { from: FUR - 4, to: L + 1, near: 1.2, far: 12, size: [.6, 1.3] }); hairs(strand(3, .07, 1.3), hm('#6e4022'), 190, { from: FUR, to: L, near: 2.8, far: 15, size: [.7, 1.3] });
    /* קשקשי עור זעירים */
    K.scatter(new T.IcosahedronGeometry(.12, 0).scale(1, .2, 1), 160, { from: FUR, to: L, near: .9, far: 9, size: [.5, 1.6], m: mat('#f0cba4', { roughness: .8 }), shadow: false });

    const tick = (() => { const b = wet('#6a3a2a', { roughness: .4 }), d = mat('#3a1f16'), g = group(ball(1, b, 0, .42, -.12, { s: [.42, .27, .52] }), ball(1, mat('#4a271b'), 0, .5, .2, { s: [.27, .15, .22] }), ball(1, d, 0, .4, .46, { s: [.1, .07, .14] }), link([0, .38, .5], [0, .22, .66], .03, d)); for (const q of [-1, 1]) for (let i = 0; i < 4; i++) { const z = .3 - i * .17, l = pipe([[q * .24, .38, z], [q * .55, .6, z + .1 - i * .06], [q * .78, .3, z + .18 - i * .14], [q * .85, .02, z + .22 - i * .17]], .035, d); g.add(free(l)); live(l, t => { l.rotation.y = sin(t * 2.2 + i * 1.6 + (q > 0 ? 0 : 1.5)) * .07; }); } return g; })();
    element('tick', 140, 2, 0, tick, { turn: -.5, scale: 1.1 });
    /* שלוש שכבות העור */
    const sk = group(soft(2, .22, 1, .05, wet('#efbd92', { roughness: .6 }), 0, 1.15, 0), soft(2, .62, 1, .05, wet('#e08a80', { roughness: .55 }), 0, .74, 0), soft(2, .42, 1, .05, wet('#f4d67e', { roughness: .5 }), 0, .22, 0)); for (let i = 0; i < 11; i++) sk.add(ball(.13, wet('#f8e096'), -.85 + i * .17, .2 + (i % 2) * .1, .45)); for (const x of [-.6, .1, .7]) sk.add(pipe([[x, .55, .5], [x + .03, .9, .52], [x + .16, 1.5, .5], [x + .36, 2, .42]], .03, mat('#8a5028')), ball(.075, wet('#c8606a'), x, .53, .49), ball(1, wet('#f6e0a8'), x + .12, .92, .5, { s: [.06, .09, .05] })); sk.add(pipe([[-.98, .5, .49], [-.4, .62, .52], [.3, .5, .52], [.98, .6, .49]], .035, wet('#c8202e')), pipe([[-.98, .42, .49], [-.3, .5, .52], [.4, .4, .52], [.98, .5, .49]], .035, wet('#4a5fc0')));
    element('dog-skin', 148.5, -2, 0, sk, { turn: .4 });

    /* צמחייה */
    const g1 = K.plant({ blades: 6, h: .24, low: '#4f8a30', high: '#a4d058' }); K.plants(g1, 1700, { from: 0, to: FUR - 4, near: 1.1, far: 15 }); scatter('oak', 15, { from: 0, to: FUR - 8, near: 14, far: 34 }); scatter('oak2', 11, { from: 0, to: FUR - 8, near: 14, far: 34 }); scatter('birch', 10, { from: 30, to: FUR - 8, near: 13, far: 30 }); scatter('bush', 18, { from: 0, to: FUR - 8, near: 9, far: 20 }); scatter('flower', 70, { from: 0, to: FUR - 6, near: 1.2, far: 10 });
  }
};
