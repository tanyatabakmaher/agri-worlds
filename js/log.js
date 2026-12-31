/* יומן קצר של מה שקרה במצלמה ובמנוע. נשאר בזיכרון של הדף בלבד, ומוצג כשלוחצים על שורת המצב. */
const Log = (() => {
  const lines = [], begin = performance.now();
  const add = text => { lines.push(((performance.now() - begin) / 1000).toFixed(1) + 's ' + String(text).slice(0, 160)); if (lines.length > 40) lines.splice(1, 1); };
  addEventListener('error', e => add('error: ' + e.message));
  addEventListener('unhandledrejection', e => add('error: ' + (e.reason && e.reason.message || e.reason)));
  return { add, text: () => navigator.userAgent + '\n' + lines.join('\n') };
})();
