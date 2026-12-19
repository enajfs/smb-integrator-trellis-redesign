/* 3D hero: the SMB-Integrator chain mark as two interlocking metal links,
   with OverSight "nodes" orbiting.
   Performance: a pre-rendered still image shows first. Three.js (self-hosted) is only
   downloaded on desktop-size screens with a pointer, without "reduce motion",
   and only once the hero is on screen. Phones and reduced-motion users keep the still. */
(function () {
  var host = document.getElementById('hero3d');
  if (!host) return;
  var mq = window.matchMedia ? window.matchMedia.bind(window) : function () { return { matches: false }; };
  var reduce = mq('(prefers-reduced-motion: reduce)').matches;
  var desktop = mq('(min-width: 900px)').matches && mq('(hover: hover) and (pointer: fine)').matches;
  if (reduce || !desktop || !('IntersectionObserver' in window)) return;

  var started = false;
  var io = new IntersectionObserver(function (en) {
    if (!en[0].isIntersecting || started) return;
    started = true; io.disconnect();
    if (window.THREE) return init();
    var sc = document.createElement('script');
    sc.src = host.getAttribute('data-three');
    sc.async = true;
    sc.onload = init;
    document.head.appendChild(sc);
  }, { rootMargin: '100px' });
  io.observe(host);

  function init() {
  if (!window.THREE) return;
  var THREE = window.THREE;
  var canvas = document.createElement('canvas');
  var gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
  if (!gl) return;

  var renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas: canvas, context: gl, antialias: true, alpha: true });
  } catch (e) { return; }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.outputEncoding = THREE.sRGBEncoding;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  host.appendChild(canvas);

  var scene = new THREE.Scene();
  var camera = new THREE.PerspectiveCamera(32, 1, 0.1, 100);
  camera.position.set(0, 0.4, 9);

  // Soft studio environment so the metal has something to reflect
  var pmrem = new THREE.PMREMGenerator(renderer);
  var env = new THREE.Scene();
  var sky = new THREE.Mesh(new THREE.SphereGeometry(20, 32, 16), new THREE.MeshBasicMaterial({ side: THREE.BackSide, vertexColors: true }));
  var cols = [], pos = sky.geometry.attributes.position, c = new THREE.Color();
  for (var i = 0; i < pos.count; i++) {
    var y = pos.getY(i) / 20;
    c.setRGB(0.93, 0.9, 0.86).lerp(new THREE.Color(0.11, 0.11, 0.18), Math.max(0, -y) * 0.9);
    cols.push(c.r, c.g, c.b);
  }
  sky.geometry.setAttribute('color', new THREE.Float32BufferAttribute(cols, 3));
  env.add(sky);
  function panel(w, h, x, y, z, k) {
    var m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(k, k, k), side: THREE.DoubleSide }));
    m.position.set(x, y, z); m.lookAt(0, 0, 0); env.add(m);
  }
  panel(14, 3, 0, 12, 6, 3.2); panel(4, 12, -12, 2, 4, 1.6); panel(4, 10, 12, 0, -4, 1.2);
  scene.environment = pmrem.fromScene(env, 0.04).texture;

  // Stadium (rounded slot) curve for one chain link
  class Stadium extends THREE.Curve {
    constructor(a, r) { super(); this.a = a; this.r = r; }
    getPoint(t, target) {
      var a = this.a, r = this.r, P = target || new THREE.Vector3();
      var L = 4 * a + 2 * Math.PI * r, s = t * L, ang;
      if (s < 2 * a) return P.set(-a + s, -r, 0);
      s -= 2 * a;
      if (s < Math.PI * r) { ang = -Math.PI / 2 + s / r; return P.set(a + r * Math.cos(ang), r * Math.sin(ang), 0); }
      s -= Math.PI * r;
      if (s < 2 * a) return P.set(a - s, r, 0);
      s -= 2 * a; ang = Math.PI / 2 + s / r;
      return P.set(-a + r * Math.cos(ang), r * Math.sin(ang), 0);
    }
  }
  var geo = new THREE.TubeGeometry(new Stadium(0.62, 0.62), 260, 0.2, 40, true);
  var navy = new THREE.MeshStandardMaterial({ color: new THREE.Color(0x1d2033).convertSRGBToLinear(), metalness: 0.45, roughness: 0.34, envMapIntensity: 0.55 });
  var champ = new THREE.MeshStandardMaterial({ color: new THREE.Color(0xd2c2a6).convertSRGBToLinear(), metalness: 0.85, roughness: 0.28, envMapIntensity: 0.8 });
  var linkA = new THREE.Mesh(geo, navy);
  var linkB = new THREE.Mesh(geo, champ);
  linkA.position.x = -0.66;
  linkB.position.x = 0.66;
  linkB.rotation.x = Math.PI / 2;
  var chain = new THREE.Group();
  chain.add(linkA, linkB);
  chain.rotation.set(0.35, -0.55, 0.12);
  scene.add(chain);

  // Orbit of small nodes: people, suppliers, systems
  var orbit = new THREE.Group();
  var nodeGeo = new THREE.SphereGeometry(0.075, 20, 14);
  var teal = new THREE.MeshStandardMaterial({ color: new THREE.Color(0x66aba0).convertSRGBToLinear(), metalness: 0.2, roughness: 0.4, emissive: 0x1f4a43, emissiveIntensity: 0.4 });
  var ink = new THREE.MeshStandardMaterial({ color: new THREE.Color(0x1c1b2e).convertSRGBToLinear(), metalness: 0.3, roughness: 0.5 });
  var ringPts = [];
  for (var k = 0; k < 140; k++) { var t = k / 140 * Math.PI * 2; ringPts.push(new THREE.Vector3(Math.cos(t) * 2.65, 0, Math.sin(t) * 2.65)); }
  var ring = new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints(ringPts), new THREE.LineBasicMaterial({ color: 0xb4a48c, transparent: true, opacity: 0.55 }));
  orbit.add(ring);
  var nodes = [];
  for (var n = 0; n < 9; n++) {
    var m = new THREE.Mesh(nodeGeo, n % 3 === 0 ? teal : ink);
    m.userData.t = n / 9 * Math.PI * 2;
    orbit.add(m); nodes.push(m);
  }
  orbit.rotation.set(0.42, 0, -0.18);
  scene.add(orbit);

  scene.add(new THREE.HemisphereLight(0xffffff, 0x2a2a3a, 0.6));
  var key = new THREE.DirectionalLight(0xffffff, 1.4); key.position.set(4, 6, 6); scene.add(key);
  var rim = new THREE.DirectionalLight(0x9fd3c9, 0.7); rim.position.set(-6, -2, -4); scene.add(rim);

  function size() {
    var w = host.clientWidth, h = host.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.position.z = w / h < 0.9 ? 11 : 9;
    camera.updateProjectionMatrix();
  }
  size();
  window.addEventListener('resize', size);

  var mx = 0, my = 0, tx = 0, ty = 0;
  host.addEventListener('pointermove', function (e) {
    var r = host.getBoundingClientRect();
    mx = ((e.clientX - r.left) / r.width - 0.5) * 2;
    my = ((e.clientY - r.top) / r.height - 0.5) * 2;
  });
  host.addEventListener('pointerleave', function () { mx = 0; my = 0; });

  var visible = true;
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (en) { visible = en[0].isIntersecting; if (visible && !reduce) loop(); }, { threshold: 0 }).observe(host);
  }
  var clock = new THREE.Clock(), running = false;
  function frame(time) {
    nodes.forEach(function (m, i) {
      var a = m.userData.t + time * 0.18;
      m.position.set(Math.cos(a) * 2.65, Math.sin(time * 0.9 + i) * 0.06, Math.sin(a) * 2.65);
    });
    tx += (mx - tx) * 0.05; ty += (my - ty) * 0.05;
    chain.rotation.y = -0.55 + time * 0.22 + tx * 0.35;
    chain.rotation.x = 0.35 + Math.sin(time * 0.4) * 0.08 + ty * 0.25;
    chain.position.y = Math.sin(time * 0.7) * 0.06;
    orbit.rotation.z = -0.18 + tx * 0.08;
    renderer.render(scene, camera);
  }
  function loop() {
    if (running) return;
    running = true;
    (function tick() {
      if (!visible) { running = false; return; }
      frame(clock.getElapsedTime());
      requestAnimationFrame(tick);
    })();
  }
  host.classList.add('is-ready');
  loop();
  }
})();
