/* הדגמים שעל הבמה בתחנות של מערכת החיסון. המרכז של כל דגם הוא 0,0,0, הבמה ב-0.95 מטרים מתחתיו, והרוחב עד 2.4 מטרים */
STAGE3D.immune = (() => {
  const { sin, cos, PI, abs, min } = Math, T = THREE, V = T.Vector3, FLOOR = -.95;
  const at = (o, x = 0, y = 0, z = 0) => { o.position.set(x, y, z); return o; };
  const life = u => min(1, u * 6) * min(1, (1 - u) * 5) + .001;
  /* וירוס שנוגדנים נצמדו אליו מכל הצדדים */
  const locked = (K, r, n = 4) => K.group(K.virus(r), Array.from({ length: n }, (_, i) => { const a = K.antibody(r * 1.2), h = new T.Group(); a.rotation.z = PI; a.position.y = r * 2.5; h.add(a); h.rotation.z = i * 2 * PI / n + .6; return h; }));
  const infected = (K, r) => { const g = K.bodyCell(r, true); for (let i = 0; i < 5; i++) g.add(at(K.virus(r * .14), cos(i * 1.3) * r * .5, sin(i * 1.3) * r * .5, r * .45)); return g; };
  /* מזרק אלכסוני, ומהמחט יוצא מה שמזריקים */
  const shot = (K, c, make, { x = 0, y = 0, k = 1.3, side = 1, n = 7, far = .9 } = {}) => {
    const g = K.syringe(c, k); g.rotation.z = side * -.75; const h = new T.Group(); h.add(g); g.position.set(x, y, 0); const tip = new V(0, -.9 * k, 0).applyEuler(g.rotation).add(g.position);
    const bits = Array.from({ length: n }, () => K.free(make())); h.add(...bits);
    return K.live(h, t => bits.forEach((o, i) => { const u = (t * .22 + i / n) % 1; o.position.set(tip.x - side * u * far + sin(i * 2) * u * .25, tip.y - u * .3 + cos(i * 3) * u * .25, sin(i * 4) * u * .3); o.scale.setScalar(life(u)); }));
  };
  const dog = (K, x, turn, o = {}) => { const d = K.animal('dog', { scale: 1.15, rate: .8, ...o }), g = K.group(d); K.free(d); d.rotation.y = turn; return at(g, x, FLOOR, .1); };
  /* "זכוכית מגדלת" שמראה מה יש בגוף */
  const lens = (K, x, y, n, r = .36) => { const g = K.group(K.ball(r, K.clear('#fff1e4', .4)), K.ring(r * 1.03, .035, K.mat('#17352c'), 0, 0, 0)); for (let i = 0; i < n; i++) g.add(K.float(at(K.virus(r * .17), cos(i * 2.4) * r * .6 * Math.sqrt((i + .6) / n), sin(i * 2.4) * r * .6 * Math.sqrt((i + .6) / n), r * .5), .03)); return at(g, x, y, .55); };

  /* גלי חום עולים */
  const heat = (K, x, y) => K.group([0, 1, 2].map(i => { const a = K.arrow('#ff8a2e', .2, .028); a.position.set(x + (i - 1) * .24, y, .15); return K.float(a, .07, 2); }));
  /* סליל של דנ״א. bad: אחד הזוגות פגום */
  const helix = (K, h, bad) => { const g = new T.Group(), c = ['#ff8f5a', '#5ab8ff', '#7ddc7a', '#ffd45e'].map(x => K.wet(x)), p = [[], []], n = 16; for (let i = 0; i <= n; i++) [0, PI].forEach((k, j) => p[j].push([cos(i * .55 + k) * .26, (i / n - .5) * h, sin(i * .55 + k) * .26])); for (let i = 0; i <= n; i++) { const a = p[0][i], b = p[1][i], m = a.map((v, k) => (v + b[k]) / 2), x = bad && i === 11; g.add(K.link(a, m, x ? .045 : .024, x ? K.glow('#ff2a1a', 1) : c[i % 4]), K.link(m, b, x ? .045 : .024, x ? K.glow('#ff2a1a', 1) : c[i % 4 ^ 1])); } g.add(K.pipe(p[0], .04, K.wet('#ff5f8f')), K.pipe(p[1], .04, K.wet('#a070ff'))); return K.spin(g, .5); };
  const tick = (K, k) => { const b = K.wet('#7a4030', { roughness: .4 }), d = K.mat('#3a1f16'), g = K.group(K.ball(1, b, 0, .42, -.12, { s: [.42, .27, .52] }), K.ball(1, K.mat('#4a271b'), 0, .5, .2, { s: [.27, .15, .22] }), K.ball(1, d, 0, .4, .46, { s: [.1, .07, .14] }), K.link([0, .38, .5], [0, .22, .66], .03, d)); for (const q of [-1, 1]) for (let i = 0; i < 4; i++) { const z = .3 - i * .17; g.add(K.pipe([[q * .24, .38, z], [q * .55, .6, z + .1 - i * .06], [q * .78, .3, z + .18 - i * .14], [q * .85, .02, z + .22 - i * .17]], .035, d)); } g.scale.setScalar(k); g.rotation.y = .6; return K.group(g); };
  /* נגיף הכלבת בצורת קליע */
  const bullet = K => { const g = K.group(K.mesh(new T.CapsuleGeometry(.05, .12, 8, 14), K.wet('#8e4bc4')), K.cyl(.05, .07, K.wet('#8e4bc4'), 0, -.075, 0)); for (let i = 0; i < 22; i++) { const a = i * 2.4, y = -.09 + i * .009; g.add(K.link([cos(a) * .05, y, sin(a) * .05], [cos(a) * .072, y, sin(a) * .072], .005, K.mat('#f06c9a'))); } return g; };
  /* עמודות לאורך הזמן, מימין לשמאל. quiet: טווח של עמודות רגועות */
  const bars = (K, list, color, mid, half) => { const g = K.group(), w = half * 2 / list.length; list.forEach((y, i) => g.add(K.soft(w * .78, y, .2, min(.03, y * .4), K.wet(color(y, i), { roughness: .5 }), mid + half - w * (i + .5), FLOOR + .03 + y / 2, 0))); g.add(K.link([mid - half - .08, FLOOR + .02, 0], [mid + half + .05, FLOOR + .02, 0], .016, K.mat('#31444d'))); return g; };
  const course = (K, label, list, words, k = 1, mid = 0, quiet = null) => { const half = k === 1 ? .98 : .44, m = k === 1 ? 0 : mid; return K.group(bars(K, list, (y, i) => quiet && i >= quiet[0] && i <= quiet[1] ? '#2aa889' : y > .9 ? '#e0322f' : y > .2 ? '#f2a33a' : '#2aa889', m, half), words.map(([t, x, y]) => label(t, x, y)), k === 1 ? label('עוצמת התסמינים', 0, 1.06, .5, .17) : null); };
  const response = (K, label, list, word, c) => { const g = K.group(bars(K, list, () => c, -.1, .88), at(K.float(K.virus(.15)), .98, -.35, .1)); list.forEach((y, i) => { if (y > .35 && i % 2) g.add(at(K.float(K.antibody(.11)), .78 - .22 * (i + .5), FLOOR + y + .25, .05)); }); g.add(label(word, .1, list[2] > 1 ? .98 : .45), label('אנטיגן', .92, -.02, .5, .17)); return g; };
  /* נקודות הדבקה שמתפשטות */
  const spread = (K, g, pts) => { const r = pts.map(p => { const o = K.free(K.small(.05, K.glow('#ff2a1a', .8), ...p)); g.add(o); return o; }); K.live(g.children[0], t => { const n = (t * 4) % (pts.length + 8); r.forEach((o, i) => o.scale.setScalar(.05 * min(1, Math.max(.001, n - i)))); }); K.free(g.children[0]); };

  return {
    /* מהי מחלה */
    ill(K) { const g = K.group(at(K.lying(1.25), -.05, FLOOR, .1)), m = K.thermometer(.85, '#e0322f', 1.3); m.scale.setScalar(.78); g.add(at(m, .78, FLOOR, -.3), K.soft(1.7, .09, 1, .04, K.mat('#8fb0d0', { roughness: 1 }), 0, FLOOR + .03, .1)); return g; },
    signs: (K, label) => K.group(at(K.lying(.85), -.56, FLOOR, .2), dog(K, .58, -.5, { scale: .85, rate: 2, pose: { Jaw: [.4, 0, 0], Neck: [-.1, 0, 0] } }), heat(K, -.6, -.3), label('בגוף: חום וחולשה', -.5, .62, .5, .17), label('בנפש: עצבנות', .55, .3, .5, .17)),
    inner: (K, label) => K.group(at(K.bodyCell(.5), -.58, .05), at(helix(K, 1.5, true), .55, 0), label('תא', -.58, -.68), label('גן פגום', .55, .98)),
    outer: (K, label) => K.group(at(K.float(K.bacterium(.19)), -.62, .42), at(K.float(K.virus(.27)), .6, .42), at(tick(K, .62), 0, -.82, .2), label('חיידק', -.62, .9), label('נגיף', .6, .98), label('טפיל', 0, -.12)),
    trauma(K, label) {
      const block = x => K.group(K.soft(.9, .16, .8, .05, K.wet('#f2c2a0', { roughness: .6 }), x, -.3, 0), K.soft(.9, .4, .8, .05, K.wet('#e8958a', { roughness: .6 }), x, -.58, 0)), g = K.group(block(-.56), block(.56));
      g.add(K.pipe([[.3, -.2, .05], [.45, -.19, .14], [.6, -.2, .02], [.82, -.2, .12]], .045, K.wet('#a8101c')), K.lump(.15, .12, 4, K.wet('#a8101c'), { x: .56, y: -.34, z: .36, s: [.9, 1.15, .5] })); const hit = K.free(K.cone(.1, .5, K.mat('#aeb9c0', { metalness: .6, roughness: .3 }), .56, .2, .08, { r: [PI, 0, 0] })); g.add(hit); K.live(hit, t => { hit.position.y = .12 + abs(sin(t * 2.2)) * .45; });
      for (let i = 0; i < 7; i++) { const b = K.free(K.bacterium(.05)); g.add(b); K.live(b, t => { const u = (t * .12) % 1; b.position.set(-.9 + (i * .37 % .72), -.45 - (i % 3) * .13, .43); b.scale.setScalar(i / 7 < u ? min(1, (u - i / 7) * 7) + .001 : .001); }); }
      return K.group(g, label('טראומה: ברגע', .56, .92, .5, .17), label('מחלה: עם הזמן', -.56, .3, .5, .17));
    },

    /* גורמי המחלה */
    germ(K) { const two = [K.bacterium(.2), K.bacterium(.2)], g = K.group(two.map(b => K.free(b))); K.live(g, t => { const u = .5 - .5 * Math.cos(t * .8); two[0].position.set(-.16 - u * .36, .12 + u * .22, 0); two[1].position.set(.16 + u * .36, -.02 - u * .22, 0); }); return g; },
    germvirus(K, label) { const c = K.bodyCell(.56, true), bits = Array.from({ length: 6 }, () => K.free(K.virus(.085))); const g = K.group(at(c, .35, -.1), at(K.virus(.3), -.68, .42), bits, label('תא חי', .35, -.84), label('נגיף', -.68, .96)); K.live(g, t => bits.forEach((b, i) => { const u = (t * .2 + i / 6) % 1, a = i * 2.4; b.position.set(.35 + cos(a) * .36 * min(1, u * 2), -.1 + sin(a) * .36 * min(1, u * 2), .4); b.scale.setScalar(life(u)); })); return g; },
    fungus(K, label) {
      const g = K.group(K.soft(1.7, .22, .9, .06, K.wet('#e8a890', { roughness: .6 }), 0, -.8, 0)), m = K.wet('#d8cfa0', { roughness: .6 }), cap = K.wet('#7f9a4a', { roughness: .7 });
      for (let i = 0; i < 9; i++) { const x = -.68 + i * .17, h = .5 + (i * 7 % 5) * .17, z = -.2 + (i * 3 % 4) * .14, k = (i % 3 - 1) * .1; g.add(K.pipe([[x, -.7, z], [x + k * .4, -.7 + h * .5, z], [x + k, -.7 + h, z]], .024, m), at(K.ball(.07, cap), x + k, -.68 + h, z)); for (let j = 0; j < 7; j++) g.add(K.small(.022, cap, x + k + cos(j * .9) * .1, -.66 + h + abs(sin(j * .9)) * .1, z + sin(j * 2) * .06)); }
      for (let i = 0; i < 8; i++) { const b = K.free(K.small(.026, cap)); g.add(b); K.live(b, t => { const u = (t * .16 + i / 8) % 1; b.position.set(-.7 + i * .2 + sin(u * 5 + i) * .1, .1 + u * .8, .2); b.scale.setScalar(.026 * life(u)); }); } g.add(label('נבגים', .5, .95)); return g;
    },
    parasite(K, label) { const w = Array.from({ length: 13 }, (_, i) => K.free(K.ball(.085 * (1 - abs(i - 6) * .06), K.wet('#f0cdb0', { roughness: .4 })))), g = K.group(at(tick(K, .95), .52, -.84, 0), w, label('קרצייה', .5, .12), label('תולעת', -.6, .72)); K.live(g, t => w.forEach((b, i) => b.position.set(-.62 + sin(t * 1.8 - i * .6) * .16, -.72 + i * .1, .1))); return g; },
    prion(K, label) { const good = K.protein(.075, 22), bad = K.group(); let p = null; const m = K.wet('#e0322f'); for (let i = 0; i < 22; i++) { const r = Math.floor(i / 5), c = r % 2 ? 4 - i % 5 : i % 5, q = [(c - 2) * .15, (r - 2) * .2, (i % 2) * .05]; if (p) bad.add(K.link(p, q, .022, K.mat('#ffb0a0'))); bad.add(K.small(.075, m, ...q)); p = q; } K.spin(good, .5); K.live(bad, t => { bad.rotation.y = sin(t * .8) * .5; }); return K.group(at(good, -.6, .05), at(bad, .6, .05), label('חלבון תקין', -.58, -.72, .5, .18), label('פריון', .6, -.72, .5, .18)); },
    vector(K, label) { const b = Array.from({ length: 5 }, () => K.free(K.bacterium(.035))), g = K.group(dog(K, .42, -PI / 2.4, { scale: 1.1 }), at(tick(K, .6), -.72, -.9, .35), b, label('קרצייה', -.72, -.26)); K.live(g, t => b.forEach((o, i) => { const u = (t * .22 + i / 5) % 1; o.position.set(-.5 + u * .75, -.55 + sin(u * PI) * .3, .45); o.scale.setScalar(life(u)); })); return g; },

    /* מהלך המחלה לאורך הזמן: ככל שהעמודה גבוהה התסמינים חזקים */
    acute: (K, label) => course(K, label, [.06, .3, 1.25, 1.4, .8, .25, .06, .06], [['מתפרצת', .5, .72], ['חולפת', -.55, .22]]),
    healed: (K, label) => K.group(course(K, label, [.06, .9, 1.1, .4, .06], [], .62, .5), dog(K, -.5, .6, { clip: 'Walk' }), label('החלמה', -.5, .45)),
    relapse: (K, label) => course(K, label, [.3, 1.2, .7, .06, .06, .06, .4, 1.25, .6], [['פעם ראשונה', .6, .6], ['שוב', -.62, .66]]),
    chronic: (K, label) => course(K, label, [.45, .55, .5, .58, 1.35, .6, .5, .56, .52], [['התפרצות', 0, .72]]),
    remission: (K, label) => course(K, label, [.6, .7, .62, .12, .1, .12, .1, .64, .7], [['הפוגה', -.1, .1]], 1, .95, [3, 6]),

    /* סוגי מחלות */
    genetic(K, label) { const d = helix(K, 1.85, true), p = K.float(K.protein(.06, 18)); return K.group(at(d, .35, .02), at(p, -.68, -.05), label('גן פגום', .74, .42), label('חלבון פגום', -.62, -.62, .5, .18)); },
    cancer(K) { const g = K.group(), m = [K.wet('#b8456a', { roughness: .5 }), K.wet('#8e2f5c', { roughness: .5 })]; for (let i = 0; i < 9; i++) g.add(at(K.ball(.2, K.wet('#ffc9b0', { roughness: .5 })), -.96 + (i % 5) * .48, -.74 + Math.floor(i / 5) * .2, -.25 + (i % 2) * .2)); const cells = Array.from({ length: 24 }, (_, i) => { const y = 1 - (i + .5) / 24 * 1.7, a = i * 2.39996, q = Math.sqrt(Math.max(0, 1 - y * y)), k = .2 + .32 * Math.sqrt(i / 24), b = K.free(K.ball(.17, m[i % 2])); b.position.set(cos(a) * q * k * 1.2, .05 + y * k, sin(a) * q * k); g.add(b); return b; }); K.live(g, t => { const n = 3 + ((t * 3.2) % 26); cells.forEach((b, i) => b.scale.setScalar(.17 * min(1, Math.max(.001, n - i)))); }); return g; },
    metabolic(K, label) {
      const g = K.group(K.mesh(new T.CylinderGeometry(.46, .46, 2.1, 40, 1, true, PI * .5, PI), K.wet('#c02434', { side: T.DoubleSide }), 0, 0, -.1, { r: [0, 0, PI / 2] })), c = K.wet('#ffd45e'), hex = new T.CylinderGeometry(.075, .075, .05, 6), bits = [];
      for (let i = 0; i < 17; i++) { const o = K.free(K.mesh(hex, c)); g.add(o); bits.push(o); } for (let i = 0; i < 4; i++) { const o = K.free(K.redCell(.13, '#ff5a5f')); g.add(o); bits.push(o); }
      K.live(g, t => bits.forEach((o, i) => { const u = (t * .09 + i * .618) % 1; o.position.set(-1.02 + u * 2.04, sin(i * 2.3) * .28, .02 + cos(i * 1.7) * .14); o.rotation.set(PI / 2 + sin(t + i) * .5, 0, t * .4 + i); })); g.add(label('סוכר בדם', 0, .72), label('כלי דם', .62, -.68)); return g;
    },
    nutrition(K, label) { const bowl = K.group(K.cyl(.34, .18, K.wet('#c8402a'), 0, .09, 0, { top: .42 })); for (let i = 0; i < 34; i++) bowl.add(K.small(.055, K.mat('#8a5a30', { roughness: 1 }), cos(i * 2.4) * .3 * Math.sqrt(i / 34), .2 + .2 * (1 - i / 34), sin(i * 2.4) * .3 * Math.sqrt(i / 34))); return K.group(dog(K, .35, -PI / 2.4, { plump: [1.65, 1.02, 1], scale: 1.2, rate: .5 }), at(bowl, -.7, FLOOR, .3), label('יותר מדי אוכל', -.55, -.2, .5, .17)); },
    autoimmune(K, label) { const c = K.bodyCell(.46), a = Array.from({ length: 4 }, (_, i) => { const b = K.antibody(.17), h = new T.Group(); b.rotation.z = PI; b.position.y = .6; h.add(b); h.rotation.z = .1 + i * .7; return h; }); K.live(c, t => c.scale.setScalar(1 - .09 * abs(sin(t * 2)))); const body = K.group(c, a); return K.group(at(K.tCell(.42), .62, .05), at(body, -.5, -.02), label('תא T', .62, -.62), label('תא בריא', -.5, -.72)); },
    infectious(K, label) { const c = K.bodyCell(.5, true), dots = Array.from({ length: 12 }, () => K.free(K.small(.03, K.glow('#b6ff3a', .7)))), g = K.group(at(c, -.5, .02), [[.5, .5], [.85, .1], [.55, -.35]].map(([x, y]) => at(K.float(K.bacterium(.11)), x, y)), dots, label('רעלנים', .1, .86), label('תא הגוף', -.5, -.7)); K.live(g, t => dots.forEach((d, i) => { const u = (t * .25 + i / 12) % 1; d.position.set(.45 - u * .75, .4 - (i % 3) * .36 + sin(u * 6 + i) * .06, .25); d.scale.setScalar(.03 * life(u)); })); return g; },

    /* מחלה זואונוטית */
    zoonosis(K) { const v = Array.from({ length: 8 }, () => K.free(K.virus(.045))), p = K.animal('farmer', { scale: 1, rate: .8 }), h = K.group(p); K.free(p); p.rotation.y = -PI / 3; const g = K.group(at(h, .62, FLOOR, 0), dog(K, -.55, PI / 2.6, { scale: 1.05 }), v); K.live(g, t => v.forEach((o, i) => { const u = (t * .22 + i / 8) % 1, w = i % 2 ? u : 1 - u; o.position.set(-.3 + w * .75, -.1 + (i % 2 ? .18 : -.1) + sin(u * PI) * .14, .35); o.scale.setScalar(life(u)); })); return g; },
    rabies(K, label) { const f = K.animal('fox', { pose: { Jaw: [.4, 0, 0], Neck: [.1, 0, 0] }, rate: 2 }), h = K.group(f), v = Array.from({ length: 6 }, () => K.free(bullet(K))); K.free(f); f.rotation.y = PI / 2; f.scale.multiplyScalar(.85); const g = K.group(at(h, -.58, FLOOR, .1), dog(K, .66, -PI / 2, { scale: 1 }), v, label('נגיף ברוק', 0, .55)); K.live(g, t => v.forEach((o, i) => { const u = (t * .25 + i / 6) % 1; o.position.set(-.12 + u * .36, -.3 + sin(u * PI) * .16 + cos(i * 2) * .05, .3); o.rotation.set(u * 4, i, u * 3); o.scale.setScalar(life(u) * .8); })); return g; },
    birdflu(K, label) { const hen = (x, z, turn, clip, rate) => { const a = K.animal('hen', { scale: 1.5, clip, rate }), h = K.group(a); K.free(a); a.rotation.y = turn; return at(h, x, FLOOR, z); }, v = Array.from({ length: 9 }, (_, i) => K.float(at(K.virus(.05), -.9 + i * .22, .2 + (i * 5 % 4) * .15, .2), .1)); return K.group(hen(-.55, .1, .7, 'Idle', .4), hen(.5, .15, -.6, 'Idle', 1), v, label('נגיף השפעת', 0, .98)); },
    madcow(K, label) { const a = K.animal('cow', { scale: .72, rate: .5, pose: { Neck: [.25, 0, 0] } }), h = K.group(a); K.free(a); a.rotation.y = -.7; const b = K.brain(.27), spots = K.group(); for (let i = 0; i < 7; i++) spots.add(K.small(.035, K.glow('#e0322f', .7), cos(i * 2.4) * .17, .05 + sin(i * 2.4) * .14, .24)); return K.group(at(h, .3, FLOOR, -.1), at(K.group(K.ball(.42, K.clear('#fff1e4', .35)), K.ring(.43, .035, K.mat('#17352c')), b, spots), -.7, .42, .4), label('פריונים במוח', -.55, -.16, .7, .17)); },

    /* הסגר ומגפות */
    isolate(K, label) { const bars = [], m = K.mat('#f4f6f8', { metalness: .3 }); for (const z of [-.5, .55]) { for (let i = 0; i <= 8; i++) bars.push(K.link([-.75 + i * .1875, FLOOR, z], [-.75 + i * .1875, FLOOR + 1, z], .014, m)); bars.push(K.link([-.77, FLOOR + 1, z], [.77, FLOOR + 1, z], .022, m)); } for (const x of [-.75, .75]) bars.push(K.link([x, FLOOR + 1, -.5], [x, FLOOR + 1, .55], .022, m)); return K.group(dog(K, 0, -.6, { scale: 1 }), bars, label('הסגר: 8 ימים לפחות', 0, .42)); },
    wait(K, label) { const day = (x, n, c) => { const g = K.group(); for (let i = 0; i < n; i++) g.add(K.soft(.5, .07, .4, .02, K.mat(i === n - 1 ? c : '#fff'), x, FLOOR + .05 + i * .085, 0)); return g; }; return K.group(day(.58, 3, '#2aa889'), day(-.58, 15, '#e8503a'), label('ימים', .58, -.34), label('שנים', -.58, .7), dog(K, 0, 0, { scale: .7 })); },
    epidemic(K) { const g = K.group(K.cyl(.98, .14, K.mat('#4f9ad0', { roughness: .4 }), 0, -.5, 0, { n: 60 })), land = K.mat('#7db449', { roughness: .9 }); for (const [x, z, r] of [[-.35, -.15, .42], [.42, .1, .36], [-.1, .5, .28], [.25, -.5, .27]]) g.add(K.lump(r, .12, 3, land, { x, y: -.42, z, s: [1, .2, 1] })); spread(K, g, Array.from({ length: 13 }, (_, i) => [-.35 + cos(i * 2.4) * .3 * Math.sqrt(i / 13), -.3, -.15 + sin(i * 2.4) * .3 * Math.sqrt(i / 13)])); g.rotation.x = .55; return at(K.group(g), 0, .25); },
    pandemic(K) { const g = K.group(K.ball(.78, K.mat('#3f8fd0', { roughness: .4 }))), land = K.mat('#7db449', { roughness: .9 }), pts = []; for (let i = 0; i < 9; i++) { const y = 1 - (i + .5) / 9 * 2, a = i * 2.39996, q = Math.sqrt(1 - y * y); g.add(K.lump(.3, .2, 4, land, { x: cos(a) * q * .6, y: y * .6, z: sin(a) * q * .6 })); } for (let i = 0; i < 34; i++) { const y = 1 - (i + .5) / 34 * 2, a = i * 2.39996 + .5, q = Math.sqrt(1 - y * y); pts.push([cos(a) * q * .86, y * .86, sin(a) * q * .86]); } spread(K, g, pts); return at(K.spin(g, .35), 0, .05); },

    /* הקו הראשון */
    layers(K, label) { const s = K.group(K.soft(1.5, .2, .95, .05, K.wet('#f2c2a0', { roughness: .6 }), 0, .1, 0), K.soft(1.5, .5, .95, .05, K.wet('#e8958a', { roughness: .6 }), 0, -.27, 0), K.soft(1.5, .3, .95, .05, K.wet('#f6dc8c', { roughness: .6 }), 0, -.68, 0)); for (let i = 0; i < 6; i++) { const b = K.free(K.bacterium(.065)); s.add(b); K.live(b, t => { const u = (t * .45 + i / 6) % 1; b.position.set(-.6 + i * .24, .28 + abs(cos(u * PI)) * .6, .1); }); } return K.group(s, label('1', .9, .1), label('2', .9, -.27), label('3', .9, -.68)); },
    cilia(K, label) {
      const g = K.group(K.soft(2, .28, .8, .06, K.wet('#e58a8a', { roughness: .5 }), 0, -.74, 0), K.soft(2, .16, .74, .07, K.clear('#d6f2c4', .5), 0, .02, 0)), h = K.wet('#ffd9cf');
      for (let i = 0; i < 26; i++) { const c = K.free(K.group(K.link([0, 0, 0], [0, .52, 0], .016, h))); c.position.set(-.94 + (i % 13) * .157, -.62, i < 13 ? -.14 : .2); g.add(c); K.live(c, t => { c.rotation.z = sin(t * 3.4 + c.position.x * 4) * .42; }); }
      for (let i = 0; i < 7; i++) { const b = K.free(i % 2 ? K.bacterium(.05) : K.small(.055, K.mat('#6b6258', { roughness: 1 }))); g.add(b); K.live(b, t => { const u = (t * .1 + i / 7) % 1; b.position.set(-.95 + u * 1.9, .1 + sin(u * 20) * .02, .2); b.scale.setScalar((i % 2 ? 1 : .055) * life(u)); }); }
      g.add(label('ריר', -.62, .34), label('ריסים', .5, -.34)); return g;
    },
    tears(K, label) {
      const eye = K.group(K.ball(.52, K.wet('#fff')), K.ball(.27, K.wet('#8a5a2c'), 0, 0, .32), K.ball(.15, K.wet('#14110f'), 0, 0, .47), K.ball(.04, K.glow('#fff', 1), -.07, .1, .6), K.mesh(new T.SphereGeometry(.57, 36, 18, 0, 2 * PI, 0, PI * .36), K.mat('#c98a4a', { roughness: .9, side: T.DoubleSide }), 0, 0, 0, { r: [-.25, 0, 0] })), g = K.group(at(eye, 0, .32));
      for (let i = 0; i < 6; i++) { const d = K.free(K.ball(.075, K.clear('#a8e2ff', .8))); g.add(d); K.live(d, t => { const u = (t * .3 + i / 6) % 1; d.position.set(-.3 + (i % 3) * .3, .02 - u * .8, .52); d.scale.setScalar(.075 * life(u)); }); }
      for (let i = 0; i < 5; i++) { const b = K.free(K.bacterium(.07)); g.add(b); K.live(b, t => { const u = (t * .2 + i / 5) % 1; b.position.set(-.72 + i * .36, -.76, .45); b.scale.setScalar(Math.max(.001, 1 - u * 1.15)); }); } return g;
    },
    sweat(K, label) {
      const g = K.group(K.soft(1.6, .2, .95, .05, K.wet('#f2c2a0', { roughness: .6 }), 0, -.02, 0), K.soft(1.6, .6, .95, .05, K.wet('#e8958a', { roughness: .6 }), 0, -.44, 0), K.soft(1.6, .2, .95, .05, K.wet('#f6dc8c', { roughness: .6 }), 0, -.83, 0)), blue = K.wet('#5ab0e8');
      for (const x of [-.5, .35]) { const coil = []; for (let i = 0; i < 16; i++) coil.push([x + cos(i * 1.1) * .1, -.62 + i * .008 + sin(i * 1.1) * .08, .5]); g.add(K.pipe([...coil, [x, -.3, .5], [x, .1, .48]], .025, blue)); } for (const x of [-.08, .7]) g.add(K.link([x, -.6, .48], [x + .1, .55, .46], .022, K.mat('#6b4a30')), K.ball(.1, K.wet('#ffd873'), x - .06, -.3, .48));
      for (let i = 0; i < 10; i++) { const d = K.free(K.ball(.07, K.clear(i % 3 ? '#a8e2ff' : '#ffe79a', .8))); g.add(d); K.live(d, t => { const u = (t * .2 + i * .37) % 1; d.position.set(-.68 + (i * .31 % 1.4), .1, -.3 + (i * .23 % .7)); d.scale.set(.1 * sin(u * PI) + .001, .06 * sin(u * PI) + .001, .1 * sin(u * PI) + .001); }); }
      for (let i = 0; i < 4; i++) { const b = K.free(K.bacterium(.06)); g.add(b); K.live(b, t => { const u = (t * .17 + i / 4) % 1; b.position.set(-.55 + i * .37, .72 - u * .5, .1); b.scale.setScalar(Math.max(.001, 1 - u * 1.1)); }); } g.add(label('בלוטת זיעה', -.5, -.9, .6, .17), label('חֵלֶב', .55, -.52, .6, .17)); return g;
    },
    acid(K) {
      const wall = K.mesh(new T.SphereGeometry(.85, 44, 26, 0, PI * 2, PI * .3, PI * .7), K.clear('#e8908c', .5, { side: T.DoubleSide }), 0, 0, 0, { s: [1.12, .95, .8] }), g = K.group(wall, K.mesh(new T.SphereGeometry(.8, 40, 20, 0, PI * 2, PI * .5, PI * .5), K.wet('#b9dc2e', { roughness: .3, emissive: '#7c9a10', emissiveIntensity: .35 }), 0, .06, 0, { s: [1.1, .9, .78] }), K.mesh(new T.CircleGeometry(.8, 40), K.wet('#d8f04a', { side: T.DoubleSide, emissive: '#8aa818', emissiveIntensity: .35 }), 0, .06, 0, { r: [-PI / 2, 0, 0], s: [1.1, .78, 1] })); g.rotation.x = .5;
      for (let i = 0; i < 6; i++) { const b = K.free(K.bacterium(.08)); g.add(b); K.live(b, t => { const u = (t * .16 + i / 6) % 1; b.position.set(-.5 + i * .2, 1.05 - min(1, u * 2.2) * 1, .1 + sin(i * 2) * .25); b.scale.setScalar(Math.max(.001, u < .45 ? 1 : 1 - (u - .45) * 2)); }); }
      for (let i = 0; i < 12; i++) { const b = K.free(K.small(.035, K.clear('#f6ffb0', .8))); g.add(b); K.live(b, t => { const u = (t * .5 + i * .29) % 1; b.position.set(cos(i * 2.4) * .55, -.3 + u * .4, sin(i * 2.4) * .35); b.scale.setScalar(.035 * life(u)); }); } return at(K.group(g), 0, -.08);
    },

    /* הקו השני */
    patrol(K, label) { const cell = K.bodyCell(.2, true), dust = K.lump(.12, .3, 5, K.mat('#6b6258', { roughness: 1 })); return K.group(at(K.macrophage(.58), -.45, .05), at(K.float(K.bacterium(.1)), .84, .62), at(K.float(dust), .9, .05), at(K.float(cell), .8, -.58), label('חיידק', .72, .98, .5, .17), label('אבק', .9, -.2, .5, .17), label('תא מת', .72, -.9, .5, .17)); },
    inflamed(K, label) { const s = K.skinCut(1, true); s.scale.setScalar(1.15); const n = [0, 1, 2].map(i => K.float(at(K.neutrophil(.13), -.55 + i * .55, -.28 + (i % 2) * .2, .72))); return K.group(at(s, 0, -.72), n, label('יותר דם מגיע', 0, -.86, .8, .18)); },
    fever(K) { const m = K.thermometer(.95, '#e0322f', 1.45), g = K.group(at(m, -.45, FLOOR, 0), heat(K, .4, -.75)); for (let i = 0; i < 6; i++) { const b = K.free(K.bacterium(.085)); g.add(b); K.live(b, t => { const u = (t * .14 + i / 6) % 1; b.position.set(.2 + (i % 2) * .5, -.4 + Math.floor(i / 2) * .42, .1); b.rotation.z = i; b.scale.setScalar(Math.max(.001, 1 - u * 1.1)); }); } return g; },
    pus(K, label) {
      const g = K.group(K.soft(1.7, .2, .9, .05, K.wet('#eda48c', { roughness: .6 }), 0, -.28, 0), K.soft(1.7, .46, .9, .05, K.wet('#e0746a', { roughness: .6 }), 0, -.62, 0), K.lump(.44, .05, 3, K.wet('#e8503f', { roughness: .5 }), { y: -.2, s: [1.3, .45, .9] }), K.ball(.34, K.clear('#fff0a0', .75), 0, -.02, .05, { s: [.4, .25, .3] }));
      for (let i = 0; i < 5; i++) { const n = K.neutrophil(.15); g.add(K.float(at(n, -.6 + i * .3, .5 + (i % 2) * .28, .1), .04)); } g.add(label('תאי דם לבנים שמתו', 0, 1.02, .5, .17), label('מוגלה', .72, .1, .5, .17)); return g;
    },

    /* חסינות וזיכרון */
    system: K => K.group(at(K.bCell(.27), -.66, .42), at(K.tCell(.28), .62, .45), at(K.float(K.neutrophil(.27)), -.62, -.42), at(K.macrophage(.26), .42, -.45), at(K.float(K.antibody(.24)), 0, .05, .2)),
    resist(K) { const ring = K.ring(.5, .03, K.glow('#9dffcf', .9)), v = Array.from({ length: 5 }, () => K.free(K.virus(.085))), g = K.group(at(K.bodyCell(.36), 0, 0), ring, K.ball(.52, K.clear('#9dffcf', .22)), Array.from({ length: 8 }, (_, i) => { const a = K.antibody(.14); a.position.set(cos(i * .785) * .66, sin(i * .785) * .66, 0); a.rotation.z = i * .785 - PI / 2; return a; }), v); K.live(g, t => v.forEach((o, i) => { const a = i * 1.257 + .4, r = .98 + abs(sin(t * 1.4 + i)) * .22; o.position.set(cos(a) * r, sin(a) * r * .9, .1); })); return at(K.group(g), 0, .05); },
    primary: (K, label) => response(K, label, [.05, .06, .1, .2, .4, .6, .55, .4], 'איטית', '#ffc53d'),
    secondary: (K, label) => response(K, label, [.1, .7, 1.25, 1.4, 1.35, 1.2, 1.05, .95], 'מהירה וחזקה', '#2aa889'),
    maternal(K) { const g = K.group(at(K.lying(1.25), 0, FLOOR + .03, -.3), K.soft(2, .07, 1.25, .03, K.mat('#8fb0d0', { roughness: 1 }), 0, FLOOR, 0)), a = Array.from({ length: 7 }, () => K.free(K.antibody(.11))); for (let i = 0; i < 4; i++) { const p = K.pup(.4, i, { rate: .5 }), h = K.group(p); K.free(p); p.rotation.y = PI + (i - 1.5) * .12; g.add(at(h, -.42 + i * .26, FLOOR + .03, .42)); } g.add(...a); K.live(g, t => a.forEach((o, i) => { const u = (t * .2 + i / 7) % 1; o.position.set(-.4 + (i % 4) * .26, -.3 + sin(u * PI) * .5, -.15 + u * .55); o.scale.setScalar(life(u)); })); return g; },

    /* קווי ההגנה */
    skin(K) {
      const g = K.group(K.soft(1.5, .22, .95, .07, K.wet('#f2c2a0', { roughness: .6 }), 0, .08, 0), K.soft(1.5, .48, .95, .07, K.wet('#e8958a', { roughness: .6 }), 0, -.26, 0), K.soft(1.5, .26, .95, .07, K.wet('#f6dc8c', { roughness: .6 }), 0, -.62, 0));
      for (let i = 0; i < 12; i++) g.add(K.link([-.62 + i * .11, .17, -.3 + (i * 5 % 4) * .17], [-.56 + i * .11, .42, -.27 + (i * 5 % 4) * .17], .01, K.mat('#6b4a30')));
      for (let i = 0; i < 5; i++) { const b = K.free(K.bacterium(.075, ['#5fae3a', '#7a9a2a'][i % 2])); g.add(b); K.live(b, t => { const u = (t * .4 + i * .2) % 1; b.position.set(-.58 + i * .29, .36 + abs(sin(u * PI)) * .62, .2 - (i % 3) * .2); }); }
      return g;
    },
    innate(K) {
      const red = K.lump(.34, .1, 3, K.wet('#e8402e', { emissive: '#ff3a1a', emissiveIntensity: .45, roughness: .5 }), { s: [1.9, .5, 1.2] }); K.live(red, (t, dt, s, o) => { const k = 1 + sin(t * 3) * .05; o.scale.set(1.9 * k, .5 * k, 1.2 * k); });
      return K.group(at(K.macrophage(.52), -.38, .1), at(K.float(K.neutrophil(.3)), .62, .72, -.1), at(red, 0, -.72));
    },
    recognize(K, label) {
      const v = K.virus(.34), hit = K.ring(.15, .022, K.glow('#ffe04a', 1.2)); K.live(hit, (t, dt, s, o) => o.scale.setScalar(1 + sin(t * 4) * .15));
      return K.group(at(K.bodyCell(.5), -.62, .1), at(v, .62, .1), at(hit, .36, .44, .32), label('תא של הגוף', -.62, -.62), label('אנטיגן', .4, .82), label('פולש', .62, -.62));
    },
    organize: (K, label) => K.group(at(K.bCell(.46), -.1, .1), label('תא B', -.1, -.72), label('נוגדנים', .62, .92)),
    act: (K, label) => K.group(at(K.float(locked(K, .25)), -.28, .24), at(K.float(K.memoryCell(.26)), .78, -.42, .2), label('תא זיכרון', .68, -.86)),

    /* תאי הדם הלבנים */
    neutrophil(K) { const germs = Array.from({ length: 4 }, (_, i) => K.free(K.bacterium(.085))), g = K.group(at(K.neutrophil(.7), 0, .05), germs); K.live(g, t => germs.forEach((b, i) => { const a = i * 1.57 + t * .25, r = 1.02 + sin(t * .9 + i) * .08; b.position.set(cos(a) * r, .05 + sin(a) * r * .85, .25); })); return g; },
    macrophage: K => at(K.macrophage(.68), -.35, .05),
    tcell(K, label) { const sick = infected(K, .48); K.live(sick, t => sick.scale.setScalar(1 - .1 * abs(sin(t * 2)))); return K.group(at(K.tCell(.5), -.5, .1), at(sick, .58, .05), label('תא T', -.5, -.68), label('תא נגוע', .58, -.68)); },
    bcell: K => at(K.bCell(.55), 0, .05),
    antibody(K, label) { const a = K.antibody(.5); a.rotation.z = .785; return K.group(at(a, .2, -.14, .05), at(K.virus(.34), -.36, .42), label('נוגדן', .72, -.5), label('פתוגן', -.72, 1)); },

    /* חיסון */
    vaccine: (K, label) => K.group(shot(K, '#9adf7a', () => K.bacterium(.05, '#a8b88a'), { x: .45, y: .45, k: 1.35 }), at(K.float(K.memoryCell(.3)), -.72, -.35), label('זיכרון חיסוני', -.55, -.84)),
    active: (K, label) => K.group(shot(K, '#9adf7a', () => K.bacterium(.06, '#a8b88a'), { x: .5, y: .5, k: 1.3, far: .7 }), at(K.bCell(.26), -.72, -.3), label('גורם מחלה מוחלש', .35, -.84, .5, .17), label('הגוף מייצר נוגדנים', -.35, .98, .5, .17)),
    passive: (K, label) => K.group(shot(K, '#ffc53d', () => K.antibody(.13), { x: .5, y: .5, k: 1.3, far: .7 }), at(K.float(locked(K, .15)), -.74, -.3), label('נוגדנים מוכנים', .3, -.84)),
    compare: (K, label) => K.group(shot(K, '#9adf7a', () => K.bacterium(.045, '#a8b88a'), { x: .72, y: .3, k: .95, far: .3, n: 5 }), shot(K, '#ffc53d', () => K.antibody(.1), { x: -.5, y: .3, k: .95, far: .3, n: 5 }), label('פעיל', .62, .98), label('סביל', -.62, .98), K.link([0, -.8, 0], [0, .9, 0], .012, K.mat('#fff'))),
    booster(K, label) {
      const g = K.group(), h = [.18, .5, .72, .6, .42, .28, .8, 1.1, 1.3];
      h.forEach((y, i) => { const x = .96 - i * .24; g.add(K.soft(.18, y, .18, .03, K.wet(i < 6 ? '#ffc53d' : '#2aa889', { roughness: .5 }), x, FLOOR + y / 2, 0)); });
      const first = K.syringe('#9adf7a', .42), again = K.syringe('#9adf7a', .42); g.add(at(first, .96, -.3, 0), at(again, -.24, .05, 0), at(K.float(K.antibody(.14)), .48, .2), at(K.float(K.antibody(.14)), -.72, .66), at(K.float(K.antibody(.14)), -1, .72), label('חיסון ראשון', .72, .62, .5, .17), label('חיסון דחף', -.24, .95, .5, .17)); return g;
    },

    /* הדבקה ומחלה */
    direct(K) { const bits = Array.from({ length: 6 }, () => K.free(K.virus(.045))), g = K.group(dog(K, -.72, PI / 2, { pose: { Jaw: [.3, 0, 0] } }), dog(K, .72, -PI / 2, { tint: K.coat('#4a3a32', '#d8c0a0') }), bits); K.live(g, t => bits.forEach((b, i) => { const u = (t * .35 + i / 6) % 1; b.position.set(-.2 + u * .4, -.18 + sin(u * PI) * .12 + cos(i * 2) * .05, .15 + sin(i * 3) * .08); b.scale.setScalar(life(u)); })); return g; },
    indirect(K, label) {
      const bowl = K.group(K.cyl(.24, .14, K.wet('#3f8fd8'), 0, .07, 0, { top: .3 }), K.cyl(.26, .03, K.mat('#9a6a3a'), 0, .135, 0)), air = Array.from({ length: 7 }, (_, i) => K.float(at(K.virus(.045), -.9 + (i * .37 % 1.5), .25 + (i * .29 % .7), (i % 3) * .2), .1)); for (let i = 0; i < 4; i++) bowl.add(at(K.virus(.045), cos(i * 1.6) * .14, .19, sin(i * 1.6) * .14));
      return K.group(dog(K, .5, -PI / 2), at(bowl, -.5, FLOOR, .25), air, label('אוויר', -.62, 1), label('מזון', -.55, -.44));
    },
    incubation: K => K.group(dog(K, .15, -PI / 2.6), lens(K, -.62, .42, 3)),
    sick(K) { const d = K.lying(1.15), g = K.group(at(d, 0, FLOOR, .1), lens(K, -.55, .35, 11, .4)), m = K.thermometer(.9, '#e0322f', 1.3); m.scale.setScalar(.75); g.add(at(m, .72, FLOOR, -.25)); return g; },
    recover: K => K.group(dog(K, .15, -PI / 2.6, { clip: 'Walk' }), lens(K, -.62, .42, 1)),
    treat(K, label) {
      const pill = (c, x, y, z) => K.mesh(new T.CapsuleGeometry(.06, .13, 6, 14), K.wet(c), x, y, z, { r: [0, .5, PI / 2] }), bottle = K.group(K.cyl(.14, .32, K.clear('#e07a2e', .8), 0, .16, 0), K.cyl(.1, .1, K.mat('#fff'), 0, .37, 0)), bars = []; for (let i = 0; i < 8; i++) bars.push(K.link([.15 + i * .13, FLOOR, .5], [.15 + i * .13, FLOOR + .72, .5], .014, K.mat('#f4f6f8'))); bars.push(K.link([.12, FLOOR + .72, .5], [1.1, FLOOR + .72, .5], .02, K.mat('#f4f6f8')));
      const s = K.syringe('#9adf7a', .8); s.rotation.z = -.5; return K.group(dog(K, .6, -PI / 3, { scale: .9 }), bars, at(s, -.55, .45, 0), at(bottle, -.6, FLOOR, .1), pill('#e8503a', -.3, FLOOR + .06, .3), pill('#3f8fd8', -.22, FLOOR + .06, .1), label('חיסון', -.15, .78, .5, .17), label('תרופות', -.75, -.32, .5, .17), label('בידוד', .62, .12, .6, .17));
    }
  };
})();
