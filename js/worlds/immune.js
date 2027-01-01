/* מערכת החיסון: מתחילים בחווה, שם לומדים על מחלות ועל הדבקה. אחר כך נכנסים לגוף דרך הפה, עוברים לרקמה שחיידקים חדרו אליה, ומשם בדם אל המקום שבו תאי B ו-T נערכים להגנה */
WORLD3D.immune = {
  inside: true, stage: ['dog', 'farmer', 'fox', 'cow', 'hen', 'firstaid'], ahead: 34, behind: 8, reach: 9.5, rest: 9,
  outdoor: 72, models: ['dog', 'cow', 'hen', 'farmer', 'barn', 'farmhouse', 'fence', 'oak', 'oak2', 'bush', 'flower', 'doghouse', 'trough'],
  path: [[0, 0, 67.13], [0, 0, 63], [1.5, 0, 54], [3.2, 0, 43], [2.2, 0, 32], [-.8, 0, 21], [-1.2, 0, 11], [0, 0, 4], [0, 0, 0], [0, 0, -7], [0, -.3, -11], [.5, -1.4, -15], [2.5, -2.2, -19], [4.5, -2.5, -24], [4, -2.5, -30], [1, -2.6, -35], [-2, -3, -40], [-3.5, -3.4, -46], [-1.5, -3.6, -52], [2.5, -3.6, -57], [4, -3.5, -63], [2.5, -3.4, -69], [-.5, -3.4, -75], [-2, -3.6, -81], [-.5, -3.8, -87], [2, -3.8, -93], [2, -3.8, -99], [1, -3.8, -106], [0, -3.8, -114], [1, -3.8, -120]],
  zones: [
    { s: 0, fog: '#dcecf2', near: 24, far: 78, top: '#3f8fdc', low: '#e2f2fb', sky: '#eaf6ff', ground: '#7a8a4a', hemi: 1.6, sun: 2.5, cloud: .55, env: .35 },
    { s: 68, fog: '#c98a7a', near: 5, far: 28, hemi: 1.4, sky: '#ffeadf', ground: '#a85a50', sun: 1.1, head: 6 },
    { s: 77, fog: '#4a1216', near: 3, far: 20, hemi: .6, sky: '#ffc9b8', ground: '#7a2424', sun: .25, head: 10 },
    { s: 89, fog: '#7a2a20', near: 4, far: 25, hemi: .85, sky: '#ffd6bc', ground: '#a84a34', sun: .4, head: 15 },
    { s: 107, fog: '#54070f', near: 4, far: 23, hemi: .75, sky: '#ffc0b4', ground: '#8a1620', sun: .3, head: 13 },
    { s: 129, fog: '#3a4a72', near: 5, far: 28, hemi: 1, sky: '#e4ecff', ground: '#8a6a8a', sun: .45, head: 15 },
    { s: 158, fog: '#54070f', near: 4, far: 23, hemi: .8, sky: '#ffc8bc', ground: '#8a1620', sun: .35, head: 13 },
    { s: 200, fog: '#7a1018', near: 4, far: 20, hemi: .8, sky: '#ffc8bc', ground: '#8a1620', sun: .35, head: 13 }],
  build(K) {
    const { PI, sin, cos, max, min, abs } = Math, { along, smooth, tube, flesh, offFloor, wall, wet, clear, mat, ball, small, group, mesh, col, element, put, add, live, float, fbm, T, V } = K, L = Trail.length;
    const D = 64, eso = D + 15.5, tis = D + 22, ves = D + 40, node = D + 62, ves2 = D + 90;        // D: כאן מתחיל הגוף. לפני כן החווה
    const base = s => along([[D + 3, 3.6], [D + 4.8, 2.5], [D + 9, 2.6], [eso, 2], [tis - 1, 1.6], [tis + 2, 3.5], [ves - 3, 3.3], [ves, 1.9], [ves + 3, 2.3], [node - 1, 2.1], [node + 3, 4], [ves2 - 3, 3.8], [ves2, 2], [ves2 + 3, 2.35], [L, 2.4]], s);
    const r = (s, th) => { const q = offFloor(th, .42), a = smooth(tis, tis + 2, s) * smooth(ves, ves - 2, s), b = smooth(node, node + 3, s) * smooth(ves2, ves2 - 3, s); let k = 0; if (s < eso) k = .05 * sin(s * 5) * smooth(.2, .9, sin(th)) * smooth(D + 4.5, D + 6, s); if (s > eso - 1 && s < tis + 1) k += .1 * sin(th * 8 + s) * q; k += a * q * (fbm(th * 2.2 + 5, s * .5) - .5) * .55 + b * q * (abs(sin(th * 2.5 + s * .3)) * abs(sin(s * .62 + th)) - .35) * .3; return base(s) * (1 + k); };
    const keys = [[0, '#e8a890'], [D + 4.5, '#e58a80'], [eso, '#c95a58'], [tis + 2, '#e0705a'], [ves - 2, '#d85848'], [ves, '#b81c2a'], [node - 2, '#b81c2a'], [node + 2, '#e8c4b0'], [ves2 - 2, '#e0b4b0'], [ves2, '#b81c2a'], [L, '#c83038']].map(([s, c]) => [s, col(c)]), dark = col('#7a1620'), pale = col('#ffe4d0'), vio = col('#8a6ab8');
    const color = (s, th, q, c) => { K.alongColor(keys, s, c); const n = fbm(th * 3 + 2, s * 1.1), b = smooth(node, node + 3, s) * smooth(ves2, ves2 - 3, s); c.lerp(dark, max(0, n - .5) * (1 - b)); c.lerp(vio, b * max(0, n - .42) * 1.5); c.lerp(pale, max(0, .38 - n) * .9); };
    tube({ from: D + 3, to: tis, r, color, material: flesh({ rim: '#ff8f80' }) });
    tube({ from: tis, to: ves, r, color, material: flesh({ rim: '#ff9a50', rimK: .5, wave: .1, freq: .4, speed: 2.4 }), around: 80 });
    tube({ from: ves, to: node, r, color, material: flesh({ rim: '#ff5a50', wave: .09, freq: .45, speed: 3.2 }) });
    tube({ from: node, to: ves2, r, color, material: flesh({ rim: '#c8b4ff', rimK: .4 }), around: 80, ds: .26 });
    tube({ from: ves2, to: L, r, color, material: flesh({ rim: '#ff5a50', wave: .09, freq: .45, speed: 3.2 }) });
    farm();
    K.trail({ style: 'dirt', width: 1.1, from: 0, to: D + 3.2, tint: [[0, '#fff'], [D, '#fff'], [D + 3, '#ffc4b4']] });
    K.trail({ style: 'flow', width: .85, from: D + 3, to: L, tint: [[0, '#ffd2c4'], [tis, '#ffc090'], [ves, '#ff8a8a'], [node + 2, '#d8e4ff'], [ves2, '#ff8a8a']], flow: .4, glow: .4, opacity: .65 });
    K.mouth(eso, r, D);
    /* החווה: קרקע, בעלי חיים, והפנים של הכלב שדרך הפה שלו נכנסים לגוף */
    function farm() {
      const grass = col('#7fb44c'), dry = col('#b9b565'), high = (x, z) => { const c = Trail.raw(max(0, min(D, D + 4 - z))), d = abs(x - c.x); return smooth(11, 30, d) * (fbm(x * .05 + 7, z * .05 + 3) * 5 + .4) + smooth(34, 62, d) * 5; };
      const land = (z0, z1, hole, from, to) => { const pos = [], cl = [], idx = [], c = new T.Color(), xs = []; for (let i = -26; i <= 26; i++) xs.push(Math.sign(i) * (abs(i) / 26) ** 1.7 * 62); const n = Math.round((z0 - z1) / 1.4); for (let i = 0; i <= n; i++) { const z = z0 + (z1 - z0) * i / n; xs.forEach((x, j) => { pos.push(x, high(x, z), z); c.copy(grass).lerp(dry, fbm(x * .12, z * .12) * .55).multiplyScalar(.84 + fbm(x * .8, z * .8) * .3); cl.push(c.r, c.g, c.b); if (i < n && j < xs.length - 1 && !(hole && abs(x) < hole && abs(xs[j + 1]) < hole)) { const a = i * xs.length + j, b = a + xs.length; idx.push(a, a + 1, b, b, a + 1, b + 1); } }); } const g = new T.BufferGeometry(); g.setIndex(idx); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new T.Float32BufferAttribute(cl, 3)); g.computeVertexNormals(); const m = new T.Mesh(g, new T.MeshStandardMaterial({ vertexColors: true, roughness: .95, envMapIntensity: .3 })); m.frustumCulled = false; add(m, from, to); };
      land(86, 1, 0, 0, D); land(1, -24, 6.5, 0, D - 9); land(-24, -60, 0, 0, D - 9);
      K.height = high;
      const shade = mesh(new T.CircleGeometry(1, 24), new T.MeshBasicMaterial({ color: '#2c3a1c', transparent: true, opacity: .28, depthWrite: false }), 0, .02, 0, { r: [-PI / 2, 0, 0], cast: false }), stand = (o, s, dx, turn, w = .45, l = .8) => { const q = shade.clone(); q.scale.set(w, l, 1); put(group(o, q), s, dx, 0, { turn }); K.keep(s, dx, 1.8); };
      const A = K.animal, C = K.coat;
      stand(A('dog', { scale: 1.1, rate: .8, tint: C('#c98a4a', '#f6e8d0') }), 6, 3.4, -.9); stand(A('dog', { scale: .95, clip: 'Walk', rate: .5, tint: C('#3a3230', '#e8d8c0') }), 13, -3.6, 1.2); stand(A('cow', { rate: .6 }), 21, 5.4, -1.1, .7, 1.4); stand(A('cow', { rate: .7, pose: { Neck: [.5, 0, 0], Head: [.35, 0, 0] } }), 27, 7.4, .6, .7, 1.4);
      [[33, -3.4], [34.4, -4.4], [35.4, -3.2], [31.8, -4.8]].forEach(([s, d], i) => stand(A('hen', { scale: .95, clip: i % 2 ? 'Walk' : 'Idle', rate: .7 }), s, d, i * 1.9, .22, .3)); stand(A('farmer', { rate: .8 }), 41, 3.5, -.8, .35, .35); stand(A('dog', { scale: 1.1, rate: .8, tint: C('#8a5a34', '#f3e6d2') }), 42.3, 4.4, -2); stand(A('dog', { scale: .8, rate: .9, tint: C('#e0b070', '#fff4e4') }), 50, -3.3, .8);
      const house = K.prop('doghouse', 1.15); put(house, 9, 5.6, 0, { turn: -.5 }); put(K.prop('trough', .9), 24, 4, 0, { turn: 1.2 }); put(K.prop('barn'), 27, 19, 0, { turn: -1 }); put(K.prop('farmhouse'), 40, -17, 0, { turn: .8 }); for (const [a, b] of [[27, 19], [40, -17]]) K.keep(a, b, 8); for (let s = 15; s < 31; s += 2) put(K.prop('fence'), s, 3.1, 0, { turn: PI / 2 });
      const blades = K.plant({ blades: 6, h: .24, low: '#4f8a30', high: '#a4d058' }); K.plants(blades, 900, { from: 0, to: D, near: 1, far: 13 }); K.scatter('flower', 40, { from: 0, to: D, near: 1.3, far: 9 }); K.scatter('bush', 16, { from: 2, to: D - 6, near: 8, far: 20 }); K.scatter('oak', 11, { from: 0, to: D, near: 13, far: 32 }); K.scatter('oak2', 9, { from: 0, to: D, near: 13, far: 32 });
      K.height = null;
      /* פני הכלב: שער הכניסה לגוף */
      const fur = mat('#b9783e', { roughness: .95 }), pale = mat('#f3e2c8', { roughness: .95 }), ink = wet('#1f1a1a'), R = 3.62, face = new T.Group(), f = Trail.frame(D + 3);
      const plate = (r, m, z, sx, sy, y) => { const g = new T.Shape(); g.absellipse(0, y, r * sx, r * sy, 0, PI * 2); const h = new T.Path(); h.absellipse(0, 0, R + .42, R + .42, 0, PI * 2); g.holes.push(h); const o = mesh(new T.ExtrudeGeometry(g, { depth: .5, bevelEnabled: true, bevelSize: .35, bevelThickness: .35, bevelSegments: 4, curveSegments: 40 }), m, 0, 0, z); return o; };
      face.add(plate(5, pale, -.5, 1, .98, .35), plate(7, fur, -1.9, 1.02, 1.12, 2.1), K.ring(R + .24, .24, wet('#7a2c34'), 0, 0, .25, { n: 60 }), ball(1, ink, 0, R + 1.05, .75, { s: [1.15, .78, .7] }), ball(.22, mat('#fff'), -.35, R + 1.35, 1.3, { s: [.3, .14, .1] }));
      for (const q of [-1, 1]) face.add(ball(1, ink, q * 2.5, R + 2.9, .05, { s: [.72, .8, .5] }), ball(.2, mat('#fff'), q * 2.5 - .25, R + 3.2, .45), ball(1, mat('#8a5228', { roughness: .95 }), q * 6.2, R + 1.9, -.9, { s: [1.5, 3.3, .8], r: [0, 0, q * .35] }));
      face.position.copy(f.p).add(new V(0, R - .02, 0)); face.rotation.y = Math.atan2(-f.t.x, -f.t.z); add(face, D + 2.9, D + 3);
    }
    const germs = (from, to, n, near = 1.1, far = 1.9) => { for (let i = 0; i < n; i++) put(float(K.bacterium(K.between(.08, .13), ['#5fae3a', '#7a9a2a', '#3a9a6a'][i % 3]), .12), from + (to - from) * (i + K.rnd() * .6) / n, (i % 2 ? 1 : -1) * K.between(near, far), K.between(.5, 2.6)); };

    /* קו ההגנה הראשון: עור, רוק וריריות */
    const skin = group(K.soft(1.1, .16, .7, .05, wet('#f2c2a0', { roughness: .6 }), 0, .34, 0), K.soft(1.1, .36, .7, .05, wet('#e8958a', { roughness: .6 }), 0, .09, 0), K.soft(1.1, .18, .7, .05, wet('#f6dc8c', { roughness: .6 }), 0, -.17, 0)); for (let i = 0; i < 9; i++) skin.add(K.link([-.45 + i * .11, .4, -.2 + (i * 5 % 4) * .12], [-.4 + i * .11, .6, -.18 + (i * 5 % 4) * .12], .008, mat('#6b4a30'))); for (let i = 0; i < 4; i++) { const b = K.bacterium(.05); skin.add(b); live(b, t => { const u = (t * .5 + i * .25) % 1; b.position.set(-.36 + i * .24, .55 + abs(sin(u * PI)) * .38, .12); }); }
    element('skin', D + 4.9, -1.4, 1.15, skin);
    K.motes({ n: 120, from: D + 4, to: eso, color: '#dff6ff', size: .1, wide: 1.8, high: 3, base: .2, move: [0, -.25, 0], opacity: .8 });
    const sal = group([0, 1, 2, 3, 4].map(i => float(ball(.11 + (i % 3) * .035, clear('#cdf0ff', .6), (i - 2) * .2, sin(i * 2.1) * .2, cos(i * 2) * .1), .07)));
    element('saliva', D + 8.6, 1.25, 1.55, sal);
    germs(D + 8, tis, 9, .9, 1.35);
    element('bacteria', D + 15.5, -1, 1.45, float(K.bacterium(.24)));

    /* חיידקים חדרו לרקמה, ומתחילה תגובה דלקתית */
    germs(tis + 1, ves - 3, 15, 1.3, 2.7);
    for (let i = 0; i < 26; i++) { const s = K.between(tis + 1, ves - 1), th = K.rnd() * 6.28; if (offFloor(th, .5) < .9) continue; const w = wall(r, s, th, .1), o = K.bodyCell(K.between(.5, .8)); o.position.copy(w.p); add(o, s); }
    K.motes({ n: 120, from: tis, to: ves, color: '#ffb060', size: .1, wide: 2.8, high: 4, move: [0, .5, 0], opacity: .8, add: true });
    const hot = group(K.lump(.5, .1, 3, wet('#e8402e', { emissive: '#ff3a1a', emissiveIntensity: .45, roughness: .5 }), { s: [1.2, .75, .8] }), ...[0, 1, 2].map(i => { const a = K.arrow('#ffb02e', .24, .03); a.position.set((i - 1) * .32, .36, .1); return float(a, .08, 2); })); live(hot.children[0], (t, dt, s, o) => { o.scale.setScalar(1 + sin(t * 3) * .05); o.scale.y *= .75; }); element('inflammation', tis + 5.4, 1.5, 1.2, hot);
    element('neutrophil', tis + 9.4, -1.45, 1.35, float(K.neutrophil(.52)));
    element('macrophage', tis + 13.5, 1.5, 1.3, float(K.macrophage(.55)));
    for (let i = 0; i < 4; i++) put(float(K.neutrophil(.38)), tis + 5 + i * 3.3, (i % 2 ? -1 : 1) * 2.5, 2 + K.rnd());

    /* בתוך כלי הדם */
    const flock = (from, to, n) => { for (let i = 0; i < n; i++) { const o = K.redCell(K.between(.3, .44), i % 3 ? '#d8222e' : '#c01826'); o.rotation.set(K.rnd() * 6, K.rnd() * 6, 0); K.drift(o, { from, to, dx: (i % 2 ? 1 : -1) * K.between(.8, 1.5), dy: K.between(.45, 3), speed: K.between(.6, 1.3), phase: i / n, tumble: .7 }); } };
    flock(ves, node, 34); flock(ves2, L, 42);
    element('redcell', ves + 4, -1.15, 1.35, float(K.redCell(.48))); K.elements.get('redcell').obj.rotation.x = 1;
    for (let i = 0; i < 7; i++) K.drift(K.virus(.12), { from: ves + 3, to: node + 4, dx: (i % 2 ? 1 : -1) * K.between(.9, 1.5), dy: K.between(.7, 2.6), speed: .7, phase: i / 7 });
    element('virus', ves + 12, 1.15, 1.45, float(K.virus(.27)));

    /* כאן תאי B ו-T נפגשים עם האנטיגן */
    for (let i = 0; i < 44; i++) { const s = K.between(node + 1, ves2 - 1), th = K.rnd() * 6.28; if (offFloor(th, .5) < .9) continue; const w = wall(r, s, th, -.3), q = K.between(.3, .55), o = group(ball(q, clear(i % 2 ? '#bfe3ff' : '#ffd0de', .5)), ball(q * .66, wet(i % 2 ? '#4f80cc' : '#c0527e', { roughness: .5 }))); o.position.copy(w.p); add(float(o, .05), s); }
    element('bcell', node + 5, -1.5, 1.4, float(K.bCell(.45), .04), { top: .85 });
    const ag = K.virus(.2), ab = [0, 1, 2, 3].map(i => { const a = K.antibody(.24), t = i * PI / 2 + .6, h = new T.Group(); a.rotation.z = PI; a.position.y = .5; h.add(a); h.rotation.z = t; return h; }), lock = group(ag, ...ab); element('antibody', node + 10.5, 1.4, 1.45, float(lock));
    for (let i = 0; i < 16; i++) K.drift(K.antibody(.13), { from: node + 6, to: L, dx: (i % 2 ? 1 : -1) * K.between(.9, 1.9), dy: K.between(.6, 2.8), speed: .5, phase: i / 16 });
    const sick = K.bodyCell(.42, true); sick.position.set(.72, 0, 0); for (let i = 0; i < 4; i++) { const v = K.virus(.06); v.position.set(.72 + cos(i * 1.6) * .2, sin(i * 1.6) * .2, .2); sick.parent || 0; lock.userData.x = 0; sick.add(v); v.position.sub(sick.position); }
    const kill = group(K.tCell(.38), sick); kill.children[0].position.x = -.2; live(sick, t => { sick.scale.setScalar(1 - .1 * abs(sin(t * 2.2))); }); element('tcell', node + 16, -1.55, 1.35, float(kill, .04));
    element('memory', node + 21.5, 1.45, 1.4, float(K.memoryCell(.4)));

    /* חיסון פעיל וחיסון סביל: המחטים נכנסות לכלי הדם */
    const shot = (kind, s, side, c, make) => { const g = K.syringe(c, 1.15); g.rotation.z = side * -.75; const h = new T.Group(); h.add(g); g.position.set(side * .1, .25, 0); const spray = Array.from({ length: 7 }, () => { const o = K.free(make()); h.add(o); return o; }), tip = new V(0, -1.02, 0).applyEuler(g.rotation).add(g.position); live(h, t => spray.forEach((o, i) => { const u = (t * .25 + i / 7) % 1; o.position.set(tip.x - side * u * .6 + sin(i * 2) * u * .3, tip.y - u * .5 + cos(i * 3) * u * .25, sin(i * 4) * u * .3); o.scale.setScalar(min(1, u * 6) * min(1, (1 - u) * 5) + .001); })); element(kind, s, side * 1.15, 1.95, h, { top: 1.15 }); };
    shot('vax-active', ves2 + 7, -1, '#9adf7a', () => K.bacterium(.05, '#a8b88a'));
    shot('vax-passive', ves2 + 14, 1, '#ffc53d', () => K.antibody(.11));
  }
};
