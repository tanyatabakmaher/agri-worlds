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

  return {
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
