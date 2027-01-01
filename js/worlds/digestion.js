/* מערכת העיכול: מהפה, דרך הוושט, הקיבה, המעי הדק והמעי הגס, ועד פי הטבעת */
WORLD3D.digestion = {
  inside: true, rest: 5, ahead: 34, behind: 8, reach: 9.5,
  path: [[0, 0, 4], [0, 0, 0], [0, 0, -7], [0, -.3, -11], [.4, -1.8, -15], [1, -4, -20], [.6, -6, -25], [0, -6.6, -29], [-1.5, -6.7, -35], [-4, -6.7, -41], [-5.5, -6.5, -46], [-3.5, -6.6, -51], [1, -6.9, -54], [4.5, -7.2, -58], [4, -7.4, -63], [-.5, -7.6, -66.5], [-4, -7.8, -71], [-2.5, -8, -76], [2, -8.1, -80], [4.5, -8.1, -86], [3.5, -8, -93], [0, -8.2, -99], [0, -8.5, -106], [0, -8.5, -113], [0, -8.5, -119]],
  zones: [
    { s: 0, fog: '#a8585a', near: 5, far: 30, hemi: 1.3, sky: '#ffe6dc', ground: '#a04a4a', sun: 1.2, head: 7 },
    { s: 12, fog: '#4a1216', near: 3, far: 19, hemi: .55, sky: '#ffc9b8', ground: '#7a2424', sun: .25, head: 10 },
    { s: 33, fog: '#5c2a10', near: 5, far: 30, hemi: .6, sky: '#ffd9a8', ground: '#8a4a1a', sun: .3, head: 16 },
    { s: 55, fog: '#6a2a22', near: 4, far: 24, hemi: .75, sky: '#ffd9c8', ground: '#a8503c', sun: .3, head: 12 },
    { s: 97, fog: '#4e2018', near: 4, far: 24, hemi: .6, sky: '#ffd0b4', ground: '#7c3a26', sun: .3, head: 13 },
    { s: 124, fog: '#ffe9c8', near: 3, far: 26, hemi: 1.6, sky: '#fff6e0', ground: '#b08050', sun: 1, head: 8 }],
  build(K) {
    const { PI, sin, cos, max, min, abs } = Math, { along, smooth, tube, flesh, offFloor, wall, wet, clear, mat, ball, small, cone, pipe, group, mesh, col, element, put, add, live, float, fbm, T, V } = K, L = Trail.length;
    const S = z => { let a = 0, b = L; while (b - a > .05) { const m = (a + b) / 2; if (Trail.raw(m).z > z) a = m; else b = m; } return a; };   // המקום במסע לפי z
    const eso = S(-12.5), sto = S(-26), pyl = S(-45.5), ile = S(-81), rec = S(-103), end = S(-113);
    /* רדיוס החלל לאורך המערכת */
    const base = s => along([[3, 7], [4.6, 2.35], [9, 2.6], [eso - 1, 2.1], [eso + 1.5, 1.75], [sto - 1.6, 1.7], [sto + 3.5, 4.1], [pyl - 7, 3.9], [pyl - 2.5, 2.5], [pyl, 1.35], [pyl + 2, 2.2], [ile - 1, 2.15], [ile, 1.5], [ile + 1.6, 2.9], [rec - 1, 2.8], [rec + 1, 2.3], [end - 1.5, 1.9], [end, 1.3], [end + 2.4, 1.9], [end + 3.4, 6]], s);
    const r = (s, th) => {
      const q = offFloor(th, .42), R = base(s); let k = 0;
      if (s < eso) k = .05 * sin(s * 5) * smooth(.2, .9, sin(th)) * smooth(4.5, 6, s) * smooth(eso, eso - 3, s);                                  // קמטי החך
      if (s > eso - 1 && s < sto) k += .13 * sin(th * 9 + sin(s * .8)) * smooth(eso - 1, eso + 1.5, s) * smooth(sto, sto - 1.5, s) * q;            // קפלים לאורך הוושט
      if (s > sto && s < pyl) k += (.2 * (abs(sin(th * 7 + 1.7 * sin(s * .55) + fbm(th * 2, s * .3) * 3)) - .5)) * smooth(sto, sto + 3, s) * smooth(pyl, pyl - 2, s) * q;   // קפלי הקיבה
      if (s > pyl && s < ile) k += -.16 * max(0, sin(s * 2.4 + sin(th) * .35)) ** 4 * smooth(pyl, pyl + 2, s) * q;                               // קפלים עגולים במעי הדק
      if (s > ile && s < rec) { const seg = abs(sin((s - ile) * 1.05)); k += (.16 * seg ** .6 - .13 - .07 * max(0, cos(th * 3 - PI / 2)) ** 14) * smooth(ile, ile + 2, s) * smooth(rec, rec - 2, s) * q; }  // שקעים ורצועות במעי הגס
      if (s > rec && s < end + 2) k += .1 * sin(th * 8) * smooth(rec, rec + 2, s) * q;
      return R * (1 + k);
    };
    const C = ['#e8a08c', '#e58a80', '#d9706c', '#c9605a', '#d8765a', '#e0856c', '#e89a86', '#d98a72', '#c97862', '#e0a088'].map(col), at = [0, 6, eso, sto - 1, sto + 4, pyl, pyl + 3, ile + 1, rec, end + 2];
    const tones = at.map((s, i) => [s, C[i]]), dark = col('#8a2f34'), pale = col('#ffd9c8');
    const color = (s, th, q, c) => { K.alongColor(tones, s, c); const n = fbm(th * 3 + s, s * 1.3), d = (q / base(s) - 1) * 3; c.lerp(dark, min(.55, max(0, d + .12 + (n - .5) * .5))); c.lerp(pale, min(.4, max(0, -d * 1.3))); const v = fbm(th * 8 + 3, s * 4); if (v > .62) c.lerp(dark, (v - .62) * 1.6); };
    tube({ from: 3, to: eso, r, color, material: flesh({ rim: '#ff8f80' }) });
    tube({ from: eso, to: sto, r, color, material: flesh({ wave: -.3, freq: .9, speed: 1.9, rim: '#ff6a5a' }) });                 // גלי שרירים שדוחפים את המזון
    tube({ from: sto, to: pyl, r, color, ds: .28, around: 84, material: flesh({ wave: -.16, freq: .5, speed: 1, rim: '#ffb060', rough: .28 }) });
    tube({ from: pyl, to: ile, r, color, material: flesh({ wave: -.1, freq: 1.1, speed: 1.4, rim: '#ff9a84' }) });
    tube({ from: ile, to: end + 3.4, r, color, material: flesh({ wave: -.08, freq: .7, speed: 1, rim: '#ff9a74' }) });
    K.trail({ style: 'fold', width: .85, from: 0, to: end + 2, tint: [[0, '#ffd2c4'], [sto, '#ffb7a2'], [sto + 5, '#ffd08a'], [pyl + 2, '#ffc4b0'], [ile, '#e8b090'], [end, '#ffdcb4']], flow: .12, glow: .25, opacity: .8 });

    /* הפה: שיניים, לשון וענבל */
    K.mouth(eso, r);
    K.motes({ n: 70, from: 4, to: eso, color: '#dff4ff', size: .07, wide: 1.7, high: 2.6, move: [0, -.3, 0], opacity: .75 });

    /* גוש המזון שהולך לפנינו ומתפרק: בפה חתיכות, בקיבה דייסה, ובמעי כבר מולקולות */
    const bits = ['#d9a04a', '#c2673a', '#7fae4a', '#e8d9a8', '#b8552f'], food = [];
    for (let i = 0; i < 46; i++) { const b = K.lump(.5, .16, 3, mat(bits[i % 5], { roughness: .85 }), { d: 2 }); food.push([b, K.rnd() * 6.3, K.rnd(), K.rnd()]); K.both.add(b); }
    K.each((t, dt, s) => food.forEach(([b, a, u, w], i) => {
      const at = s + 3.2 + u * 5, k = along([[0, .34], [6, .3], [eso, .2], [sto, .2], [pyl, .1], [pyl + 9, .03], [ile - 4, 0]], at); b.visible = k > .012 && at < ile; if (!b.visible) return;
      const f = Trail.frame(at), R = base(at) * (at < sto ? .45 : .62), q = at > sto && at < pyl ? sin(t * .7 + a) * .5 : 0; b.position.copy(f.p).addScaledVector(f.r, cos(a + q + t * .12) * R * (.45 + w * .55)).addScaledVector(f.u, max(.14, .3 + (sin(a + q) * .5 + .5) * (at > eso && at < sto ? 1.5 : .9) * w)); b.scale.setScalar(k * (.6 + w * .8)); b.rotation.set(t * .5 + a, t * .3 + a, 0);
    }));

    element('mouth', 7, 0, 0, null, {}); K.elements.get('mouth').top.y = 2.9;
    element('esophagus', (eso + sto) / 2, 0, 2.2, null);
    element('stomach', sto + 3.5, 0, 3.4, null);

    /* הקיבה: בריכת חומצה עם בועות */
    for (const q of [-1, 1]) { const w = mesh(new T.CircleGeometry(1, 48), clear('#d8e04a', .62, { emissive: '#8a9a10', emissiveIntensity: .35 }), 0, .17, 0, { r: [-PI / 2, 0, 0], s: [1.6, 6.5, 1], cast: false }); const o = group(w); put(o, sto + 10, q * 2.15, 0, { turn: 0 }); }
    K.motes({ n: 130, from: sto + 3, to: pyl - 3, color: '#eef58a', size: .11, wide: 3.1, high: 1.7, base: .1, move: [0, .35, 0], opacity: .7 });
    const acid = group([0, 1, 2, 3, 4].map(i => float(ball(.13 + i * .03, clear('#dcec3a', .8, { emissive: '#a8b810', emissiveIntensity: .5 }), (i - 2) * .27, sin(i * 2) * .25, cos(i) * .2), .1)));
    element('acid', sto + 8, -1.5, 1.05, acid);
    element('enzyme', sto + 12, 1.35, 1.25, float(group(K.enzyme(.42), (() => { const e = K.enzyme(.26); e.position.set(.75, .5, -.2); return e; })())));
    const pr = group(K.protein(.085, 26), (() => { const a = K.aminos(.1); a.position.set(.95, -.2, .1); return a; })()); K.spin(pr.children[0], .35); element('protein', sto + 16.5, -1.2, 1.2, float(pr));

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
    const lp = group(K.lipid(.05), (() => { const g = group([0, 1, 2].map(i => float(ball(.09, clear('#ffd23f', .85), i * .22 - .2, -.42 + sin(i * 2) * .05, .15), .04))); return g; })()); element('lipid', pyl + 12.5, 1.05, 1.35, float(lp));
    const st = group(K.starch(.075), (() => { const g = K.glucoses(.085); g.position.set(.1, -.38, .1); return g; })()); element('starch', pyl + 16.5, -1.05, 1.35, float(st));
    const vit = group(['#ff8a3a', '#6fc24a', '#ffd23f', '#c65ad0', '#4aa8e0'].map((c, i) => float(mesh(new T.CapsuleGeometry(.07, .16, 6, 14), wet(c), (i - 2) * .22, sin(i * 2.2) * .16, cos(i * 2) * .1, { r: [i, i * .6, .6] }), .06))); element('vitamins', pyl + 20.5, 1, 1.3, vit);
    element('villi', pyl + 25, 0, 2.6, null);
    const mn = group([K.water(.1), K.crystal(.15, '#dfe9ef'), K.crystal(.13, '#c9c2f2'), K.water(.085), K.crystal(.11, '#d98a5a')].map((o, i) => { o.position.set((i - 2) * .27, sin(i * 1.9) * .18, cos(i) * .1); return float(o, .05); })); element('minerals', pyl + 29.5, 1.05, 1.3, mn);
    /* חומרי המזון נספגים דרך הדופן אל הדם */
    K.motes({ n: 150, from: pyl + 5, to: ile - 2, color: '#ffe08a', size: .07, wide: 1.5, high: 2.6, base: .3, move: [0, .12, 0], opacity: .9, add: true });

    /* המעי הגס: המים נספגים והפסולת מתגבשת */
    element('colon', ile + 9, 0, 3.5, null);
    K.motes({ n: 90, from: ile + 1, to: rec, color: '#9fe0ff', size: .1, wide: 2.3, high: 3.4, base: .2, move: [0, .45, 0], opacity: .8 });
    for (let i = 0; i < 22; i++) { const s = ile + 3 + i * .95, k = along([[ile, .5], [rec, 1]], s); if (s > end - 1) break; put(K.lump(.26 + K.rnd() * .14, .1, 3, mat('#7a5230', { roughness: .9 }), { d: 3 }), s, (i % 2 ? 1 : -1) * K.between(.95, 1.35), .25 * k); }
    element('out', end - .6, 0, 2.7, null);
    K.exit(end - 30);
  }
};
