/* מערכת העיכול: מתחילים באזור ההאכלה, ואז נכנסים דרך הפה לוושט, לקיבה, למעי הדק ולמעי הגס, ויוצאים דרך פי הטבעת */
WORLD3D.digestion = {
  inside: true, rest: 5, ahead: 34, behind: 8, reach: 9.5,
  outdoor: 36, models: ['dog', 'cow', 'hen', 'goat', 'farmer', 'barn', 'fence', 'oak', 'oak2', 'bush', 'flower', 'apple', 'applefruit', 'trough', 'trough2', 'bale', 'sack', 'cheese', 'bread', 'eggs', 'carrot'],
  stage: ['dog', 'cow', 'applefruit', 'cheese', 'bread', 'eggs', 'carrot', 'corn', 'wheat', 'hen'],
  path: [[0, 0, 31.9], [0, 0, 29], [.9, 0, 22], [.9, 0, 15], [.2, 0, 9], [0, 0, 4], [0, 0, 0], [0, 0, -7], [0, -.2, -11], [.2, -.5, -14.5], [.3, -.7, -19], [.2, -1.6, -23], [0, -2.1, -26], [-1.5, -2.2, -32], [-4, -2.2, -39], [-5.5, -2.1, -45], [-4.8, -2.1, -50], [-2.5, -2.2, -54.5], [1, -2.3, -60], [3.6, -2.4, -66], [3.5, -2.5, -73], [.8, -2.6, -79], [-2.2, -2.7, -85], [-2.6, -2.8, -92], [0, -2.9, -98], [2.4, -3, -104], [2, -3.1, -110], [0, -3.2, -116], [-1, -3.2, -123], [0, -3.3, -130], [.3, -3.3, -137], [0, -3.4, -142.9]],
  zones: [
    { s: 0, fog: '#dcecf2', near: 24, far: 78, top: '#3f8fdc', low: '#e2f2fb', sky: '#eaf6ff', ground: '#7a8a4a', hemi: 1.6, sun: 2.5, cloud: .55, env: .35 },
    { s: 32, fog: '#a8585a', near: 5, far: 30, hemi: 1.3, sky: '#ffe6dc', ground: '#a04a4a', sun: 1.2, head: 7 },
    { s: 41, fog: '#4a1216', near: 3, far: 19, hemi: .6, sky: '#ffc9b8', ground: '#7a2424', sun: .25, head: 11 },
    { s: 61, fog: '#5c2a10', near: 5, far: 30, hemi: .6, sky: '#ffd9a8', ground: '#8a4a1a', sun: .3, head: 16 },
    { s: 89, fog: '#6a2a22', near: 4, far: 24, hemi: .75, sky: '#ffd9c8', ground: '#a8503c', sun: .3, head: 12 },
    { s: 141, fog: '#4e2018', near: 4, far: 24, hemi: .6, sky: '#ffd0b4', ground: '#7c3a26', sun: .3, head: 13 },
    { s: 173, fog: '#ffe9c8', near: 3, far: 26, hemi: 1.6, sky: '#fff6e0', ground: '#b08050', sun: 1, head: 8 }],
  build(K) {
    const { PI, sin, cos, max, min, abs } = Math, { along, smooth, tube, flesh, offFloor, wall, wet, clear, mat, ball, small, cone, pipe, group, mesh, col, element, put, add, live, float, fbm, T, V } = K, L = Trail.length;
    const D = 28, eso = D + 15.5, sto = D + 29, pyl = D + 58, ile = D + 111, rec = D + 138, end = D + 147;        // D: כאן מתחיל הגוף. לפני כן אזור ההאכלה
    /* רדיוס החלל לאורך המערכת */
    const base = s => along([[D + 3, 3.6], [D + 4.8, 2.5], [D + 9, 2.65], [eso - 1, 2.3], [eso + 1.5, 2.05], [sto - 1.6, 1.95], [sto + 3.5, 4.1], [pyl - 7, 3.9], [pyl - 2.5, 2.5], [pyl, 1.35], [pyl + 2, 2.2], [ile - 1, 2.15], [ile, 1.5], [ile + 1.6, 2.9], [rec - 1, 2.8], [rec + 1, 2.3], [end - 1.5, 1.9], [end, 1.3], [end + 2.4, 1.9], [end + 3.4, 6]], s);
    const r = (s, th) => {
      const q = offFloor(th, .42), R = base(s); let k = 0;
      if (s < eso) k = .05 * sin(s * 5) * smooth(.2, .9, sin(th)) * smooth(D + 4.5, D + 6, s) * smooth(eso, eso - 3, s);                                  // קמטי החך
      if (s > eso - 1 && s < sto) k += .13 * sin(th * 9 + sin(s * .8)) * smooth(eso - 1, eso + 1.5, s) * smooth(sto, sto - 1.5, s) * q;            // קפלים לאורך הוושט
      if (s > sto && s < pyl) k += (.2 * (abs(sin(th * 7 + 1.7 * sin(s * .55) + fbm(th * 2, s * .3) * 3)) - .5)) * smooth(sto, sto + 3, s) * smooth(pyl, pyl - 2, s) * q;   // קפלי הקיבה
      if (s > pyl && s < ile) k += -.16 * max(0, sin(s * 2.4 + sin(th) * .35)) ** 4 * smooth(pyl, pyl + 2, s) * q;                               // קפלים עגולים במעי הדק
      if (s > ile && s < rec) { const seg = abs(sin((s - ile) * 1.05)); k += (.16 * seg ** .6 - .13 - .07 * max(0, cos(th * 3 - PI / 2)) ** 14) * smooth(ile, ile + 2, s) * smooth(rec, rec - 2, s) * q; }  // שקעים ורצועות במעי הגס
      if (s > rec && s < end + 2) k += .1 * sin(th * 8) * smooth(rec, rec + 2, s) * q;
      return R * (1 + k);
    };
    const C = ['#e8a08c', '#e58a80', '#d9706c', '#c9605a', '#d8765a', '#e0856c', '#e89a86', '#d98a72', '#c97862', '#e0a088'].map(col), at = [0, D + 6, eso, sto - 1, sto + 4, pyl, pyl + 3, ile + 1, rec, end + 2];
    const tones = at.map((s, i) => [s, C[i]]), dark = col('#8a2f34'), pale = col('#ffd9c8');
    const color = (s, th, q, c) => { K.alongColor(tones, s, c); const n = fbm(th * 3 + s, s * 1.3), d = (q / base(s) - 1) * 3; c.lerp(dark, min(.55, max(0, d + .12 + (n - .5) * .5))); c.lerp(pale, min(.4, max(0, -d * 1.3))); const v = fbm(th * 8 + 3, s * 4); if (v > .62) c.lerp(dark, (v - .62) * 1.6); };
    tube({ from: D + 3, to: eso, r, color, material: flesh({ rim: '#ff8f80' }) });
    tube({ from: eso, to: sto, r, color, material: flesh({ wave: -.3, freq: .9, speed: 1.9, rim: '#ff6a5a' }) });                 // גלי שרירים שדוחפים את המזון
    tube({ from: sto, to: pyl, r, color, ds: .28, around: 84, material: flesh({ wave: -.16, freq: .5, speed: 1, rim: '#ffb060', rough: .28 }) });
    tube({ from: pyl, to: ile, r, color, material: flesh({ wave: -.1, freq: 1.1, speed: 1.4, rim: '#ff9a84' }) });
    tube({ from: ile, to: end + 3.4, r, color, material: flesh({ wave: -.08, freq: .7, speed: 1, rim: '#ff9a74' }) });
    feeding();
    K.trail({ style: 'dirt', width: 1.1, from: 0, to: D + 3.2, tint: [[0, '#fff'], [D, '#fff'], [D + 3, '#ffc4b4']] });
    K.trail({ style: 'fold', width: .85, from: D + 3, to: end + 2, tint: [[D + 3, '#ffd2c4'], [sto, '#ffb7a2'], [sto + 5, '#ffd08a'], [pyl + 2, '#ffc4b0'], [ile, '#e8b090'], [end, '#ffdcb4']], flow: .12, glow: .25, opacity: .8 });

    /* הפה: שיניים, לשון וענבל */
    K.mouth(eso, r, D);
    K.motes({ n: 70, from: D + 4, to: eso, color: '#dff4ff', size: .07, wide: 1.7, high: 2.6, move: [0, -.3, 0], opacity: .75 });

    /* גוש המזון שהולך לפנינו ומתפרק: בפה חתיכות, בקיבה דייסה, ובמעי כבר מולקולות */
    const bits = ['#d9a04a', '#c2673a', '#7fae4a', '#e8d9a8', '#b8552f'], food = [];
    for (let i = 0; i < 46; i++) { const b = K.lump(.5, .16, 3, mat(bits[i % 5], { roughness: .85 }), { d: 2 }); food.push([b, K.rnd() * 6.3, K.rnd(), K.rnd()]); K.both.add(b); }
    K.each((t, dt, s) => food.forEach(([b, a, u, w], i) => {
      const at = s + 3.2 + u * 5, k = along([[D + 4, .34], [D + 7, .3], [eso, .2], [sto, .2], [pyl, .1], [pyl + 12, .03], [pyl + 30, 0]], at) * (1 - K.calm.k); b.visible = k > .012 && at > D + 4.5 && at < ile; if (!b.visible) return;
      const f = Trail.frame(at), R = base(at) * (at < sto ? .45 : .62), q = at > sto && at < pyl ? sin(t * .7 + a) * .5 : 0; b.position.copy(f.p).addScaledVector(f.r, cos(a + q + t * .12) * R * (.45 + w * .55)).addScaledVector(f.u, max(.14, .3 + (sin(a + q) * .5 + .5) * (at > eso && at < sto ? 1.5 : .9) * w)); b.scale.setScalar(k * (.6 + w * .8)); b.rotation.set(t * .5 + a, t * .3 + a, 0);
    }));

    element('mouth', D + 7, 0, 0, null, {}); K.elements.get('mouth').top.y = 2.9;
    element('esophagus', D + 25.5, 0, 2.2, null);
    element('stomach', sto + 3.5, 0, 3.4, null);

    /* הקיבה: בריכת חומצה עם בועות */
    for (const q of [-1, 1]) { const w = mesh(new T.CircleGeometry(1, 48), clear('#d8e04a', .62, { emissive: '#8a9a10', emissiveIntensity: .35 }), 0, .17, 0, { r: [-PI / 2, 0, 0], s: [1.5, 8, 1], cast: false }); const o = group(w); put(o, sto + 12, q * 2.15, 0, { turn: 0 }); }
    K.motes({ n: 130, from: sto + 3, to: pyl - 3, color: '#eef58a', size: .11, wide: 3.1, high: 1.7, base: .1, move: [0, .35, 0], opacity: .7 });
    const acid = group([0, 1, 2, 3, 4].map(i => float(ball(.13 + i * .03, clear('#dcec3a', .8, { emissive: '#a8b810', emissiveIntensity: .5 }), (i - 2) * .27, sin(i * 2) * .25, cos(i) * .2), .1)));
    element('acid', sto + 10.5, -1.5, 1.05, acid);
    element('enzyme', sto + 14, 1.35, 1.25, float(group(K.enzyme(.42), (() => { const e = K.enzyme(.26); e.position.set(.75, .5, -.2); return e; })())));
    const pr = group(K.protein(.085, 26), (() => { const a = K.aminos(.1); a.position.set(.95, -.2, .1); return a; })()); K.spin(pr.children[0], .35); element('protein', sto + 21, -1.2, 1.2, float(pr));

    /* המעי הדק: סיסים לכל אורך הדופן */
    const villus = new T.LatheGeometry([[.001, .42], [.06, .38], [.085, .24], [.12, 0]].map(p => new T.Vector2(...p)).reverse(), 6), vm = new T.MeshStandardMaterial({ color: '#f0a08c', roughness: .35, envMapIntensity: 1.1, emissive: '#7a2a20', emissiveIntensity: .25 }), list = [];
    vm.onBeforeCompile = sh => { sh.uniforms.uTime = K.uniforms.time; sh.vertexShader = 'uniform float uTime;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nfloat q=uTime*1.5+instanceMatrix[3].x*2.+instanceMatrix[3].z*1.6;transformed.x+=sin(q)*.07*position.y;transformed.z+=cos(q)*.07*position.y;'); };
    for (let s = pyl + 2.2; s < ile - 1.2; s += .2) for (let j = 0; j < 30; j++) { const th = -PI / 2 + (j + (Math.round(s * 5) % 2) * .5) / 30 * 2 * PI + K.rnd() * .1; if (offFloor(th, .36) < .6) continue; const w = wall(r, s, th, 0); list.push({ ...w, scale: K.between(.75, 1.25), turn: K.rnd() * 6 }); }
    K.many(villus, list, { m: vm, shadow: false, part: 6 });

    /* פתחי הכבד והלבלב אל תחילת המעי */
    const gland = (kind, s, side, c, juice, o) => { const th = side > 0 ? .25 : PI - .25, w = wall(r, s, th, 0), hole = group(mesh(new T.TorusGeometry(.34, .13, 14, 30), wet('#e0766c')), mesh(new T.CircleGeometry(.3, 24), mat('#3a0f10', { roughness: 1 }), 0, 0, .01)); hole.position.copy(w.p).addScaledVector(w.up, .3); hole.quaternion.setFromUnitVectors(new V(0, 0, 1), w.up); add(hole, s);
      const beads = Array.from({ length: 20 }, () => { const b = small(.07, clear(juice, .88, { emissive: juice, emissiveIntensity: .25 })); add(b, s); return b; }), p0 = w.p.clone().addScaledVector(w.up, .35); live(hole, t => beads.forEach((b, i) => { const u = (t * .3 + i / 20) % 1; b.position.copy(p0).addScaledVector(w.up, u * .85); b.position.y -= u * u * 1.25; b.scale.setScalar(.05 + .05 * sin(u * PI)); }));
      element(kind, s + .6, side > 0 ? .5 : -1.1, side > 0 ? 1.75 : 1.5, float(o, .04)); };
    const liver = group(K.lump(.42, .06, 2, wet('#8c2f2a'), { s: [1.25, .72, .7] }), K.lump(.28, .05, 2, wet('#9a3830'), { x: -.42, y: .03, s: [1, .8, .8] }), ball(1, wet('#4f9a3c'), .08, -.3, .22, { s: [.1, .16, .1] }));
    gland('liver', pyl + 4.5, 1, '', '#8fb02a', liver);
    const pan = group(...[...Array(13).keys()].map(i => K.lump(.15 - i * .006, .12, 5, wet('#eebc7a'), { d: 3, x: -.5 + i * .09, y: sin(i * .55) * .06 })), pipe([[-.55, 0, .1], [0, .03, .13], [.55, 0, .08]], .025, wet('#fff0c8')));
    gland('pancreas', pyl + 8.5, -1, '', '#ffe9a8', pan);
    const lp = group(K.lipid(.05), (() => { const g = group([0, 1, 2].map(i => float(ball(.09, clear('#ffd23f', .85), i * .22 - .2, -.42 + sin(i * 2) * .05, .15), .04))); return g; })()); element('lipid', pyl + 16, 1.05, 1.35, float(lp));
    const st = group(K.starch(.075), (() => { const g = K.glucoses(.085); g.position.set(.1, -.38, .1); return g; })()); element('starch', pyl + 23, -1.05, 1.35, float(st));
    element('villi', pyl + 30.5, 0, 2.6, null);
    const vit = group(['#ff8a3a', '#6fc24a', '#ffd23f', '#c65ad0', '#4aa8e0'].map((c, i) => float(mesh(new T.CapsuleGeometry(.07, .16, 6, 14), wet(c), (i - 2) * .22, sin(i * 2.2) * .16, cos(i * 2) * .1, { r: [i, i * .6, .6] }), .06))); element('vitamins', pyl + 37.5, 1, 1.3, vit);
    const mn = group([K.water(.1), K.crystal(.15, '#dfe9ef'), K.crystal(.13, '#c9c2f2'), K.water(.085), K.crystal(.11, '#d98a5a')].map((o, i) => { o.position.set((i - 2) * .27, sin(i * 1.9) * .18, cos(i) * .1); return float(o, .05); })); element('minerals', pyl + 44.5, 1.05, 1.3, mn);
    /* חומרי המזון נספגים דרך הדופן אל הדם */
    K.motes({ n: 150, from: pyl + 5, to: ile - 2, color: '#ffe08a', size: .07, wide: 1.5, high: 2.6, base: .3, move: [0, .12, 0], opacity: .9, add: true });

    /* המעי הגס: המים נספגים והפסולת מתגבשת */
    element('colon', ile + 5, 0, 3.5, null);
    K.motes({ n: 90, from: ile + 1, to: rec, color: '#9fe0ff', size: .1, wide: 2.3, high: 3.4, base: .2, move: [0, .45, 0], opacity: .8 });
    for (let i = 0; i < 34; i++) { const s = ile + 3 + i * .95, k = along([[ile, .5], [rec, 1]], s); if (s > end - 1) break; put(K.lump(.26 + K.rnd() * .14, .1, 3, mat('#7a5230', { roughness: .9 }), { d: 3 }), s, (i % 2 ? 1 : -1) * K.between(.95, 1.35), .25 * k); }
    element('out', end - .6, 0, 2.7, null);
    K.exit(end - 30);

    /* אזור ההאכלה: לכל חיה המזון שלה */
    function feeding() {
      K.meadow(D);
      const A = K.animal, C = K.coat, shade = mesh(new T.CircleGeometry(1, 24), new T.MeshBasicMaterial({ color: '#2c3a1c', transparent: true, opacity: .28, depthWrite: false }), 0, .02, 0, { r: [-PI / 2, 0, 0], cast: false });
      const stand = (o, s, dx, turn, w = .45, l = .8) => { const q = shade.clone(); q.scale.set(w, l, 1); put(group(o, q), s, dx, 0, { turn }); K.keep(s, dx, 1.8); };
      const fill = (n, w, d, h, c) => K.group(Array.from({ length: n }, (_, i) => small(.045, mat(c[i % c.length], { roughness: 1 }), (K.rnd() - .5) * w, h + K.rnd() * .05, (K.rnd() - .5) * d)));
      const down = { Neck: [.5, 0, 0], Head: [.35, 0, 0] };
      const manger = group(K.prop('trough', .95), fill(150, 1.9, .55, .52, ['#d9c05a', '#b8a040', '#a8b858'])); put(manger, 9.5, 4.3, 0, { turn: PI / 2 }); K.keep(9.5, 4.3, 2);
      stand(A('cow', { rate: .6, pose: down }), 8.6, 6, PI / 2, .7, 1.4); stand(A('cow', { rate: .7, pose: down }), 10.7, 6, PI / 2, .7, 1.4); stand(A('goat', { rate: .8 }), 13.2, 5, -.6, .4, .8);
      for (const [s, d, h, t] of [[6.2, 5.2, 0, .3], [6.1, 6.2, 0, 0], [6.15, 5.7, .52, .15]]) put(K.prop('bale', 1), s, d, h, { turn: t });
      const bowl = c => { const g = group(K.cyl(.24, .14, wet(c), 0, .07, 0, { top: .3 })); for (let i = 0; i < 26; i++) g.add(small(.035, mat('#8a5a30', { roughness: 1 }), cos(i * 2.4) * .22 * Math.sqrt(i / 26), .15 + .07 * (1 - i / 26), sin(i * 2.4) * .22 * Math.sqrt(i / 26))); return g; };
      put(bowl('#3f8fd8'), 11.8, -2.7, 0); stand(A('dog', { scale: 1.1, rate: .8, tint: C('#b9783e'), pose: { Neck: [.35, 0, 0], Head: [.3, 0, 0] } }), 12.5, -3.2, 2.2);
      stand(A('farmer', { rate: .8 }), 4.6, -3.6, .7, .35, .35); for (const [s, d] of [[5.7, -4.3], [5.9, -5], [6.5, -4.6]]) put(K.prop('sack', 1.05), s, d, 0, { turn: s });
      put(fill(60, 1.3, .8, .02, ['#e8b84a', '#d9a040', '#f0d070']), 20.6, 3.4, 0); [[20.1, 2.9], [21, 3.9], [20.9, 2.7], [21.7, 3.3]].forEach(([s, d], i) => stand(A('hen', { scale: .95, rate: .7 + i * .1 }), s, d, i * 1.7, .22, .3));
      /* שולחן עם המזון שבתחנות */
      const wood = mat('#a87848', { roughness: .9 }), table = group(K.soft(1.9, .08, .8, .03, wood, 0, .78, 0)); for (const x of [-.82, .82]) for (const z of [-.3, .3]) table.add(K.box(.08, .78, .08, wood, x, .39, z));
      for (const [n, k, x, z] of [['bread', 1.9, -.66, .05], ['cheese', 1.8, -.2, .1], ['eggs', .7, .2, -.12], ['applefruit', 1.9, .5, .15], ['applefruit', 1.7, .72, -.05], ['carrot', 1.1, .34, .24]]) { const o = K.prop(n, k); o.position.set(x, .82, z); table.add(o); }
      put(table, 20.8, -3.1, 0, { turn: .5 }); K.keep(20.8, -3.1, 2);
      put(K.prop('apple'), 24, -8.5, 0); K.keep(24, -8.5, 3); put(K.prop('barn'), 15, 18, 0, { turn: -1 }); K.keep(15, 18, 8); for (let s = 4; s < 16; s += 2) put(K.prop('fence'), s, 8.2, 0, { turn: PI / 2 });
      const blades = K.plant({ blades: 6, h: .24, low: '#4f8a30', high: '#a4d058' }); K.plants(blades, 480, { from: 0, to: D, near: 1, far: 13 }); K.scatter('flower', 22, { from: 0, to: D, near: 1.3, far: 9 }); K.scatter('bush', 9, { from: 2, to: D - 6, near: 9, far: 20 }); K.scatter('oak', 6, { from: 0, to: D, near: 14, far: 32 }); K.scatter('oak2', 5, { from: 0, to: D, near: 14, far: 32 });
      K.height = null; K.dogFace(D);
    }
  }
};
