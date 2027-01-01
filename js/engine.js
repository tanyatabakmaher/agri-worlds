/*
  מנוע העולמות: מצייר את העולם התלת-ממדי סביב המסלול, מזיז בו את העיניים, ומציג את שמות האלמנטים.
  כל עולם מתואר בקובץ משלו ב-js/worlds, ונבנה בעזרת הכלים שב-Kit. הכול רץ בטלפון, בלי שרת.
*/
const Engine = (() => {
  const $ = id => document.getElementById(id), T = THREE;
  let renderer = null, scene, camera, head, sun, hemi, sky, env, K = null, raf = 0, last = 0, news = null, world = null, ticket = 0;
  let slow = 0, quality = 2, tags = [], sent = '', seen = 0;
  const models = new Map(), uniforms = { time: { value: 0 } };
  const loader = new T.GLTFLoader().setMeshoptDecoder(T.MeshoptDecoder);

  function setup() {
    renderer = new T.WebGLRenderer({ canvas: $('scene'), antialias: true, powerPreference: 'high-performance' });
    renderer.toneMapping = T.ACESFilmicToneMapping;
    renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFShadowMap;
    camera = new T.PerspectiveCamera(66, 1, .06, 400); camera.rotation.order = 'YXZ';
    // סביבה פשוטה, אור מלמעלה וכהה מלמטה, כדי שלמשטחים לחים יהיה ברק
    const room = new T.Scene(), box = (c, x, y, z, w, h, d) => { const m = new T.Mesh(new T.BoxGeometry(w, h, d), new T.MeshBasicMaterial({ color: c })); m.position.set(x, y, z); room.add(m); };
    room.background = new T.Color('#6f6664'); box(new T.Color(6, 5.6, 5), 0, 6, 0, 5, .2, 5); box(new T.Color(3, 3, 3.4), 6, 2, 3, .2, 3, 4); box(new T.Color(2.4, 2, 1.8), -6, 1, -3, .2, 3, 4); box('#2a1c1a', 0, -6, 0, 12, .2, 12);
    const pm = new T.PMREMGenerator(renderer); env = pm.fromScene(room, .04).texture; pm.dispose();
    $('scene').addEventListener('webglcontextlost', e => { e.preventDefault(); Log.add('webgl context lost'); });
  }

  function model(name) {
    if (!models.has(name)) models.set(name, loader.loadAsync(`assets/models/${name}.glb`).then(g => { soften(g.scene); return g; }));
    return models.get(name);
  }
  /* מחליק את הפאות של הדגמים, כדי שבעלי החיים והעצים ייראו טבעיים יותר */
  const shared = new T.MeshStandardMaterial({ vertexColors: true, roughness: .82, envMapIntensity: .35 }), glassy = new T.MeshStandardMaterial({ vertexColors: true, roughness: .2, transparent: true, opacity: .45 });
  function soften(root) {
    root.traverse(m => {
      if (!m.isMesh) return;
      m.geometry = T.toCreasedNormals(m.geometry, 1.05);
      m.material = m.material.transparent && m.material.opacity < .95 ? glassy : m.geometry.attributes.color ? shared : m.material;
      m.userData.model = m.castShadow = m.receiveShadow = true; m.frustumCulled = !m.isSkinnedMesh;
    });
  }

  async function start(w, onNews, progress) {
    stop(); const mine = ++ticket; news = onNews; world = w; sent = '';
    if (!renderer) setup();
    const plan = WORLD3D[w.id];
    let done = 0; const list = [...new Set([...(plan.models || []), ...(plan.stage || [])])];
    const loaded = {};
    await Promise.all(list.map(async n => { try { loaded[n] = await model(n); } catch (e) { Log.add('model ' + n + ': ' + e.message); } progress(++done / (list.length + 1)); }));
    if (mine !== ticket) return false;
    try { await document.fonts.load('40px "Suez One"', 'תחנה 1'); } catch {}        // הגופן מצויר על השלטים של התחנות
    await new Promise(r => setTimeout(r, 30));
    if (mine !== ticket) return false;
    Trail.load(plan);
    scene = new T.Scene(); scene.environment = env; scene.environmentIntensity = plan.inside ? .55 : .35; scene.fog = new T.Fog('#000', 5, 50);
    hemi = new T.HemisphereLight('#fff', '#665', 1); sun = new T.DirectionalLight('#fff', 1); head = new T.PointLight('#fff', 0, 0, 1.6);
    scene.add(hemi, sun, sun.target, head);
    sun.castShadow = !plan.inside && quality > 1; sun.shadow.mapSize.set(1024, 1024);
    Object.assign(sun.shadow.camera, { left: -16, right: 16, top: 16, bottom: -16, near: 1, far: 70 }); sun.shadow.bias = -.0006; sun.shadow.normalBias = .05;
    K = Kit({ scene, loaded, uniforms, world: w, plan });
    sky = plan.inside && !plan.outdoor ? null : K.sky(); K.outdoor = plan.outdoor || 0;        // outdoor: עד כאן נמצאים בחוץ, ומשם בתוך הגוף
    plan.build(K); Station.build(K, w); K.packAll();
    zones = plan.zones.map(z => ({ ...z, fog: new T.Color(z.fog), top: new T.Color(z.top || z.fog), low: new T.Color(z.low || z.fog), sky: new T.Color(z.sky || '#ffffff'), ground: new T.Color(z.ground || '#665544'), sunColor: new T.Color(z.sunColor || '#fff3dc'), headColor: new T.Color(z.headColor || '#fff2e6') }));
    makeTags(w); seen = 0;
    size(); Trail.update(0); light(); cull(true);
    try { await renderer.compileAsync(scene, camera); } catch {}
    if (mine !== ticket) return false;
    progress(1);
    last = performance.now(); slow = 0; raf = requestAnimationFrame(tick);
    return true;
  }

  function stop() {
    ticket++; cancelAnimationFrame(raf); $('tags').replaceChildren(); tags = []; Station.stop();
    if (scene) { scene.traverse(o => { if (o.geometry && !o.userData.model) o.geometry.dispose(); }); scene = null; }
    K = null; world = null;
  }

  /* ---------- אור, שמיים וערפל משתנים לאט לאורך המסע ---------- */
  let zones = [];
  const mix = (a, b, k) => a + (b - a) * k, c1 = new T.Color();
  function light() {
    const s = Trail.s; let i = 0;
    while (i < zones.length - 1 && zones[i + 1].s <= s) i++;
    const a = zones[i], b = zones[i + 1] || a, soft = Math.min(8, (b.s - a.s) || 1), k0 = b === a ? 0 : Math.min(1, Math.max(0, (s - b.s + soft) / soft)), k = k0 * k0 * (3 - 2 * k0);
    const n = (key, d) => mix(a[key] ?? d, b[key] ?? d, k), c = (key, out) => out.copy(a[key]).lerp(b[key], k);
    c('fog', scene.fog.color); scene.fog.near = n('near', 8); scene.fog.far = n('far', 60);
    c('sky', hemi.color); c('ground', hemi.groundColor); hemi.intensity = n('hemi', 1.4);
    c('sunColor', sun.color); sun.intensity = n('sun', 2.4); c('headColor', head.color); head.intensity = n('head', 0);
    scene.environmentIntensity = n('env', world && WORLD3D[world.id].inside ? .55 : .35);
    renderer.toneMappingExposure = n('exposure', 1);
    if (sky) { c('top', sky.material.uniforms.top.value); c('low', sky.material.uniforms.low.value); sky.material.uniforms.cloud.value = n('cloud', .5); sky.material.uniforms.night.value = n('night', 0); }
    renderer.setClearColor(c1.copy(scene.fog.color));
  }

  /* מציירים רק מה שקרוב */
  let culled = -99;
  function cull(now) {
    if (!now && Math.abs(Trail.s - culled) < .5) return;
    culled = Trail.s;
    for (const o of K.ranged) o.visible = o.userData.to > Trail.s - K.behind && o.userData.from < (Trail.s < K.outdoor - 8 ? Math.min(Trail.s + 60, K.outdoor + 12) : Trail.s + K.ahead);
    if (sky && K.outdoor) sky.visible = Trail.s < K.outdoor + 8;
  }

  /* ---------- שמות האלמנטים ---------- */
  function makeTags(w) {
    const box = $('tags'); box.replaceChildren();
    tags = w.layer.elements.map((e, i) => {
      const put = K.elements.get(e.kind);
      if (!put) { Log.add('missing ' + e.kind); return null; }
      const b = document.createElement('button'), img = new Image(), t = document.createElement('span'); b.type = 'button'; b.className = 'tag'; b.dataset.kind = e.kind; b.hidden = true;
      img.src = `assets/elements/${e.kind}.svg`; img.alt = ''; t.textContent = e.name; b.append(img, t); box.append(b);
      return { ...put, kind: e.kind, i, b, done: false, w: 0, h: 0, x: 0, y: 0, k: 0 };
    }).filter(Boolean);
  }
  const p3 = new T.Vector3(), q3 = new T.Vector3();
  const spot = (t, out) => { if (t.obj) t.obj.updateWorldMatrix(true, false); return t.obj ? out.copy(t.top).applyMatrix4(t.obj.matrixWorld) : out.copy(t.top); };
  function placeTags(W, H) {
    const live = [];
    for (const t of tags) {
      const d = t.s - Trail.s;
      let show = d > -1.2 && d < K.reach && !Station.hides(t.s);
      if (show) { spot(t, p3).project(camera); show = p3.z < 1 && Math.abs(p3.x) < 1.25 && Math.abs(p3.y) < 1.3; }
      if (show && !t.w) { t.b.hidden = false; t.w = t.b.offsetWidth; t.h = t.b.offsetHeight; }
      if (!show) { if (!t.b.hidden) t.b.hidden = true; t.k = 0; continue; }
      t.d = d; t.x = (p3.x * .5 + .5) * W; t.y = (-p3.y * .5 + .5) * H; live.push(t);
    }
    live.sort((a, b) => a.d - b.d);
    const used = [];
    for (const t of live.slice(0, 5)) {
      const k = Math.min(1, Math.max(.62, 1.15 - Math.max(0, t.d) * .06)), w = t.w * k, h = t.h * k, top = 128, low = H - 150;
      let x = Math.min(W - w / 2 - 6, Math.max(w / 2 + 6, t.x)), y = Math.min(low, Math.max(top + h / 2, t.y - h / 2 - 6));
      for (let n = 0; n < 5; n++) { const hit = used.find(u => Math.abs(u.x - x) < (u.w + w) / 2 + 4 && Math.abs(u.y - y) < (u.h + h) / 2 + 4); if (!hit) break; y = hit.y - (hit.h + h) / 2 - 5; if (y < top) { y = hit.y + (hit.h + h) / 2 + 5; } }
      used.push({ x, y, w, h });
      const edge = Math.abs(t.x - x) > w * .7;
      t.k += ((edge || t.d > K.reach - 1 ? 0 : 1) - t.k) * .2;
      t.b.hidden = false; t.b.style.transform = `translate(${(x - t.w / 2).toFixed(1)}px,${(y - t.h / 2).toFixed(1)}px) scale(${k.toFixed(3)})`; t.b.style.opacity = t.k.toFixed(2); t.b.style.pointerEvents = t.k > .4 ? 'auto' : 'none';
    }
    for (const t of live.slice(5)) t.b.hidden = true;
  }

  /* ---------- פריים ---------- */
  function size() {
    const c = $('scene'), W = c.clientWidth || innerWidth, H = c.clientHeight || innerHeight;
    renderer.setPixelRatio(Math.min(devicePixelRatio || 1, quality > 1 ? 1.75 : quality ? 1.25 : 1)); renderer.setSize(W, H, false);
    camera.aspect = W / H; camera.fov = W > H ? 58 : 72; camera.updateProjectionMatrix();
  }
  addEventListener('resize', () => { if (scene) { size(); for (const t of tags) t.w = 0; } });
  let bob = 0;
  function tick(now) {
    raf = requestAnimationFrame(tick);
    const dt = Math.min(.05, (now - last) / 1000); const real = now - last; last = now;
    if (Card.shown || document.hidden) return;
    // טלפון שמתקשה מקבל קודם פחות פיקסלים ואחר כך בלי צללים
    slow = real > 36 && real < 400 ? slow + 1 : Math.max(0, slow - 1);
    if (slow > 50 && quality && !Engine.fixed) { quality--; slow = 0; if (quality < 1) sun.castShadow = false; size(); Log.add('quality ' + quality); }
    draw(dt);
  }
  function draw(dt) {
    uniforms.time.value += dt; const t = uniforms.time.value;
    Trail.update(dt);
    const v = Trail.view; bob += ((Trail.moving ? 1 : 0) - bob) * Math.min(1, dt * 5);
    camera.position.copy(v.position); camera.position.y += Math.sin(t * 8.2) * .022 * bob;
    camera.rotation.set(v.pitch, v.yaw, Math.sin(t * 4.1) * .004 * bob);
    camera.updateMatrixWorld();
    const c = $('scene'); Station.update(dt, camera, c.clientWidth, c.clientHeight);
    light(); cull(); if (Station.open && head.intensity) head.intensity *= 1.35;
    head.position.set(0, .35, -.3).applyMatrix4(camera.matrixWorld);
    sun.target.position.copy(v.position); sun.position.copy(v.position).add(q3.set(14, 26, 10).multiplyScalar(1));
    if (sky) sky.position.copy(camera.position);
    K.tick(t, dt, Trail.s, camera);
    if (!Engine.blind) renderer.render(scene, camera);
    placeTags(c.clientWidth, c.clientHeight);
    let fresh = null;
    for (const g of tags) if (!g.done && g.s - Trail.s < .6) { g.done = true; seen++; fresh = g; }
    const st = Trail.check(), key = [seen, st.fork, st.both, st.turn, st.aside, st.end, st.gate, Trail.walking].join();
    if (key !== sent || fresh) { sent = key; news({ ...st, fresh, seen, total: tags.length, walking: Trail.walking }); }
  }

  /* לחיצה על האלמנט עצמו: האלמנט הקרוב ביותר לנקודה שנלחצה */
  function pick(x, y) {
    const c = $('scene'), ray = new T.Raycaster(); ray.setFromCamera(new T.Vector2(x / c.clientWidth * 2 - 1, 1 - y / c.clientHeight * 2), camera);
    let best = null, score = 1;
    for (const g of tags) {
      if (g.s - Trail.s < -2 || g.s - Trail.s > K.reach || !g.mid || Station.hides(g.s)) continue;
      if (g.obj) { g.obj.updateWorldMatrix(true, false); q3.copy(g.mid).applyMatrix4(g.obj.matrixWorld); } else q3.copy(g.mid);
      const v = ray.ray.distanceToPoint(q3) / g.r; if (q3.clone().sub(camera.position).dot(ray.ray.direction) < 0) continue;
      if (v < score) { score = v; best = g.kind; }
    }
    return best;
  }
  function choose(side) { if (Trail.choose(side) && K) K.flip(Trail.side); }
  function restart() { Trail.restart(); Station.reset(); seen = 0; for (const t of tags) t.done = false; if (K) K.flip(Trail.side); }
  return { start, stop, pick, choose, restart, draw, fixed: false, blind: false, get kit() { return K; }, get info() { return renderer && renderer.info.render; }, get tags() { return tags; }, get camera() { return camera; } };
})();
const WORLD3D = {};
