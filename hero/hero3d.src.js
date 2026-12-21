import * as THREE from 'three';
import { SVGLoader } from 'three/examples/jsm/loaders/SVGLoader.js';

(function () {
  var host = document.querySelector('.fn-hero') || document.querySelector('[data-hero3d]');
  if (!host || host.__h3d) return; host.__h3d = 1;
  var reduce = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
  var cv = document.createElement('canvas');
  cv.className = 'fn-hero-3d'; cv.setAttribute('aria-hidden', 'true');
  cv.style.cssText = 'position:absolute;left:0;top:0;width:100%;height:100%;z-index:-1;pointer-events:none;display:block;opacity:0;transition:opacity .8s ease';
  var renderer;
  try { renderer = new THREE.WebGLRenderer({ canvas: cv, antialias: true, alpha: true, powerPreference: 'high-performance' }); } catch (e) { return; }
  Array.prototype.forEach.call(host.querySelectorAll('.fn-hero-topo,.fn-hero-fb'), function (e) { e.style.display = 'none'; });
  if (getComputedStyle(host).position === 'static') host.style.position = 'relative';
  host.insertBefore(cv, host.firstChild);

  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.0;
  var scene = new THREE.Scene();
  var cam = new THREE.PerspectiveCamera(28, 1, 0.1, 100); cam.position.set(0, 0, 12);
  var VH = 2 * Math.tan(THREE.MathUtils.degToRad(14)) * 12, VW = VH;

  /* studio environment: soft pink and peach walls, white strip lights, slate floor for edge contrast */
  function gradTex(stops, w, h) {
    var c = document.createElement('canvas'); c.width = w || 8; c.height = h || 256;
    var g = c.getContext('2d'), gr = g.createLinearGradient(0, 0, 0, c.height);
    stops.forEach(function (s) { gr.addColorStop(s[0], s[1]); }); g.fillStyle = gr; g.fillRect(0, 0, c.width, c.height);
    var t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
  }
  var env = new THREE.Scene();
  env.add(new THREE.Mesh(new THREE.SphereGeometry(20, 32, 16), new THREE.MeshBasicMaterial({ side: THREE.BackSide, map: gradTex([[0, '#ffffff'], [0.35, '#ffe9ec'], [0.6, '#ffe6cf'], [0.8, '#8fa0b3'], [1, '#3f5160']]) })));
  function panel(x, y, z, w, h, col, k) {
    var m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(col).multiplyScalar(k), side: THREE.DoubleSide }));
    m.position.set(x, y, z); m.lookAt(0, 0, 0); env.add(m);
  }
  panel(-9, 7, 6, 10, 3, '#ffffff', 9); panel(10, 3, 4, 3, 12, '#ffffff', 7); panel(0, 12, -2, 14, 4, '#fff2e2', 6);
  panel(-8, -3, 8, 4, 4, '#dda94d', 5); panel(8, -6, 6, 6, 3, '#ffb7c0', 4); panel(0, -2, -12, 16, 8, '#3f5160', 1.2);
  var pm = new THREE.PMREMGenerator(renderer);
  scene.environment = pm.fromScene(env, 0.03).texture; pm.dispose();

  /* backdrop matches the page, so the canvas has no visible edge */
  var backMat = new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false });
  var back = new THREE.Mesh(new THREE.PlaneGeometry(80, 50), backMat); back.position.z = -9; scene.add(back);

  function cardTex() {
    var c = document.createElement('canvas'); c.width = c.height = 512; var g = c.getContext('2d');
    var gr = g.createLinearGradient(0, 0, 512, 512);
    [[0, '#2f5fa8'], [0.2, '#7fa6ee'], [0.4, '#ff9fb6'], [0.58, '#ffc27a'], [0.78, '#f0a92a'], [1, '#e8552a']].forEach(function (s) { gr.addColorStop(s[0], s[1]); });
    g.fillStyle = gr; g.fillRect(0, 0, 512, 512);
    g.translate(256, 256); g.rotate(-0.6);
    [[-210, 26, 'rgba(255,255,255,.95)'], [-120, 8, 'rgba(63,81,96,.85)'], [-40, 46, 'rgba(255,255,255,.85)'], [60, 10, 'rgba(255,255,255,.9)'], [110, 6, 'rgba(63,81,96,.7)'], [170, 34, 'rgba(255,244,214,.95)']].forEach(function (b) { g.fillStyle = b[2]; g.fillRect(b[0], -400, b[1], 800); });
    var t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
  }
  var card = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: cardTex(), depthWrite: false }));
  card.renderOrder = -1; back.renderOrder = -2; scene.add(card);
  card.onBeforeRender = function (rn, sc, cm, ge, mt) { mt.colorWrite = rn.getRenderTarget() !== null; };
  function blobTex() {
    var c = document.createElement('canvas'); c.width = c.height = 128; var g = c.getContext('2d');
    var r = g.createRadialGradient(64, 64, 0, 64, 64, 64); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(0.5, 'rgba(255,255,255,.45)'); r.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = r; g.fillRect(0, 0, 128, 128); return new THREE.CanvasTexture(c);
  }
  var bt = blobTex(), blobs = [];
  [['#ffc9d0', 3.6, -1.1, 0.7, 0.6], ['#ffd9a8', 3.2, 1.2, -0.5, 0.6], ['#e9b95f', 1.8, 0.3, -1.0, 0.4], ['#b9cbe8', 2.8, -0.4, 1.3, 0.45]].forEach(function (b, i) {
    var m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: bt, color: b[0], transparent: true, opacity: b[4], depthWrite: false, toneMapped: false }));
    m.scale.setScalar(b[1]); m.position.set(b[2], b[3], -2.2 - i * 0.5); m.userData = { x: b[2], y: b[3], o: b[4], i: i }; scene.add(m); blobs.push(m);
  });

  /* the mark, extruded from the logo outline */
  var data = new SVGLoader().parse('<svg xmlns="http://www.w3.org/2000/svg"><path fill-rule="evenodd" d="' + __LOGO__ + '"/></svg>');
  var shapes = []; data.paths.forEach(function (p) { shapes = shapes.concat(p.toShapes()); });
  var geo = new THREE.ExtrudeGeometry(shapes, { depth: 170, bevelEnabled: true, bevelThickness: 46, bevelSize: 30, bevelOffset: -30, bevelSegments: 10, curveSegments: 28 });
  geo.rotateX(Math.PI); geo.center(); geo.computeBoundingBox();
  var size = new THREE.Vector3(); geo.boundingBox.getSize(size); geo.scale(1 / size.y, 1 / size.y, 1 / size.y);
  var glass = new THREE.MeshPhysicalMaterial({ color: 0xffffff, metalness: 0, roughness: 0.015, transmission: 1, thickness: 0.8, ior: 1.52, attenuationColor: new THREE.Color('#ffffff'), attenuationDistance: 50, clearcoat: 1, clearcoatRoughness: 0.02, envMapIntensity: 1.15, iridescence: 0.55, iridescenceIOR: 1.3, specularIntensity: 1 });
  if ('dispersion' in glass) glass.dispersion = 7;
  var rig = new THREE.Group(), spin = new THREE.Group(), mark = new THREE.Mesh(geo, glass);
  spin.add(mark); rig.add(spin); scene.add(rig);
  var key = new THREE.DirectionalLight(0xffffff, 1.2); key.position.set(-4, 6, 8); scene.add(key);

  /* gold trail: a camera-facing ribbon through the mark's recent positions */
  var N = 44, hist = [], tpos = new Float32Array(N * 2 * 3), tcol = new Float32Array(N * 2 * 4), tidx = [];
  for (var i = 0; i < N - 1; i++) { var a = i * 2; tidx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
  var tgeo = new THREE.BufferGeometry();
  tgeo.setAttribute('position', new THREE.BufferAttribute(tpos, 3)); tgeo.setAttribute('color', new THREE.BufferAttribute(tcol, 4)); tgeo.setIndex(tidx);
  var trail = new THREE.Mesh(tgeo, new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, side: THREE.DoubleSide, toneMapped: false }));
  trail.frustumCulled = false; scene.add(trail);
  var cHead = new THREE.Color('#DDA94D'), cTail = new THREE.Color('#E06034'), cTmp = new THREE.Color();
  var trailA = 0;
  function drawTrail(S) {
    for (var i = 0; i < N; i++) {
      var p = hist[Math.min(i, hist.length - 1)], pa = hist[Math.max(0, Math.min(i - 1, hist.length - 1))], pb = hist[Math.min(i + 1, hist.length - 1)];
      var dx = pa.x - pb.x, dy = pa.y - pb.y, l = Math.sqrt(dx * dx + dy * dy) || 1, k = 1 - i / (N - 1);
      var w = 0.03 * S * Math.pow(k, 1.1) * Math.sin(Math.min(1, i / 5) * Math.PI / 2 + 0.0001), nx = -dy / l * w, ny = dx / l * w, o = i * 6, c = i * 8;
      tpos[o] = p.x + nx; tpos[o + 1] = p.y + ny; tpos[o + 2] = p.z - 0.35; tpos[o + 3] = p.x - nx; tpos[o + 4] = p.y - ny; tpos[o + 5] = p.z - 0.35;
      cTmp.copy(cHead).lerp(cTail, 1 - k); var al = trailA * Math.pow(k, 1.2);
      tcol[c] = tcol[c + 4] = cTmp.r; tcol[c + 1] = tcol[c + 5] = cTmp.g; tcol[c + 2] = tcol[c + 6] = cTmp.b; tcol[c + 3] = tcol[c + 7] = al;
    }
    tgeo.attributes.position.needsUpdate = true; tgeo.attributes.color.needsUpdate = true;
  }

  var S = 3, rest = new THREE.Vector3(), W = 1, H = 1, dark = false;
  function theme() {
    var el = document.body, bg = 'rgb(255,255,255)';
    while (el) { var b = getComputedStyle(el).backgroundColor; if (b && b !== 'transparent' && !/rgba\(.*,\s*0\)$/.test(b)) { bg = b; break; } el = el.parentElement; }
    backMat.color.setStyle(bg); var hsl = {}; backMat.color.getHSL(hsl); dark = hsl.l < 0.4;
    blobs.forEach(function (m) { m.material.opacity = m.userData.o * (dark ? 0.32 : 1); });
    glass.envMapIntensity = dark ? 0.9 : 1.15;
  }
  function layout() {
    W = host.clientWidth || 1; H = host.clientHeight || 1;
    renderer.setSize(W, H, false); cam.aspect = W / H; cam.updateProjectionMatrix(); VW = VH * cam.aspect;
    var wide = cam.aspect > 1.15;
    S = Math.min(wide ? VH * 0.36 : VH * 0.4, VW * 0.8);
    rest.set(0, wide ? -VH * 0.31 : -VH * 0.26, 0);
  }
  var ptr = { x: 0, y: 0, tx: 0, ty: 0 }, sp = 0, t0 = performance.now(), last = t0, visible = true, raf = 0, intro = reduce ? 1 : 0, prev = new THREE.Vector3(), speed = 0;
  window.addEventListener('pointermove', function (e) { ptr.tx = (e.clientX / window.innerWidth) * 2 - 1; ptr.ty = (e.clientY / window.innerHeight) * 2 - 1; }, { passive: true });
  function ease(x) { return 1 - Math.pow(1 - x, 3); }
  function easeBack(x) { var c1 = 1.4, c3 = c1 + 1; return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2); }
  function frame(now) {
    raf = 0; var dt = Math.min(0.05, (now - last) / 1000); last = now; var t = (now - t0) / 1000;
    if (intro < 1) intro = Math.min(1, intro + dt / 2.1);
    var r = host.getBoundingClientRect(), target = Math.max(0, Math.min(1, -r.top / (H * 0.85)));
    sp += (target - sp) * Math.min(1, dt * 5); ptr.x += (ptr.tx - ptr.x) * Math.min(1, dt * 3); ptr.y += (ptr.ty - ptr.y) * Math.min(1, dt * 3);
    var e = easeBack(ease(intro)), inv = 1 - ease(intro), fl = Math.pow(sp, 1.5);
    rig.position.set(rest.x - inv * VW * 0.75 + fl * VW * 0.62 + Math.sin(t * 0.6) * 0.05, rest.y - inv * inv * VH * 0.8 + Math.pow(sp, 1.15) * VH * 0.75 + Math.sin(t * 0.9) * 0.07 * S * 0.3, -inv * 3 - sp * 2.5);
    rig.scale.setScalar(S * (0.55 + 0.45 * e) * (1 - 0.4 * sp));
    spin.rotation.set(ptr.y * 0.22 + Math.sin(t * 0.5) * 0.06 - sp * 0.5, Math.sin(t * 0.33) * 0.55 + ptr.x * 0.45 + inv * 2.4 + sp * 1.6, Math.sin(t * 0.4) * 0.04 - inv * 1.1 - sp * 0.55);
    blobs.forEach(function (m) { var u = m.userData; m.position.x = rest.x + (u.x + Math.sin(t * 0.21 + u.i * 1.7) * 0.6) * S * 0.33; m.position.y = rest.y + (u.y + Math.cos(t * 0.17 + u.i * 2.3) * 0.5) * S * 0.33; m.scale.setScalar(S * 0.42 * [3.6, 3.2, 1.8, 2.8][u.i] / 2); });
    card.position.set(rig.position.x + Math.sin(t * 0.27) * 0.25 * S, rig.position.y + Math.cos(t * 0.21) * 0.2 * S, rig.position.z - 1.1); card.scale.setScalar(rig.scale.x * 2.6); card.rotation.z = t * 0.08 + sp * 1.2;
    var v = rig.position.distanceTo(prev) / Math.max(dt, 0.001); prev.copy(rig.position); speed += (v - speed) * Math.min(1, dt * 8);
    var want = Math.max(0, Math.min(1, (speed - 0.25) / 1.6)); trailA += (want - trailA) * Math.min(1, dt * (want > trailA ? 10 : 2.2));
    hist.unshift(rig.position.clone()); if (hist.length > N) hist.pop();
    drawTrail(S); renderer.render(scene, cam);
    if (!reduce && visible && !document.hidden) raf = requestAnimationFrame(frame);
  }
  function kick() { if (!raf) { last = performance.now(); raf = requestAnimationFrame(frame); } }
  theme(); layout(); for (var j = 0; j < N; j++) hist.push(new THREE.Vector3(rest.x - VW * 0.75, rest.y - VH * 0.8, -3));
  prev.copy(hist[0]);
  if ('ResizeObserver' in window) new ResizeObserver(function () { layout(); kick(); }).observe(host); else window.addEventListener('resize', function () { layout(); kick(); });
  if ('IntersectionObserver' in window) new IntersectionObserver(function (es) { visible = es[0].isIntersecting; if (visible) kick(); }, { rootMargin: '120px' }).observe(host);
  document.addEventListener('visibilitychange', function () { if (!document.hidden) kick(); });
  new MutationObserver(function () { theme(); kick(); }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme', 'class'] });
  window.__hero3d = { step: function (ms) { frame(last + ms); }, set: function (o) { if (o.intro != null) intro = o.intro; } };
  kick(); requestAnimationFrame(function () { cv.style.opacity = '1'; });
})();
