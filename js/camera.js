/* המצלמה: פתיחה, כיבוי וסוגי שגיאות. התמונה מוצגת בלבד, בלי הקלטה ובלי שליחה. */
const Camera = (() => {
  const video = document.getElementById('video');
  let stream = null;
  let ticket = 0;            // כל פתיחה או כיבוי מבטלים בקשה קודמת שעוד ממתינה

  const release = s => s && s.getTracks().forEach(t => { t.onended = null; t.stop(); });

  function reason(err) {
    if (!err) return 'unsupported';
    if (err.name === 'NotAllowedError' || err.name === 'SecurityError') return 'denied';
    if (err.name === 'NotFoundError' || err.name === 'OverconstrainedError') return 'missing';
    if (err.name === 'NotReadableError' || err.name === 'AbortError') return 'busy';
    return 'unknown';
  }

  /* מחזירה 'open', 'cancelled' או את סיבת הכישלון. onLost נקראת אם המצלמה נותקה באמצע. */
  async function open(onLost) {
    close();
    const mine = ticket;
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) return 'unsupported';
    let fresh;
    try {
      fresh = await navigator.mediaDevices.getUserMedia({
        audio: false,
        video: { facingMode: { ideal: 'environment' }, width: { ideal: 1280 }, height: { ideal: 720 } }
      });
    } catch (err) {
      return mine === ticket ? reason(err) : 'cancelled';
    }
    if (mine !== ticket) { release(fresh); return 'cancelled'; }   // יצאו מהעולם לפני האישור
    stream = fresh;
    stream.getTracks().forEach(t => { t.onended = () => { close(); onLost(); }; });
    video.muted = true;
    video.srcObject = stream;
    try { await video.play(); } catch (err) {
      if (mine !== ticket) return 'cancelled';
      close();
      return 'unknown';
    }
    return mine === ticket ? 'open' : 'cancelled';
  }

  function close() {
    ticket++;
    release(stream);
    stream = null;
    video.srcObject = null;
  }

  // אחרי מעבר לאפליקציה אחרת וחזרה, אייפון משהה את הווידאו
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden && stream) video.play().catch(() => {});
  });

  return { open, close };
})();
