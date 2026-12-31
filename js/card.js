/*
  החלון שנפתח בלחיצה על אלמנט: מה זה, למה זה חשוב, ואיור שמראה איפה הוא נמצא בתמונה השלמה.
  הטקסטים והאיורים מגיעים מ-data/cards.js. כל האיורים מצוירים כאן מאותם ציורים של האלמנטים.
*/
const Card = (() => {
  const $ = id => document.getElementById(id);
  const names = new Map(WORLDS.flatMap(w => w.layer.elements.map(e => [e.kind, e.name])));
  const src = kind => `assets/${names.has(kind) ? 'elements' : 'extras'}/${kind}.svg`;
  const esc = t => t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
  const W = 340, R = 33, INK = '#17352c';
  let now = null, color = '#2f6b45', onClose = null, from = null;

  /* ---------- אבני הבניין של האיור ---------- */
  const text = (x, y, t, size = 13.5, fill = INK, weight = 600, anchor = 'middle') =>
    t.split('|').map((line, i) => `<text x="${x}" y="${y + i * size * 1.2}" font-size="${size}" font-weight="${weight}" fill="${fill}" text-anchor="${anchor}">${esc(line)}</text>`).join('');
  function item([kind, label], x, y, r = R, number = 0, words = true) {
    const me = kind === now, link = !me && CARDS[kind];
    return `<g${link ? ` data-kind="${kind}" role="button" tabindex="0" aria-label="${esc(names.get(kind))}"` : ''}>`
      + (me ? `<circle cx="${x}" cy="${y}" r="${r + 6}" fill="#ffd84a"/>` : '')
      + `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff" stroke="${me ? INK : color}" stroke-width="${me ? 2.5 : 1.5}"/>`
      + `<image href="${src(kind)}" x="${x - r * .72}" y="${y - r * .72}" width="${r * 1.44}" height="${r * 1.44}"/>`
      + (number ? `<circle cx="${x + r * .78}" cy="${y - r * .78}" r="10" fill="${color}"/>${text(x + r * .78, y - r * .78 + 4.5, String(number), 13, '#fff', 800)}` : '')
      + (words ? text(x, y + r + 19, label, 13.5, INK, me ? 800 : 600) : '') + '</g>';
  }
  function arrow(x1, y1, x2, y2, c = color) {
    const a = Math.atan2(y2 - y1, x2 - x1), p = (d, k) => `${(x2 + Math.cos(a + d) * k).toFixed(1)} ${(y2 + Math.sin(a + d) * k).toFixed(1)}`;
    return `<path d="M${x1} ${y1}L${p(Math.PI, 6)}" stroke="${c}" stroke-width="3.5" stroke-linecap="round" fill="none"/><path d="M${p(0, 0)}L${p(2.55, 12)}L${p(-2.55, 12)}Z" fill="${c}"/>`;
  }
  const chip = (y, t, c = color, x = W / 2, w = W - 24, size = 15) => `<rect x="${x - w / 2}" y="${y}" width="${w}" height="34" rx="17" fill="${c}"/>${text(x, y + 22, t, size, '#fff', 700)}`;
  const COLS = [W - 58, W / 2, 58], ROW = 122, STEP = 140;

  /* ---------- סוגי האיורים. כל אחד מחזיר ציור וגובה ---------- */
  const TYPES = {
    /* שלבים מימין לשמאל, ובשורה הבאה חוזרים משמאל לימין, כדי שהחץ ימשיך ישר */
    flow({ items }) {
      const at = items.map((_, i) => { const row = Math.floor(i / 3), c = i % 3; return [COLS[row % 2 ? 2 - c : c], 46 + row * STEP]; });
      let out = '';
      at.forEach(([x, y], i) => {
        if (!i) return;
        const [a, b] = at[i - 1];
        out += b === y ? arrow(a + Math.sign(x - a) * (R + 7), y, x - Math.sign(x - a) * (R + 9), y) : arrow(x, b + R + 43, x, y - R - 8);
      });
      return [out + items.map((n, i) => item(n, ...at[i], R, i + 1)).join(''), 46 + (Math.ceil(items.length / 3) - 1) * STEP + R + 46];
    },
    group({ top, items, out }) {
      let y = 0, s = '';
      if (top) { s += item([top[0], ''], W - 58, 44, 32, 0, false) + text((W - 110) / 2 + 4, top[1].includes('|') ? 40 : 49, top[1], 17, INK, 700) + arrow(W / 2, 84, W / 2, 104); y = 108; }
      const rows = Math.ceil(items.length / 3), h = rows * ROW;
      s += `<rect x="3" y="${y}" width="${W - 6}" height="${h}" rx="22" fill="#fff" fill-opacity=".6"/>`;
      s += items.map((n, i) => item(n, COLS[i % 3], y + 46 + Math.floor(i / 3) * ROW)).join('');
      y += h;
      return [s + arrow(W / 2, y + 5, W / 2, y + 26) + chip(y + 30, out), y + 66];
    },
    sides({ items }) {
      const most = Math.max(...items.map(s => s.items.length)), h = 48 + most * STEP + 34;
      return [items.map((side, i) => {
        const x = i ? 85 : 255, last = 30 + side.items.length * STEP;
        return `<rect x="${x - 82}" y="0" width="164" height="${h}" rx="22" fill="#fff" fill-opacity=".6"/>` + chip(8, side.name, side.color, x, 148, 16)
          + side.items.map((n, k) => item(n, x, 88 + k * STEP) + (k ? arrow(x, 88 + k * STEP - R - 26, x, 88 + k * STEP - R - 8, side.color) : '')).join('')
          + text(x, last + 24, half(side.out), 13.5, side.color, 800);
      }).join(''), h];
    },
    rows({ items }) {
      const H = 88;
      return [items.map(([kind, to, use], i) => {
        const y = i * H, me = kind === now;
        return `<rect x="3" y="${y + 3}" width="${W - 6}" height="${H - 8}" rx="20" fill="#fff" fill-opacity="${me ? 1 : .6}"/>` + item([kind, ''], W - 44, y + H / 2 - 1, 29, 0, false)
          + arrow(W - 84, y + H / 2, W - 106, y + H / 2) + text(W - 114, y + H / 2 - 5, to, 16, INK, 800, 'start') + text(W - 114, y + H / 2 + 16, use, 14, INK, 600, 'start');
      }).join(''), items.length * H];
    },
    /* קו ישר: חום גוף קבוע. קו אלכסוני: חום הגוף עולה עם הסביבה */
    graph({ items: [dog, frog, lizard] }) {
      return [`<rect x="3" y="0" width="334" height="330" rx="22" fill="#fff" fill-opacity=".6"/><path d="M42 24V214H322" stroke="${INK}" stroke-width="2.5" fill="none" stroke-linecap="round"/>`
        + `<path d="M46 74H316" stroke="#c4203c" stroke-width="5" stroke-linecap="round"/><path d="M50 200L300 62" stroke="#2f86bd" stroke-width="5" stroke-linecap="round"/>`
        + text(120, 62, 'הומאותרמי: קבוע', 14.5, '#a81d35', 800) + text(248, 158, 'פויקילותרמי:|משתנה', 14.5, '#1f6f93', 800)
        + `<g transform="translate(24 120) rotate(-90)">${text(0, 0, 'חום הגוף', 14)}</g>` + text(182, 235, 'חום הסביבה', 14) + text(62, 235, 'קר', 14, '#1f6f93', 800) + text(306, 235, 'חם', 14, '#bf4d16', 800)
        + item([dog[0], ''], 268, 282, 30, 0, false) + item([frog[0], ''], 160, 282, 30, 0, false) + item([lizard[0], ''], 72, 282, 30, 0, false)
        + text(268, 326, 'קו אדום', 13, '#a81d35', 800) + text(116, 326, 'קו כחול', 13, '#1f6f93', 800), 336];
    },
    zone({ items }) {
      const c = ['#2f86bd', '#2f8a46', '#cf5a1c'], x = [284, 170, 56], n = ['מתחת ל-20°', '20° עד 28°', 'מעל 28°'];
      const use = ['האנרגיה הולכת|לחימום', 'האנרגיה הולכת|לביצים ולגדילה', 'האנרגיה הולכת|לקירור'];
      return [items.map((it, i) => `<rect x="${x[i] - 54}" y="0" width="108" height="236" rx="20" fill="#fff" fill-opacity=".6"/>` + item(it, x[i], 48)
        + `<rect x="${x[i] - 54}" y="124" width="108" height="32" fill="${c[i]}"/>` + text(x[i], 146, n[i], 14.5, '#fff', 800) + text(x[i], 184, use[i], 13.5, c[i], 800)
        + text(x[i], 224, i === 1 ? 'הרבה ביצים' : 'פחות ביצים', 13.5, INK, 700)).join(''), 240];
    }
  };
  /* שובר משפט ארוך לשתי שורות מאוזנות */
  function half(t) {
    const words = t.split(' '); let best = t, gap = 1e9;
    for (let i = 1; i < words.length; i++) { const a = words.slice(0, i).join(' '), b = words.slice(i).join(' '), d = Math.abs(a.length - b.length); if (d < gap) { gap = d; best = a + '|' + b; } }
    return best;
  }
  function draw(scene) {
    const [body, h] = TYPES[scene.type](scene);
    return `<svg viewBox="0 -4 ${W} ${h + 8}" role="group" aria-label="${esc(scene.title)}" direction="rtl">${body}</svg>`;
  }

  /* ---------- פתיחה וסגירה ---------- */
  function fill(kind) {
    const card = CARDS[kind], scene = SCENES[card.scene];
    now = kind;
    $('card-art').src = src(kind); $('card-name').textContent = names.get(kind);
    $('card-what').textContent = card.what; $('card-why').textContent = card.why; $('card-big').textContent = card.big;
    $('card-more').replaceChildren(...(card.more || []).map(t => Object.assign(document.createElement('li'), { textContent: t })));
    $('card-more').hidden = $('card-more-title').hidden = !card.more;
    $('card-src').textContent = 'מקור: ' + card.src;
    $('card-title').textContent = scene.title; $('card-scene').innerHTML = draw(scene);
    $('card-note').textContent = scene.note || ''; $('card-note').hidden = !scene.note;
    $('card-body').scrollTop = 0;
  }
  function open(kind, world, closed) {
    if (!CARDS[kind] || !$('card').hidden) return false;
    color = world.color; onClose = closed; from = document.activeElement;
    $('card').style.setProperty('--color', world.color); $('card').style.setProperty('--tint', world.tint);
    fill(kind);
    $('card').hidden = false; $('card-name').focus({ preventScroll: true });
    return true;
  }
  function close() {
    if ($('card').hidden) return;
    $('card').hidden = true; now = null; $('card-scene').textContent = '';
    from?.focus?.({ preventScroll: true });
    onClose?.(); onClose = null;
  }
  /* לחיצה על חלק אחר באיור עוברת להסבר שלו */
  const jump = e => { const g = e.target.closest('[data-kind]'); if (g) { e.preventDefault(); fill(g.dataset.kind); $('card-name').focus({ preventScroll: true }); } };
  $('card-scene').addEventListener('click', jump);
  $('card-scene').addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') jump(e); });
  /* המקלדת נשארת בתוך החלון כל עוד הוא פתוח */
  $('card').addEventListener('keydown', e => {
    if (e.key !== 'Tab') return;
    const all = [...$('card').querySelectorAll('button,[tabindex="0"]')], end = e.shiftKey ? all[0] : all[all.length - 1];
    if (document.activeElement === end || (e.shiftKey && document.activeElement === $('card-name'))) { e.preventDefault(); (e.shiftKey ? all[all.length - 1] : all[0]).focus(); }
  });

  return { open, close, get shown() { return !$('card').hidden; } };
})();
