/* מערכת הנשימה: מהנחיר, דרך קנה הנשימה והסמפונות אל הנאדיות, ומשם על כדורית דם אל תאי הגוף ובחזרה */
WORLD3D.breathing = {
  inside: true, ahead: 34, behind: 8, reach: 9.5, rest: 6.5,
  mirror: { at: 41.35, ask: 'הקנה מתפצל לריאה ימנית ולריאה שמאלית.' },
  path: [[0, 0, 4], [0, 0, 0], [0, .3, -6], [0, .2, -11], [0, -1.5, -15], [0, -3.4, -19], [0, -4, -23], [0, -4, -29], [0, -4, -34], [0, -4, -36.5], [0, -4, -38.5], [2.2, -4.2, -42], [5, -4.4, -46], [6.6, -4.5, -50], [7.2, -4.5, -55], [7.2, -4.5, -61], [7, -4.6, -66], [5, -5, -70], [1, -5.4, -74], [-2.5, -5.6, -79], [-3, -5.6, -85], [-1, -5.6, -91], [2, -5.2, -96], [3, -4.6, -101], [2, -4.4, -106], [1, -4.4, -112], [1, -4.4, -119], [1, -4.4, -125]],
  zones: [
    { s: 0, fog: '#9fc4d6', near: 5, far: 26, hemi: 1.5, sky: '#eaf7ff', ground: '#6a5a5a', sun: 1.2, head: 6 },
    { s: 12, fog: '#7a3038', near: 4, far: 24, hemi: .8, sky: '#ffe0da', ground: '#9a4a4a', sun: .3, head: 12 },
    { s: 30, fog: '#8a5058', near: 5, far: 28, hemi: .85, sky: '#fff0ee', ground: '#a8686a', sun: .35, head: 12 },
    { s: 58, fog: '#a8606e', near: 5, far: 26, hemi: 1, sky: '#fff0f2', ground: '#b87080', sun: .4, head: 14 },
    { s: 74, fog: '#5c0a14', near: 4, far: 22, hemi: .75, sky: '#ffc4b8', ground: '#8a1a24', sun: .3, head: 12 },
    { s: 92, fog: '#6a2634', near: 5, far: 26, hemi: .85, sky: '#ffd6c4', ground: '#8a3a4a', sun: .35, head: 13 },
    { s: 108, fog: '#2c0f2c', near: 4, far: 22, hemi: .8, sky: '#d8c4ff', ground: '#5a1a3a', sun: .3, head: 12 },
    { s: 118, fog: '#a8707c', near: 5, far: 26, hemi: 1, sky: '#fff0f2', ground: '#b87080', sun: .4, head: 13 },
    { s: 140, fog: '#dff2ff', near: 4, far: 26, hemi: 1.6, sky: '#fff', ground: '#8aa', sun: 1, head: 6 }],
  build(K) {
    const { PI, sin, cos, max, min, abs, hypot } = Math, { along, smooth, tube, flesh, offFloor, wall, wet, clear, small, group, mesh, col, element, put, add, live, float, fbm, T, V } = K, L = Trail.length, F = Trail.mirror.at;
    const lar = 24, sac = F + 13.5, cap = sac + 11.5, tis = cap + 9, vein = tis + 17, back = L - 15;
    const base = s => along([[3, 7], [4.4, 1.75], [7, 2.2], [14, 2.35], [lar - 2, 1.9], [lar, 1.55], [lar + 2, 2.2], [F - 3, 2.2], [F, 2.35], [F + 5, 1.95], [sac - 2, 1.65], [sac + 1.5, 3.5], [cap - 2, 3.4], [cap, 1.85], [tis, 2.1], [vein, 2], [back - 1, 1.9], [back + 1.5, 3.4], [back + 7, 3.2], [back + 9, 2.2], [L, 3]], s);
    /* תאים עגולים צפופים: המרחק לשני המרכזים הקרובים */
    const cells = (th, s) => { const n = 9, u = (th + PI / 2) / (2 * PI) * n, v = s * .62; let a = 9, b = 9; for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) { const x = Math.floor(u) + i, y = Math.floor(v) + j, wx = ((x % n) + n) % n, h = fract(sin(wx * 12.9 + y * 78.2) * 4375.5), k = fract(sin(wx * 39.3 + y * 11.1) * 2375.5), d = hypot(x + .5 + (h - .5) * .5 - u, y + .5 + (k - .5) * .5 - v); if (d < a) { b = a; a = d; } else if (d < b) b = d; } return [a, b]; };
    const fract = x => x - Math.floor(x), airy = s => smooth(sac - .5, sac + 1.5, s) * smooth(cap - .8, cap - 2.5, s) + smooth(back - .2, back + 1.5, s) * smooth(back + 8.5, back + 6.5, s);
    const ringAt = s => smooth(-.15, .35, sin(s * 5.2)), rings = s => smooth(lar + 1.5, lar + 2.5, s) * smooth(sac - 2, sac - 6, s);
    const r = (s, th) => {
      const q = offFloor(th, .42), R = base(s); let k = 0;
      if (s > 5 && s < 19) { const w = smooth(5, 8, s) * smooth(19, 15, s), y = sin(th), x = abs(cos(th)); for (const [h, a] of [[-.15, .34], [.32, .36], [.7, .24]]) k -= a * Math.exp(-(((y - h) / .13) ** 2)) * smooth(.3, .7, x) * w; }       // קונכיות האף
      if (abs(s - lar) < 1.4) k -= .34 * smooth(.35, .8, abs(cos(th))) * Math.exp(-(((s - lar) / .5) ** 2)) * smooth(-.9, .2, sin(th));                                                                                                       // מיתרי הקול
      const c = rings(s); if (c) k += c * q * (ringAt(s) * -.045 * smooth(.95, .75, sin(th)));                                                                                                                               // טבעות סחוס פתוחות מלמעלה
      const a = airy(s); if (a) { const [d] = cells(th, s); k += a * q * (.2 - .36 * min(1, d) ** 2 * 1.6); }
      return R * (1 + k);
    };
    const keys = [[0, '#3a2c30'], [3.6, '#3a2c30'], [5.4, '#c97a78'], [9, '#e08a86'], [lar, '#e8a29a'], [lar + 3, '#e89c98'], [F, '#eaa29e'], [sac, '#f0aaaa'], [cap - 1, '#f2b0b2'], [cap + 1, '#b8202e'], [tis, '#c23a40'], [vein - 3, '#b03a4c'], [vein + 2, '#7a1c48'], [back - 1, '#8a2450'], [back + 1, '#f0aaaa'], [L, '#f2c0b8']].map(([s, c]) => [s, col(c)]), white = col('#f7ece8'), red = col('#c21f30'), blue = col('#4a5fc0'), dark = col('#8a3038');
    const color = (s, th, q, c) => { K.alongColor(keys, s, c); const n = fbm(th * 3, s * 1.2); c.lerp(dark, max(0, (n - .55)) * .9 * smooth(5, 8, s)); const g = rings(s); if (g) c.lerp(white, g * ringAt(s) * .75 * smooth(.95, .75, sin(th)) * offFloor(th)); const a = airy(s); if (a) { const [d, e] = cells(th, s), w = smooth(.2, .03, e - d) * a * offFloor(th, .3); c.lerp(fbm(th * 2, s * .5) > .5 ? red : blue, w * .85); } };
    /* בפיצול: כל סמפון נחתך במקום שבו הוא בתוך השני, וכך נוצר ביניהם הרכס שבאמצע */
    const inner = []; for (let s = F; s < F + 9; s += .25) { const p = Trail.raw(s); p.x *= -1; p.y += base(s) - .02; inner.push([p, base(s)]); }
    const split = p => { let d = 9; for (const [c, R] of inner) d = min(d, p.distanceTo(c) - R * .93); return d; };
    const f1 = () => flesh({ rim: '#ffb0a8', rimK: .3 });
    tube({ from: 3, to: F, r, color, material: f1(), ds: .16, around: 72 });
    tube({ from: F, to: sac, r, color, material: f1(), ds: .16, split: (p, s) => s < F + 9 ? split(p) : 1 });
    tube({ from: F, to: F + 9, r, color, material: f1(), ds: .18, parent: K.other, split });
    tube({ from: sac, to: cap, r, color, material: flesh({ rim: '#ffd0d4', rimK: .45, wave: .12, freq: .1, speed: 1.4 }), ds: .1, around: 120 });
    tube({ from: cap, to: tis, r, color, material: flesh({ rim: '#ff5a50', wave: .07, freq: .5, speed: 3 }) });
    tube({ from: tis, to: vein, r, color, material: flesh({ rim: '#ff9a88', opacity: .42, wave: .05, freq: .5, speed: 3 }) });
    tube({ from: vein, to: back, r, color, material: flesh({ rim: '#c060ff', wave: .06, freq: .5, speed: 2.4 }) });
    tube({ from: back, to: L, r, color, material: flesh({ rim: '#ffd0d4', rimK: .45 }), ds: .12, around: 110 });
    K.trail({ style: 'flow', width: .8, to: cap - .5, tint: [[0, '#dff4ff'], [30, '#fff'], [sac, '#ffe4e8']], flow: .5, glow: .35, opacity: .6 });
    K.trail({ style: 'flow', width: .8, from: back, to: L, flow: .5, glow: .35, opacity: .6 });

    /* שערות האף */
    const hair = new T.ConeGeometry(.016, .75, 4).translate(0, .36, 0), hairs = []; for (let i = 0; i < 90; i++) { const s = K.between(4.3, 6), th = K.rnd() * 6.28; if (offFloor(th, .3) < .8) continue; hairs.push({ ...wall(r, s, th), turn: 0, scale: K.between(.6, 1.2) }); } K.many(hair, hairs, { m: K.mat('#2b1d1a', { roughness: .9 }), shadow: false });
    K.motes({ n: 110, from: 3, to: cap - 1, color: '#bfe8ff', size: .09, wide: 1.6, high: 3, base: .3, move: [0, .05, 0], flow: 1.6, opacity: .85 });
    /* מולקולות חמצן שנכנסות, ופחמן דו-חמצני שיוצא */
    const gas = (make, from, to, n, sp, w = 1.25) => { for (let i = 0; i < n; i++) K.drift(make(), { from, to, dx: (i % 2 ? 1 : -1) * K.between(.6, w), dy: K.between(.8, 2.4), speed: sp * K.between(.7, 1.2), phase: i / n }); };
    gas(() => K.oxygen(.1), 5, F, 11, 1.7); gas(() => K.oxygen(.1), F, cap - 1, 10, 1.3); gas(() => K.co2(.085), 8, F, 6, -1.1); gas(() => K.co2(.085), F, cap - 1, 7, -.9);

    element('nose', 5.4, 0, 2.7, null);
    element('oxygen', 11, .95, 1.5, float(K.oxygen(.24)));
    element('trachea', 31, 0, 3.3, null);
    const lungs = K.chest(1); element('lungs', F - 2.2, -1.15, 1.45, lungs, { scale: .95 });
    element('inhale', F + 7.5, .95, 1.35, K.chest(1), { scale: .8 });
    element('alveoli', sac + 5, 0, 4, null);

    /* חילוף הגזים: נאדית ולידה נימית דם, חמצן נכנס ופחמן דו-חמצני יוצא */
    const ex = group(mesh(new T.SphereGeometry(.5, 32, 20, 0, PI * 2, .5, PI), clear('#ffd9dc', .5, { side: T.DoubleSide, depthWrite: true }), 0, .3, 0), K.pipe([[-.8, -.28, .2], [-.4, -.36, .22], [0, -.38, .22], [.4, -.36, .22], [.8, -.28, .2]], .14, clear('#c21f30', .6)));
    const o2 = K.oxygen(.055), co = K.co2(.05), rc = [0, 1, 2].map(() => K.redCell(.11)); ex.add(K.free(o2), K.free(co), ...K.free(rc)); live(ex, t => { const u = t * .4 % 1; o2.position.set(-.18, .3 - u * .62, .2); co.position.set(.2, -.34 + u * .75, .2); rc.forEach((c, i) => { const k = (t * .2 + i / 3) % 1; c.position.set(-.75 + k * 1.5, -.3 - sin(k * PI) * .08, .24); c.rotation.x = t + i; }); });
    element('exchange', cap - 2.6, -1.25, 1.25, ex);

    /* רוכבים על כדורית דם אדומה */
    const ride = group(K.redCell(1.15)), load = [0, 1, 2, 3].map(i => { const o = K.oxygen(.085); o.position.set(cos(i * PI / 2 + .8) * .72, .36, sin(i * PI / 2 + .8) * .72); ride.add(K.free(o)); return o; }); K.both.add(ride);
    const skin = ride.children[0].material = ride.children[0].material.clone(), bright = col('#e0222e'), dull = col('#8a1a3c');
    K.each((t, dt, s) => { ride.visible = s > cap - 1.5 && s < back + .5; if (!ride.visible) return; ride.position.copy(Trail.at(s)); ride.position.y += .02 - max(0, cap - s) * .3 - max(0, s - back) * .6; ride.rotation.y = t * .12; ride.rotation.z = sin(t * .9) * .03; skin.color.copy(bright).lerp(dull, smooth(tis + 2, vein - 3, s)); load.forEach((o, i) => { const k = smooth(tis + 2 + i * 2.2, tis + 5 + i * 2.2, s); o.visible = k < 1; o.position.y = .36 + k * 1.6; o.position.x = cos(i * PI / 2 + .8) * (.72 + k * 2.4); }); });
    const flock = (from, to, n, c) => { for (let i = 0; i < n; i++) { const o = K.redCell(K.between(.34, .46), c); o.rotation.set(K.rnd() * 6, K.rnd() * 6, 0); K.drift(o, { from, to, dx: (i % 2 ? 1 : -1) * K.between(.75, 1.25), dy: K.between(.5, 2.8), speed: K.between(.5, 1.1), phase: i / n, tumble: .7 }); } };
    flock(cap, tis + 9, 22, '#dc2430'); flock(tis + 7, back, 24, '#8e2040');
    element('redcell', cap + 4.5, 1.15, 1.35, float(K.redCell(.5), .08)); K.elements.get('redcell').obj.rotation.x = 1;

    /* תאי הגוף סביב הנימית: החמצן יוצא אליהם */
    for (let s = tis + 1, i = 0; s < vein; s += 1.9, i++) for (const q of [-1, 1]) for (const y of [.2, 2.7]) put(K.bodyCell(1.25), s + K.rnd(), q * (3.5 + K.rnd() * .6), y + K.rnd() * .5);
    element('bodycell', tis + 7, -1.35, 1.4, float(K.bodyCell(.55)));
    K.motes({ n: 90, from: tis, to: vein - 4, color: '#ff7a6a', size: .1, wide: 3, high: 3, move: [0, .1, 0], opacity: .9 });
    for (let i = 0; i < 9; i++) K.drift(K.co2(.08), { from: tis + 8, to: back, dx: (i % 2 ? 1 : -1) * K.between(.7, 1.2), dy: K.between(.9, 2.3), speed: .9, phase: i / 9 });
    element('co2', vein - .5, 1.15, 1.4, float(K.co2(.19)));
    gas(() => K.co2(.095), back, L, 9, 1.5);
    element('exhale', back + 6.5, -1.2, 1.4, K.chest(-1), { scale: .95 });
    K.exit(back);
  }
};
