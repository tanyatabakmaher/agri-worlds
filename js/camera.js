/* המצלמה: פתיחה, כיבוי וסוגי שגיאות. התמונה מוצגת בלבד, בלי הקלטה ובלי שליחה. */
const Camera = (() => {
  const video = document.getElementById('video');
  const TRIES = [0, 500, 1200];                      // מצלמה תפוסה משתחררת לפעמים אחרי רגע
  let stream = null, lost = null;
  let ticket = 0;            // כל פתיחה או כיבוי מבטלים בקשה קודמת שעוד ממתינה

  const stop = MediaStreamTrack.prototype.stop;      // המקורית. למנוע ה-AR אסור לכבות את המצלמה שלנו
  const release = s => s && s.getTracks().forEach(t => { t.onended = null; stop.call(t); });
  const pause = ms => new Promise(done => setTimeout(done, ms));

  function reason(err) {
    if (err.name === 'NotAllowedError' || err.name === 'SecurityError') return 'denied';
    if (err.name === 'NotFoundError' || err.name === 'OverconstrainedError') return 'missing';
    if (err.name === 'NotReadableError' || err.name === 'AbortError') return 'busy';
    return 'unknown';
  }

  /* מחזירה 'open', 'cancelled' או את סיבת הכישלון. onLost נקראת אם המצלמה נותקה באמצע. */
  async function open(onLost) {
    close();
    const mine = ticket;
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) { Log.add('camera: unsupported'); return 'unsupported'; }
    let fresh = null, why = 'unknown';
    for (const wait of TRIES) {
      if (wait) await pause(wait);
      if (mine !== ticket) return 'cancelled';
      try {
        fresh = await navigator.mediaDevices.getUserMedia({
          audio: false,
          video: { facingMode: { ideal: 'environment' }, width: { ideal: 1280 }, height: { ideal: 960 } }
        });
        break;
      } catch (err) {
        Log.add('camera: ' + err.name + ' ' + err.message);
        why = reason(err);
        if (why === 'denied' || why === 'missing') break;
      }
    }
    if (mine !== ticket) { release(fresh); return 'cancelled'; }   // יצאו מהעולם לפני האישור
    if (!fresh) return why;
    stream = fresh; lost = onLost;
    for (const t of stream.getTracks()) {
      t.stop = () => {};
      t.onended = () => { Log.add('camera: ended'); close(); onLost(); };
    }
    const size = stream.getVideoTracks()[0]?.getSettings?.() || {};
    Log.add(`camera: open ${size.width}x${size.height} ${size.facingMode || ''}`);
    video.muted = true;
    video.srcObject = stream;
    play();
    return 'open';
  }

  /* אם הדפדפן חוסם ניגון, הנגיעה הבאה במסך מפעילה אותו. המצלמה נשארת פתוחה בינתיים */
  function play() {
    video.play().catch(err => {
      if (!stream || err.name === 'AbortError') return;
      Log.add('video: ' + err.name);
      addEventListener('pointerdown', () => { if (stream) video.play().catch(() => {}); }, { once: true });
    });
  }

  function close() {
    ticket++;
    release(stream);
    stream = lost = null;
    video.srcObject = null;
  }

  // אחרי מעבר לאפליקציה אחרת וחזרה, אייפון משהה את הווידאו
  document.addEventListener('visibilitychange', () => {
    if (document.hidden || !stream) return;
    if (stream.getVideoTracks().some(t => t.readyState === 'live')) play();
    else { const tell = lost; close(); tell(); }
  });

  return { open, close, play, get stream() { return stream; } };
})();
