/* Vale de Jade — original procedural art and solo gameplay. Three.js r160 / MIT. */
(() => {
  "use strict";
  const $ = (s) => document.getElementById(s),
    T = THREE;
  let renderer;
  try {
    renderer = new T.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
  } catch (e) {
    $("introText").textContent =
      "Não foi possível iniciar o 3D. Abra no Chrome ou Edge com aceleração gráfica ativada.";
    $("start").hidden = true;
    return;
  }
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.7));
  renderer.setSize(innerWidth, innerHeight);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFSoftShadowMap;
  renderer.outputColorSpace = T.SRGBColorSpace;
  renderer.toneMapping = T.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.18;
  $("world").appendChild(renderer.domElement);
  const scene = new T.Scene();
  scene.background = new T.Color("#aec9c6");
  scene.fog = new T.FogExp2("#aec9c6", 0.008);
  const camera = new T.PerspectiveCamera(52, innerWidth / innerHeight, 0.08, 420),
    clock = new T.Clock();
  const ambient = new T.HemisphereLight(0xfff4d9, 0x658c83, 1.7);
  scene.add(ambient);
  const sun = new T.DirectionalLight(0xffe9c5, 2.1);
  sun.position.set(-22, 40, 18);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -45, right: 45, top: 45, bottom: -45, near: 1, far: 110 });
  sun.shadow.bias = -0.0006;
  sun.shadow.normalBias = 0.045;
  scene.add(sun);
  const M = JadeModels.create(T);
  const mats = new Map();
  function mat(c) {
    if (!mats.has(c)) {
      const m = new T.MeshStandardMaterial({ color: c, roughness: 0.82, metalness: 0.02 });
      m.userData.shared = true;
      mats.set(c, m);
    }
    return mats.get(c);
  }
  function mesh(g, c, x = 0, y = 0, z = 0, parent = scene) {
    const m = new T.Mesh(g, typeof c === "string" || typeof c === "number" ? mat(c) : c);
    m.position.set(x, y, z);
    if (!g.boundingSphere) g.computeBoundingSphere();
    m.castShadow = g.boundingSphere.radius > 0.45;
    m.receiveShadow = true;
    parent.add(m);
    return m;
  }
  function box(w, h, d, c, x, y, z, p) {
    return mesh(new T.BoxGeometry(w, h, d), c, x, y, z, p);
  }
  function ball(r, c, x, y, z, p, s = 1) {
    const m = mesh(new T.IcosahedronGeometry(r, 2), c, x, y, z, p);
    m.scale.y = s;
    return m;
  }
  function cyl(rt, rb, h, c, x, y, z, p, n = 10) {
    return mesh(new T.CylinderGeometry(rt, rb, h, n), c, x, y, z, p);
  }
  function ring(r, c, x, z, y = 0.07) {
    const m = mesh(
      new T.RingGeometry(r - 0.035, r, 64),
      new T.MeshBasicMaterial({ color: c, transparent: true, opacity: 0.7, side: T.DoubleSide }),
      x,
      y,
      z,
    );
    m.rotation.x = -Math.PI / 2;
    return m;
  }
  let seed = 42;
  function rnd() {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  }
  const between = (a, b) => a + rnd() * (b - a);
  const floor = cyl(37, 34, 2.5, "#89a47a", 0, -1.35, 0, scene, 80);
  cyl(34, 26, 9, "#688982", 0, -7, 0, scene, 32);
  const cameraOccluders = [];
  const obstacles = [];
  function obstacle(x, z, r) {
    obstacles.push({ x, z, r });
  }
  // Stone walkways and the engraved central cultivation court.
  for (let i = -15; i <= 14; i++) {
    let z = i * 1.9;
    for (let j = -1; j <= 1; j++) {
      const b = box(1.72, 0.1, 1.75, (i + j) % 3 === 0 ? "#bdc1a5" : "#ccd0b5", j * 1.86, 0.015, z);
      b.rotation.y = between(-0.025, 0.025);
    }
  }
  cyl(6.1, 6.1, 0.13, "#c4cbb0", 0, 0.06, 4, scene, 64);
  for (const r of [4.3, 4.5, 5.6]) ring(r, "#819d8a", 0, 4, 0.14);
  for (let i = 0; i < 8; i++) {
    let a = (i * Math.PI) / 4;
    const b = box(0.22, 0.03, 1, "#8ca591", Math.sin(a) * 5, 0.15, 4 + Math.cos(a) * 5);
    b.rotation.y = a;
  }
  // Pond, lotus leaves and an arched footbridge.
  const pond = mesh(
    new T.CircleGeometry(7.4, 64),
    new T.MeshPhongMaterial({ color: "#59a6a3", transparent: true, opacity: 0.83, shininess: 90 }),
    -13,
    0.04,
    3,
  );
  pond.rotation.x = -Math.PI / 2;
  pond.scale.y = 0.7;
  for (let i = 0; i < 32; i++) {
    const a = (i / 32) * Math.PI * 2;
    ball(between(0.45, 0.85), "#92aaa0", -13 + Math.cos(a) * 7.6, 0.25, 3 + Math.sin(a) * 5.3, scene, 0.65);
  }
  for (let i = 0; i < 13; i++) {
    let x = -13 + between(-5, 5),
      z = 3 + between(-3, 3);
    const leaf = cyl(0.5, 0.5, 0.025, "#548c68", x, 0.09, z, scene, 12);
    if (i % 3 === 0) {
      for (let j = 0; j < 5; j++) {
        let a = j * 1.256;
        ball(0.17, "#f0c6c9", x + Math.cos(a) * 0.15, 0.2, z + Math.sin(a) * 0.15, scene, 1.2);
      }
    }
  }
  for (let i = 0; i < 20; i++) {
    // The footbridge spans the whole pond, bank to bank.
    let x = -21 + i * 0.8,
      y = 0.3 + Math.sin((i / 19) * Math.PI) * 1.05;
    box(0.82, 0.16, 2.4, "#a98361", x, y, 3);
    for (let side of [-1, 1]) {
      if (i % 3 === 0) cyl(0.08, 0.09, 1.2, "#764f45", x, y + 0.6, 3 + side * 1.15);
      box(0.84, 0.1, 0.1, "#9c6150", x, y + 1.13, 3 + side * 1.15);
    }
  }
  // Stylized multi-tier shrine with swept roof corners.
  function roof(w, d, y, p) {
    const verts = [],
      idx = [];
    const levels = [
      { w: w * 0.13, d: d * 0.13, y: y + 1.25 },
      { w: w * 0.4, d: d * 0.4, y: y + 0.45 },
      { w: w * 0.5, d: d * 0.5, y: y + 0.16 },
      { w: w * 0.58, d: d * 0.58, y: y + 0.5 },
    ];
    for (const l of levels)
      for (const [a, b] of [
        [-1, -1],
        [1, -1],
        [1, 1],
        [-1, 1],
      ])
        verts.push(a * l.w, l.y, b * l.d);
    for (let k = 0; k < 3; k++)
      for (let j = 0; j < 4; j++) {
        let a = k * 4 + j,
          b = k * 4 + ((j + 1) % 4);
        idx.push(a, b, a + 4, b, b + 4, a + 4);
      }
    const geo = new T.BufferGeometry();
    geo.setAttribute("position", new T.Float32BufferAttribute(verts, 3));
    geo.setIndex(idx);
    geo.computeVertexNormals();
    mesh(geo, new T.MeshToonMaterial({ color: "#426b64", side: T.DoubleSide }), 0, 0, 0, p);
    for (let sx of [-1, 1]) for (let sz of [-1, 1]) ball(0.13, "#d5bc79", sx * w * 0.58, y + 0.53, sz * d * 0.58, p);
    box(w * 0.25, 0.12, 0.16, "#c2ad77", 0, y + 1.26, 0, p);
  }
  function temple(x, z, scale = 1) {
    let p = new T.Group();
    scene.add(p);
    p.position.set(x, 0, z);
    p.scale.setScalar(scale);
    box(8, 0.45, 6, "#a2b2a0", 0, 0.2, 0, p);
    box(7.2, 0.35, 5.2, "#d0ccb0", 0, 0.6, 0, p);
    box(5.7, 3.4, 3.9, "#e5d9b8", 0, 2.35, 0, p);
    for (let sx of [-1, 1])
      for (let sz of [-1, 1]) {
        cyl(0.17, 0.22, 3.8, "#9d5544", sx * 3, 0.1 + 2, sz * 2.05, p);
        box(0.45, 0.15, 0.45, "#dfc58a", sx * 3, 3.65, sz * 2.05, p);
      }
    box(1.4, 2.7, 0.12, "#4e6260", 0, 2, 2, p);
    for (let sx of [-1, 1]) {
      box(1.25, 1.25, 0.12, "#6f8979", sx * 1.9, 2.55, 2.02, p);
      for (let j = -1; j <= 1; j++) box(0.055, 1.3, 0.05, "#d1bd8c", sx * 1.9 + j * 0.33, 2.55, 2.1, p);
    }
    roof(8, 6, 4, p);
    box(3, 1.65, 2.6, "#e5d9b8", 0, 5.8, 0, p);
    roof(5.4, 4.6, 6.4, p);
    cyl(0.07, 0.16, 1.2, "#c9b071", 0, 8.1, 0, p);
    ball(0.22, "#e0c787", 0, 8.8, 0, p);
    for (let i = 0; i < 4; i++) box(3, 0.15, 1, "#c8c8ac", 0, 0.08 + i * 0.12, 4 - i * 0.55, p);
    obstacle(x, z, 4 * scale);
    cameraOccluders.push(p);
    return p;
  }
  temple(0, -23, 1.25);
  temple(19, 13, 0.65);
  temple(-24, -11, 0.55);
  function gate(x, z) {
    for (let sx of [-1, 1]) {
      cyl(0.25, 0.35, 5, "#aa6650", x + sx * 3, 2.5, z);
      cyl(0.5, 0.5, 0.3, "#bdbb9b", x + sx * 3, 0.15, z);
    }
    box(7.7, 0.38, 0.55, "#824c42", x, 4.7, z);
    box(6.8, 0.3, 0.55, "#b77354", x, 3.8, z);
    const p = new T.Group();
    scene.add(p);
    p.position.set(x, 0, z);
    roof(7.3, 1.6, 4.9, p);
    box(1.1, 1.05, 0.16, "#284e47", x, 4.1, z + 0.36);
  }
  gate(0, 20);
  function tree(x, z, s = 1, pink = false) {
    const p = new T.Group();
    p.position.set(x, 0, z);
    p.scale.setScalar(s);
    scene.add(p);
    const trunk = cyl(0.2, 0.4, 3.5, "#6b6b53", 0, 1.75, 0, p, 7);
    trunk.rotation.z = 0.12;
    for (let j = 0; j < 3; j++) {
      const b = cyl(0.09, 0.19, 2, "#6b6b53", j - 1, 3, 0, p, 6);
      b.rotation.z = (j - 1) * -0.7;
    }
    const colors = pink ? ["#e8b6bd", "#edc6c8", "#dca2b1"] : ["#6e956d", "#85a37a", "#577e63"];
    for (let j = 0; j < 7; j++) {
      let a = j * 2.4;
      ball(between(1.1, 1.7), colors[j % 3], Math.cos(a) * 1.3, 3.9 + rnd(), Math.sin(a) * 1.2, p, 0.7);
    }
    obstacle(x, z, 0.6 * s);
    cameraOccluders.push(p);
  }
  for (const [x, z, s] of [
    [-7, 13, 1.3],
    [18, 22, 1.2],
    [-7, -13, 1.4],
    [8, -16, 1.3],
    [21, -9, 1.5],
    [-25, 9, 1.2],
    [14, 6, 0.9],
  ])
    tree(x, z, s, true);
  for (let i = 0; i < 35; i++) {
    let a = rnd() * 6.28,
      r = between(25, 35),
      x = Math.cos(a) * r,
      z = Math.sin(a) * r;
    if (Math.abs(x) < 5 || (Math.abs(x) > 25 && Math.abs(z) < 3.5)) continue;
    tree(x, z, between(0.7, 1.3), i % 5 === 0);
  }
  function lantern(x, z) {
    cyl(0.09, 0.12, 2.2, "#6a6450", x, 1.1, z);
    box(0.9, 0.12, 0.9, "#5d7364", x, 2.6, z);
    cyl(0.36, 0.3, 0.62, "#edbd76", x, 2.23, z, scene, 6);
    box(0.65, 0.13, 0.65, "#a49670", x, 1.85, z);
    const glow = ball(0.25, new T.MeshBasicMaterial({ color: "#ffe5a2" }), x, 2.23, z);
  }
  for (let z = -17; z <= 20; z += 7) {
    lantern(-3.8, z);
    lantern(3.8, z);
  }
  // Ground detail and distant floating mountains.
  const grassTufts = [];
  for (let i = 0; i < 210; i++) {
    let x = between(-33, 33),
      z = between(-33, 33);
    if (
      Math.hypot(x, z) > 34 ||
      Math.abs(x) < 4 ||
      Math.hypot(x, z - 4) < 6 ||
      (x + 13) ** 2 / 60 + (z - 3) ** 2 / 30 < 1
    )
      continue;
    for (let j = 0; j < 3; j++) grassTufts.push([x + j * 0.15, z, between(-0.3, 0.3), i % 8 === 0]);
    if (i % 12 === 0) ball(between(0.6, 1.2), "#93a89a", x, 0.25, z, scene, 0.65);
  }
  // Sanctuary grass as two instanced meshes instead of hundreds of separate cones.
  for (const blossom of [false, true]) {
    const list = grassTufts.filter((t) => t[3] === blossom),
      inst = new T.InstancedMesh(new T.ConeGeometry(0.13, 0.5, 3), mat(blossom ? "#e1c9b0" : "#79966e"), list.length),
      d = new T.Object3D();
    list.forEach(([x, z, rz], i) => {
      d.position.set(x, 0.2, z);
      d.rotation.set(0, 0, rz);
      d.updateMatrix();
      inst.setMatrixAt(i, d.matrix);
    });
    inst.receiveShadow = true;
    scene.add(inst);
  }
  for (let i = 0; i < 23; i++) {
    let a = (i / 23) * 6.28,
      r = between(135, 170),
      x = Math.cos(a) * r,
      z = Math.sin(a) * r,
      h = between(15, 42);
    const m = cyl(between(2, 5), between(5, 10), h, i % 2 ? "#7eaaa4" : "#92b8af", x, h * 0.15 - 10, z, scene, 7);
    ball(5, "#80a791", x, h * 0.65 - 10, z, scene, 0.45);
  }
  // Painted ground, cloud banks, roof ribs and moving water highlights.
  const terrainCanvas = document.createElement("canvas");
  terrainCanvas.width = terrainCanvas.height = 1024;
  const tc = terrainCanvas.getContext("2d");
  tc.fillStyle = "#829565";
  tc.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 19000; i++) {
    let x = rnd() * 1024,
      y = rnd() * 1024,
      r = between(0.4, 4);
    tc.fillStyle = ["#a2ad7a", "#71885f", "#bec298", "#8f9e6c"][i % 4];
    tc.globalAlpha = 0.2;
    tc.beginPath();
    tc.ellipse(x, y, r, r * 0.5, 0, 0, 7);
    tc.fill();
  }
  tc.globalAlpha = 1;
  const terrainTexture = new T.CanvasTexture(terrainCanvas);
  terrainTexture.colorSpace = T.SRGBColorSpace;
  terrainTexture.anisotropy = renderer.capabilities.getMaxAnisotropy();
  floor.material = new T.MeshStandardMaterial({ map: terrainTexture, color: "#d3ddb3", roughness: 1 });
  const sky = mesh(
    new T.SphereGeometry(330, 32, 16),
    new T.ShaderMaterial({
      side: T.BackSide,
      depthWrite: false,
      uniforms: { top: { value: new T.Color("#4f8fba") }, bottom: { value: new T.Color("#e4d9b1") } },
      vertexShader:
        "varying vec3 vPosition;void main(){vPosition=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}",
      fragmentShader:
        "uniform vec3 top;uniform vec3 bottom;varying vec3 vPosition;void main(){float t=smoothstep(-5.0,110.0,vPosition.y);gl_FragColor=vec4(mix(bottom,top,t),1.0);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}",
    }),
  );
  sky.castShadow = false;
  sky.receiveShadow = false;
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2;
    const cloud = new T.Group();
    scene.add(cloud);
    cloud.position.set(Math.sin(a) * 85, between(18, 32), Math.cos(a) * 85);
    for (let j = 0; j < 5; j++) {
      const puff = ball(
        between(4, 8),
        new T.MeshBasicMaterial({ color: "#ebeee0", transparent: true, opacity: 0.72 }),
        j * 5,
        between(-1, 1),
        0,
        cloud,
        0.28,
      );
      puff.castShadow = false;
    }
  }
  const waterRings = [];
  for (let i = 0; i < 6; i++) {
    const r = ring(1 + i * 0.6, "#c1ece0", -13, 3, 0.075);
    r.scale.y = 0.65;
    waterRings.push(r);
  }
  for (let i = 0; i < 22; i++) {
    const x = between(-28, 28),
      z = between(-28, 28);
    if (Math.abs(x) < 5 || Math.hypot(x, z) > 31) continue;
    const flower = new T.Group();
    scene.add(flower);
    flower.position.set(x, 0, z);
    for (let j = 0; j < 4; j++) {
      let a = j * 1.57;
      ball(0.11, i % 2 ? "#e8bfd5" : "#e9d8a2", Math.cos(a) * 0.14, 0.35, Math.sin(a) * 0.14, flower, 0.6);
    }
    cyl(0.02, 0.025, 0.3, "#496e48", 0, 0.15, 0, flower, 5);
  }
  // Character models live in models.js (cel-shaded, merged parts, per-class costumes).
  function human(style) {
    const p = M.human(style);
    scene.add(p);
    return p;
  }
  const player = human();
  player.position.set(0, 0, 8);
  player.rotation.y = Math.PI;
  const playerRing = ring(0.82, "#e0ce8d", 0, 8);
  function fox() {
    const p = M.fox();
    scene.add(p);
    return p;
  }
  const pet = fox();
  pet.position.set(-1, 0, 9);
  const enemies = [],
    effects = [],
    floaters = [],
    keys = {};
  let running = false,
    started = false,
    time = 0,
    zoom = 1,
    hp = 100,
    mp = 100,
    kills = 0,
    level = 1,
    xp = 0,
    won = false,
    boss = null,
    destination = null,
    selected = null,
    attackAnim = 0,
    toastTimer = 0;
  const cds = [0, 0, 0],
    maxCds = [0.5, 5, 9];
  const CLASSES = {
    sword: {
      name: "Espadachim",
      path: "CAMINHO DO JADE",
      color: "#5ab6aa",
      range: 3.3,
      damage: 23,
      armor: 1,
      regen: 5,
      skills: ["Corte de jade", "Dança das lâminas", "Lótus vital"],
      icons: ["⚔", "✺", "❀"],
      costs: [0, 22, 25],
      cooldowns: [0.48, 4.5, 8],
      area: 5.2,
      aoe: 44,
      heal: 45,
    },
    mage: {
      name: "Arcanista",
      path: "CAMINHO DAS ESTRELAS",
      color: "#b39aed",
      range: 12,
      damage: 26,
      armor: 1.2,
      regen: 7,
      skills: ["Orbe astral", "Nova espiritual", "Fonte lunar"],
      icons: ["✧", "✵", "☽"],
      costs: [0, 30, 28],
      cooldowns: [0.65, 6, 9],
      area: 4.5,
      aoe: 70,
      heal: 40,
    },
    summoner: {
      name: "Invocador",
      path: "CAMINHO DAS TREVAS",
      color: "#b38afa",
      range: 11,
      damage: 17,
      armor: 1.05,
      regen: 7,
      skills: ["Dardo sombrio", "Pacto das trevas", "Ritual das almas"],
      icons: ["☾", "♟", "☄"],
      costs: [0, 30, 25],
      cooldowns: [0.7, 12, 10],
      area: 4.5,
      aoe: 0,
      heal: 30,
    },
    guardian: {
      name: "Guardião solar",
      path: "CAMINHO DO SOL",
      color: "#edb460",
      range: 3.8,
      damage: 29,
      armor: 0.72,
      regen: 5,
      skills: ["Lança solar", "Impacto do sol", "Égide dourada"],
      icons: ["♜", "☀", "◈"],
      costs: [0, 25, 30],
      cooldowns: [0.8, 6, 11],
      area: 4.5,
      aoe: 48,
      heal: 30,
    },
  };
  let classId = "sword",
    profileName = "",
    profileSaved = false,
    shieldTime = 0,
    combo = 0,
    comboTimer = 0;
  let browserStorage;
  try {
    browserStorage = window.localStorage;
  } catch (e) {
    browserStorage = {
      getItem() {
        throw e;
      },
      setItem() {
        throw e;
      },
    };
  }
  const characterStore = new JadeStorage.CharacterStore(browserStorage);
  let selectedSlot = -1,
    activeSlot = -1,
    menuMode = "roster",
    saveTimer = 0,
    saveRequested = false,
    lastSaveAt = 0;
  const START_ENEMIES = [
    [8, 2],
    [14, -5],
    [7, -9],
    [-8, -5],
    [-12, -14],
  ];
  const shieldVisual = mesh(
    new T.SphereGeometry(1.3, 24, 16),
    new T.MeshBasicMaterial({ color: "#ffd586", transparent: true, opacity: 0.13, wireframe: true, depthWrite: false }),
  );
  shieldVisual.visible = false;
  shieldVisual.castShadow = false;
  const config = () => CLASSES[classId];
  const nextXP = () => 100 + (level - 1) * 50;
  let camDistance = 30,
    camYaw = 0.48,
    camPitch = 0.72,
    camMode = 0,
    dragging = false,
    lastPointer = null;
  const camRay = new T.Raycaster(),
    camAim = new T.Vector3(),
    camWanted = new T.Vector3();
  function setDistance(d) {
    camDistance = T.MathUtils.clamp(d, 4, 44);
    camPitch = T.MathUtils.lerp(0.13, 0.85, (camDistance - 4) / 40);
    $("cameraRange").value = camDistance;
    camMode = camDistance < 9 ? 2 : camDistance < 21 ? 1 : 0;
    $("cameraBtn").querySelector("span").textContent = ["Clássica", "Aventura", "Terceira pessoa"][camMode];
    document.body.classList.toggle("closeCamera", camMode === 2);
  }
  function cycleCamera() {
    const mode = (camMode + 1) % 3;
    setDistance([24, 14, 5.5][mode]);
  }
  $("cameraBtn").onclick = cycleCamera;
  $("cameraRange").oninput = (e) => setDistance(Number(e.target.value));
  function awardXP(amount) {
    xp += amount;
    while (xp >= nextXP()) {
      xp -= nextXP();
      level++;
      hp = 100;
      mp = 100;
      toast("Cultivo elevado · Nível " + level);
      burst(player.position.x, player.position.z, "#ffdf89", 36);
    }
  }
  function applyClass() {
    const c = config();
    maxCds.splice(0, 3, ...c.cooldowns);
    $("playerName").textContent = profileName || "Novo discípulo";
    $("classTitle").textContent = c.name.toUpperCase() + " · " + c.path;
    document.querySelectorAll("[data-class]").forEach((b) => {
      b.classList.toggle("selected", b.dataset.class === classId);
      b.setAttribute("aria-pressed", b.dataset.class === classId ? "true" : "false");
    });
    $("classSummary").textContent = c.name + " · " + c.skills.join(" / ");
    document.querySelectorAll("[data-skill]").forEach((b, i) => {
      b.querySelector("span").textContent = c.skills[i];
      b.querySelector("b").textContent = c.icons[i];
      b.title = `${i + 1} — ${c.skills[i]} | ${c.costs[i]} energia | ${c.cooldowns[i]}s recarga`;
    });
    M.setClassLook(player, classId, c.color);
  }
  document.querySelectorAll("[data-class]").forEach(
    (b) =>
      (b.onclick = () => {
        if (menuMode !== "create") return;
        classId = b.dataset.class;
        applyClass();
      }),
  );
  function renderSlots() {
    const wrap = $("slotCards");
    wrap.replaceChildren();
    characterStore.data.slots.forEach((slot, i) => {
      const button = document.createElement("button");
      button.className = "slotCard" + (selectedSlot === i ? " chosen" : "") + (slot ? " occupied" : " empty");
      button.dataset.slot = i;
      button.setAttribute("aria-pressed", selectedSlot === i ? "true" : "false");
      const number = document.createElement("small");
      number.textContent = "VAGA 0" + (i + 1);
      const icon = document.createElement("span");
      icon.className = "slotIcon";
      icon.textContent = slot ? CLASSES[slot.classId].icons[0] : "＋";
      const title = document.createElement("b");
      title.textContent = slot ? slot.name : "Criar personagem";
      const detail = document.createElement("p");
      detail.textContent = slot
        ? CLASSES[slot.classId].name + " · Nível " + slot.state.level
        : "Um novo caminho espera por você.";
      const status = document.createElement("div");
      status.className = "slotProgress";
      const dead = slot?.state.enemies?.filter((e) => e.id < 5 && !e.alive).length || 0;
      const qs = slot?.state.quests || {},
        doneCount = Object.values(qs).filter((v) => v === "done").length,
        pages = slot?.state.journey?.lore?.pages?.length || 0;
      status.textContent = slot
        ? slot.state.journey?.finalWon
          ? "✧ Esquecimento adormecido · " + doneCount + " missões · " + pages + " crônicas"
          : slot.state.enemies?.some((e) => e.id === 5 && !e.alive)
            ? doneCount + " missões concluídas · " + pages + " crônicas"
            : dead + " / 5 espíritos purificados"
        : "Vaga disponível";
      button.append(number, icon, title, detail, status);
      button.onclick = () => {
        selectedSlot = i;
        $("deleteConfirm").hidden = true;
        if (!slot) {
          menuMode = "create";
          classId = "sword";
          profileName = "";
          $("nameInput").value = "";
          $("roster").hidden = true;
          $("creationFields").hidden = false;
          $("backToSlots").hidden = false;
          $("classSummary").hidden = false;
          $("introText").textContent =
            "Criar personagem na vaga " + (i + 1) + ". As outras vagas permanecem guardadas.";
          $("start").disabled = false;
          $("start").innerHTML = "Criar e entrar no vale <span>→</span>";
          $("profileStatus").textContent = "Escolha um nome com 2 a 20 caracteres.";
          applyClass();
          $("nameInput").focus();
        } else {
          renderSlots();
          $("start").disabled = false;
          $("start").innerHTML = "Jogar com " + escapeText(slot.name) + " <span>→</span>";
        }
      };
      wrap.append(button);
    });
    $("deleteSlot").disabled = selectedSlot < 0 || !characterStore.data.slots[selectedSlot];
    $("rosterStatus").textContent =
      characterStore.warning || "Escolha um personagem para continuar ou uma vaga vazia para criar.";
  }
  function escapeText(s) {
    return s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  }
  function showRoster() {
    running = false;
    started = false;
    activeSlot = -1;
    selectedSlot = -1;
    menuMode = "roster";
    keysClear();
    selected = null;
    destination = null;
    $("target").hidden = true;
    $("enemyFloat").hidden = true;
    $("modal").style.display = "grid";
    $("modal").classList.remove("paused");
    $("roster").hidden = false;
    $("creationFields").hidden = true;
    $("backToSlots").hidden = true;
    $("classSummary").hidden = true;
    $("pauseActions").hidden = true;
    $("deleteConfirm").hidden = true;
    $("restoreConfirm").hidden = true;
    toastTimer = 0;
    $("toast").style.opacity = 0;
    $("introText").textContent = "Três vagas. Cada personagem guarda sua própria história e evolução.";
    $("start").disabled = true;
    $("start").innerHTML = "Selecione uma das três vagas <span>→</span>";
    renderSlots();
  }
  function snapshot() {
    return {
      dayTime: environment.seconds,
      journey,
      inventory: bag,
      worldSeed: worldData.seed,
      discovered: [...discovered],
      summons: summons.filter((n) => n.hp > 0).map((n) => ({ kind: n.kind, hp: n.hp, life: n.life })),
      quests: { ...questStates },
      crystals: [...collected],
      level,
      xp,
      hp,
      mp,
      position: { x: player.position.x, z: player.position.z },
      rotation: player.rotation.y,
      cooldowns: [...cds],
      shieldTime,
      camDistance,
      camYaw,
      camPitch,
      enemies: enemies
        .filter((e) => !e.event)
        .map((e) => ({
          id: e.id,
          alive: e.alive,
          hp: e.hp,
          x: e.g.position.x,
          z: e.g.position.z,
          respawn: e.respawn || 0,
          cycle: e.lootCycle || 0,
        })),
    };
  }
  function saveCharacter(manual = false) {
    if (activeSlot < 0) return false;
    const previous = characterStore.data.slots[activeSlot];
    const ok = characterStore.set(activeSlot, {
      ...previous,
      name: profileName,
      classId,
      updatedAt: Date.now(),
      state: snapshot(),
    });
    profileSaved = ok;
    saveTimer = 0;
    saveRequested = false;
    lastSaveAt = Date.now();
    $("saveStatus").textContent = ok
      ? "✓ " +
        profileName +
        " · salvo às " +
        new Date().toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" })
      : "⚠ Falha ao salvar · baixe um backup no menu";
    $("saveStatus").classList.toggle("saveError", !ok);
    if (manual) {
      const message = ok ? "Progresso de " + profileName + " salvo." : characterStore.warning;
      if (menuMode === "pause") $("introText").textContent = message;
      else toast(message);
    }
    return ok;
  }
  function clearTransient() {
    resetTrial();
    clearSummons();
    for (const e of effects) disposeEffect(e.m);
    effects.length = 0;
    for (const f of floaters) disposeEffect(f.m);
    floaters.length = 0;
    selected = null;
    destination = null;
    marker.visible = false;
    attackAnim = 0;
    combo = 0;
    comboTimer = 0;
  }
  function clearEnemies() {
    for (const e of enemies) {
      scene.remove(e.g, e.aura);
      e.g.traverse((o) => {
        if (!o.isSprite && !o.geometry?.userData.shared) o.geometry?.dispose();
        if (o.isMesh && !o.material.userData.shared) o.material.dispose();
        if (o.isSprite) {
          o.material.map?.dispose();
          o.material.dispose();
        }
      });
      e.aura.geometry.dispose();
      e.aura.material.dispose();
    }
    enemies.length = 0;
    boss = null;
  }
  function updateQuest() {
    if (won) {
      $("questText").textContent = "Você restaurou a paz no Vale de Jade.";
      $("questProgress").textContent = "Jornada concluída · Guardião purificado";
      $("questHint").textContent = "Seu progresso está salvo. Converse com Mestre Yun e explore as pontes do vale.";
    } else if (kills === 5) {
      $("questText").textContent = "Purifique o Guardião da névoa.";
      $("questProgress").textContent = "Guardião · ao norte, diante do templo";
      $("questHint").textContent = "Use " + config().skills[1] + " e " + config().skills[2] + ".";
    } else {
      $("questText").textContent = "Purifique os 5 espíritos corrompidos.";
      $("questProgress").textContent = "Espíritos purificados · " + kills + " / 5";
      $("questHint").textContent = "TAB seleciona um inimigo próximo. Clique para persegui-lo.";
    }
    $("questBar").style.width = (kills / 5) * 100 + "%";
  }
  function enterSlot(i) {
    const slot = characterStore.data.slots[i];
    if (!slot) return;
    clearTransient();
    clearEnemies();
    const st = slot.state;
    buildWilderness(st.worldSeed);
    activeSlot = i;
    classId = slot.classId;
    profileName = slot.name;
    level = st.level;
    xp = st.xp;
    hp = st.hp;
    mp = st.mp;
    shieldTime = st.shieldTime;
    cds.splice(0, 3, ...st.cooldowns);
    player.position.set(st.position.x, 0, st.position.z);
    if (!legal(player.position.x, player.position.z)) player.position.set(0, 0, 8);
    player.rotation.y = st.rotation;
    pet.position.copy(player.position).add(new T.Vector3(-1, 0, 1));
    START_ENEMIES.forEach((pos, id) => {
      const e = spawn(...pos, false, id);
      const saved = st.enemies?.find((n) => n.id === id);
      if (saved) {
        e.alive = saved.alive && saved.hp > 0;
        e.hp = e.alive ? saved.hp : 0;
        if (e.alive) e.g.position.set(saved.x, 0, saved.z);
        else scene.remove(e.g, e.aura);
      }
    });
    kills = enemies.filter((e) => !e.alive).length;
    won = false;
    if (kills === 5) {
      boss = spawn(0, -15, true, 5);
      const saved = st.enemies?.find((e) => e.id === 5);
      if (saved) {
        boss.alive = saved.alive && saved.hp > 0;
        boss.hp = boss.alive ? saved.hp : 0;
        boss.g.position.set(saved.x, 0, saved.z);
        if (!boss.alive) {
          scene.remove(boss.g, boss.aura);
          won = true;
        }
      }
    }
    loadExpansion(st);
    loadAdventure(st);
    setDistance(st.camDistance);
    camYaw = st.camYaw;
    camPitch = st.camPitch;
    applyClass();
    updateQuest();
    running = true;
    started = true;
    menuMode = "playing";
    $("modal").style.display = "none";
    clock.getDelta();
    saveTimer = 0;
    saveRequested = true;
    hud();
    toast("Boas-vindas ao vale, " + profileName + ".");
  }
  $("backToSlots").onclick = showRoster;
  $("switchCharacter").onclick = () => {
    saveCharacter();
    clearTransient();
    showRoster();
  };
  $("saveNow").onclick = () => saveCharacter(true);
  $("exportSave").onclick = () => {
    if (activeSlot >= 0) saveCharacter();
    const blob = new Blob([characterStore.export()], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "Vale-de-Jade-personagens-" + new Date().toISOString().slice(0, 10) + ".json";
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };
  let pendingRestore = null;
  $("importSave").onclick = () => $("importFile").click();
  $("importFile").onchange = async (e) => {
    const file = e.target.files[0];
    e.target.value = "";
    if (!file) return;
    try {
      if (file.size > 1000000) throw Error("large");
      pendingRestore = JadeStorage.parse(await file.text());
      const names = pendingRestore.slots.filter(Boolean).map((s) => s.name);
      $("restoreQuestion").textContent =
        "Este backup contém " +
        names.length +
        " personagem(ns): " +
        (names.join(", ") || "nenhum") +
        ". Restaurar substituirá as três vagas atuais. Baixe um backup antes se quiser preservá-las.";
      $("restoreConfirm").hidden = false;
    } catch (err) {
      pendingRestore = null;
      $("rosterStatus").textContent =
        "Backup inválido. Selecione um arquivo de personagens do Vale de Jade. Suas vagas não foram alteradas.";
    }
  };
  $("cancelRestore").onclick = () => {
    pendingRestore = null;
    $("restoreConfirm").hidden = true;
  };
  $("confirmRestore").onclick = () => {
    if (!pendingRestore) return;
    characterStore.data = pendingRestore;
    characterStore.blocked = false;
    characterStore.warning = "";
    const ok = characterStore.persist();
    pendingRestore = null;
    showRoster();
    $("rosterStatus").textContent = ok ? "Backup restaurado. Selecione seu personagem." : characterStore.warning;
  };
  $("deleteSlot").onclick = () => {
    if (selectedSlot < 0) return;
    $("deleteQuestion").textContent =
      "Excluir " + characterStore.data.slots[selectedSlot].name + " e todo o progresso desta vaga?";
    $("deleteConfirm").hidden = false;
  };
  $("cancelDelete").onclick = () => ($("deleteConfirm").hidden = true);
  $("confirmDelete").onclick = () => {
    characterStore.remove(selectedSlot);
    showRoster();
  };
  window.addEventListener("pagehide", () => saveCharacter());
  window.addEventListener("beforeunload", () => saveCharacter());

  function label(text, color = "#ffffff") {
    const c = document.createElement("canvas");
    c.width = 512;
    c.height = 80;
    const ctx = c.getContext("2d");
    ctx.font = "28px Georgia";
    ctx.textAlign = "center";
    ctx.shadowColor = "#14343c";
    ctx.shadowBlur = 6;
    ctx.fillStyle = color;
    ctx.fillText(text, 256, 43);
    const tex = new T.CanvasTexture(c);
    tex.generateMipmaps = false;
    tex.minFilter = T.LinearFilter;
    const m = new T.SpriteMaterial({ map: tex, transparent: true, depthTest: false });
    const sprite = new T.Sprite(m);
    sprite.scale.set(4.6, 0.72, 1);
    return sprite;
  }
  function spawn(x, z, isBoss = false, id = isBoss ? 5 : enemies.length) {
    const g = new T.Group();
    scene.add(g);
    g.position.set(x, 0, z);
    const model = M.creatureFor(isBoss ? "spiritBoss" : "spirit", g);
    const aura = ring(isBoss ? 1.5 : 0.8, isBoss ? "#e9ab74" : "#a6a0d9", x, z);
    if (isBoss) g.scale.setScalar(1.65);
    const max = isBoss ? 280 : 64;
    const e = {
      name: isBoss ? "Guardião da névoa" : "Espírito inquieto",
      kind: isBoss ? "CHEFE · NÍVEL 3" : "ESPÍRITO · NÍVEL 1",
      id,
      g,
      aura,
      hp: max,
      max,
      x,
      z,
      boss: isBoss,
      hit: 0,
      atk: 1,
      alive: true,
      model,
    };
    const tag = label(isBoss ? "Guardião da névoa" : "Espírito inquieto", isBoss ? "#ffdfac" : "#f2e8f5");
    tag.position.y = 2.6;
    g.add(tag);
    e.tag = tag;
    enemies.push(e);
    return e;
  }
  START_ENEMIES.forEach((p, id) => spawn(...p, false, id));
  const ray = new T.Raycaster(),
    mouse = new T.Vector2(),
    ground = new T.Plane(new T.Vector3(0, 1, 0), 0),
    hit = new T.Vector3();
  function toast(s) {
    $("toast").textContent = s;
    $("toast").style.opacity = 1;
    toastTimer = 3.2;
  }
  // Sound goes through JadeAudio (audio.js): generative music, ambience and effects.
  const sfx = (name, o) => JadeAudio.play(name, o);
  function tone(f, d = 0.12) {
    sfx("tone", { f, d });
  }
  const glowCanvas = document.createElement("canvas");
  glowCanvas.width = glowCanvas.height = 64;
  const gc = glowCanvas.getContext("2d"),
    gradient = gc.createRadialGradient(32, 32, 0, 32, 32, 32);
  gradient.addColorStop(0, "rgba(255,255,255,1)");
  gradient.addColorStop(0.15, "rgba(255,255,255,.95)");
  gradient.addColorStop(0.45, "rgba(255,255,255,.3)");
  gradient.addColorStop(1, "rgba(255,255,255,0)");
  gc.fillStyle = gradient;
  gc.fillRect(0, 0, 64, 64);
  const glowTexture = new T.CanvasTexture(glowCanvas);
  function glow(color, x, y, z, size = 0.4) {
    const m = new T.Sprite(
      new T.SpriteMaterial({
        map: glowTexture,
        color,
        transparent: true,
        blending: T.AdditiveBlending,
        depthWrite: false,
      }),
    );
    m.position.set(x, y, z);
    m.scale.setScalar(size);
    scene.add(m);
    return m;
  }
  function addFX(m, life, extra = {}) {
    m.castShadow = false;
    effects.push({ m, life, max: life, baseOpacity: m.material.opacity ?? 1, baseScale: m.scale.clone(), ...extra });
    return m;
  }
  function burst(x, z, color, n = 18, y = 0.9) {
    for (let i = 0; i < n; i++) {
      const m = glow(color, x, y, z, between(0.13, 0.4));
      addFX(m, between(0.45, 0.95), {
        v: new T.Vector3(between(-3.5, 3.5), between(1, 4), between(-3.5, 3.5)),
        gravity: 2,
      });
    }
  }
  function magicCircle(x, z, color, r = 3) {
    for (let k = 0; k < 2; k++) {
      const m = mesh(
        new T.RingGeometry(r - 0.07 - k * 0.35, r - k * 0.35, 64),
        new T.MeshBasicMaterial({
          color,
          transparent: true,
          opacity: 0.9,
          side: T.DoubleSide,
          blending: T.AdditiveBlending,
          depthWrite: false,
        }),
        x,
        0.13 + k * 0.02,
        z,
      );
      m.rotation.x = -Math.PI / 2;
      addFX(m, 1, { grow: 0.2, spin: k ? -0.7 : 0.7 });
    }
    for (let j = 0; j < 10; j++) {
      const a = (j * Math.PI) / 5;
      const rune = mesh(
        new T.OctahedronGeometry(0.13),
        new T.MeshBasicMaterial({ color, transparent: true, blending: T.AdditiveBlending }),
        x + Math.sin(a) * r,
        0.28,
        z + Math.cos(a) * r,
      );
      addFX(rune, 0.9, { v: new T.Vector3(0, 0.8, 0), spin: 2 });
    }
  }
  function wave(r, color) {
    magicCircle(player.position.x, player.position.z, color, r * 0.55);
  }
  function healFX() {
    const c = config().color;
    magicCircle(player.position.x, player.position.z, c, 1.7);
    for (let i = 0; i < 18; i++) {
      const a = (i * Math.PI) / 9;
      const m = glow(c, player.position.x + Math.cos(a) * 0.8, 0.2, player.position.z + Math.sin(a) * 0.8, 0.4);
      addFX(m, 1.35, {
        orbit: { x: player.position.x, z: player.position.z, a, r: 0.85 },
        v: new T.Vector3(0, 1.8, 0),
      });
    }
  }
  function novaFX(x, z) {
    const c = config().color;
    magicCircle(x, z, c, config().area);
    burst(x, z, c, 32, 1.1);
    if (classId === "mage") {
      const dome = mesh(
        new T.SphereGeometry(1, 24, 12),
        new T.MeshBasicMaterial({
          color: c,
          transparent: true,
          opacity: 0.22,
          wireframe: true,
          blending: T.AdditiveBlending,
          depthWrite: false,
        }),
        x,
        1,
        z,
      );
      addFX(dome, 0.65, { grow: 4 });
      for (let i = 0; i < 4; i++) {
        const halo = mesh(
          new T.TorusGeometry(1.2, 0.04, 6, 48),
          new T.MeshBasicMaterial({ color: "#e1d6ff", transparent: true, blending: T.AdditiveBlending }),
          x,
          1.3,
          z,
        );
        halo.rotation.set(i * 0.7, i, 0);
        addFX(halo, 0.8, { grow: 2.6, spin: 3 });
      }
    } else if (classId === "guardian") {
      for (let i = 0; i < 12; i++) {
        let a = (i * Math.PI) / 6;
        const flame = glow("#ffbb53", x + Math.sin(a) * 2, 0.4, z + Math.cos(a) * 2, 1.1);
        addFX(flame, 0.9, { v: new T.Vector3(Math.sin(a) * 2, 3, Math.cos(a) * 2), gravity: 2 });
      }
    } else {
      for (let i = 0; i < 3; i++) {
        const blade = mesh(
          new T.TorusGeometry(1.8 + i * 0.3, 0.055, 6, 48, Math.PI * 1.55),
          new T.MeshBasicMaterial({ color: c, transparent: true, blending: T.AdditiveBlending }),
          x,
          0.7 + i * 0.45,
          z,
        );
        blade.rotation.set(Math.PI / 2, 0.15, i * 2);
        addFX(blade, 0.65, { grow: 1.4, spin: 8 });
      }
    }
  }
  function damage(e, n) {
    if (!e.alive || e.dormant) return;
    combatTime = 6;
    n = Math.round(n);
    e.hp = Math.max(0, e.hp - n);
    e.hit = 0.25;
    saveRequested = true;
    burst(e.g.position.x, e.g.position.z, e.color || "#c9b9ef", 12);
    const f = label(String(n), "#fff0b9");
    f.scale.set(2, 0.5, 1);
    f.position.copy(e.g.position);
    f.position.y = 3;
    scene.add(f);
    floaters.push({ m: f, life: 0.9 });
    if (e.hp > 0) return;
    e.alive = false;
    if (e.procedural) e.respawn = 180;
    recordVictory(e);
    grantLoot(e);
    scene.remove(e.g, e.aura);
    if (selected === e) {
      selected = null;
      destination = null;
    }
    awardXP(e.reward || (e.boss ? 100 : 35));
    if (e.id === 5) {
      won = true;
      toast("O santuário está em paz. Volte ao Mestre Yun!");
      sfx("fanfare");
    } else if (e.id < 5) {
      kills++;
      if (kills === 5) {
        boss = spawn(0, -15, true, 5);
        toast("O Guardião despertou. Vá ao templo!");
      } else toast(`Espírito purificado · ${kills} de 5`);
    } else toast(e.name + " purificado · +" + e.reward + " EXP");
    updateQuest();
    updateJournalHint();
  }
  function distanceTo(e) {
    return Math.hypot(e.g.position.x - player.position.x, e.g.position.z - player.position.z);
  }
  function slash(color) {
    for (let i = 0; i < 3; i++) {
      const m = mesh(
        new T.TorusGeometry(1.45 + i * 0.18, 0.065 - i * 0.015, 6, 36, Math.PI * 1.3),
        new T.MeshBasicMaterial({
          color: i === 0 ? "#fff7cc" : color,
          transparent: true,
          opacity: 1 - i * 0.22,
          blending: T.AdditiveBlending,
          depthWrite: false,
        }),
        player.position.x,
        player.position.y + 1.15,
        player.position.z,
      );
      m.rotation.set(Math.PI / 2, 0.25, player.rotation.y + i * 0.15);
      addFX(m, 0.35 + i * 0.06, { grow: 0.4, spin: 4 });
    }
  }
  function projectile(e, n) {
    const m = glow(config().color, player.position.x, player.position.y + 1.5, player.position.z, 0.85);
    addFX(m, 2, { target: e, damage: n, trail: 0 });
  }
  function skill(i) {
    if (!running || cds[i] > 0) return;
    const c = config();
    if (i === 0 || i === 1) combatTime = 6;
    if (mp < c.costs[i]) {
      toast("É preciso " + c.costs[i] + " de energia. Ela se recupera sozinha.");
      return;
    }
    if (classId === "summoner" && i > 0) {
      castSummoner(i);
      return;
    }
    if (i === 2) {
      if (hp >= 100 && classId !== "guardian") {
        toast("Sua vida já está completa.");
        return;
      }
      mp -= c.costs[i];
      hp = Math.min(100, hp + c.heal);
      shieldTime = classId === "guardian" ? 5 : 0;
      cds[i] = maxCds[i];
      healFX();
      burst(player.position.x, player.position.z, c.color, 16);
      sfx("heal");
      toast(classId === "guardian" ? "Égide ativa · 65% de proteção por 5s" : "Vida restaurada · +" + c.heal);
      return;
    }
    const reach = i === 0 ? c.range : classId === "mage" ? 14 : c.area;
    const nearby = enemies
      .filter((e) => e.alive && !e.dormant && distanceTo(e) <= reach)
      .sort((a, b) => distanceTo(a) - distanceTo(b));
    if (!nearby.length) {
      toast("Nenhum espírito ao alcance (" + reach + " m).");
      return;
    }
    if (selected?.alive && !nearby.includes(selected)) {
      toast("Seu alvo está fora do alcance. Aproxime-se ou pressione TAB.");
      return;
    }
    const target = selected?.alive ? selected : nearby[0];
    selected = target;
    mp -= c.costs[i];
    cds[i] = maxCds[i];
    attackAnim = 0.35;
    player.rotation.y = Math.atan2(target.g.position.x - player.position.x, target.g.position.z - player.position.z);
    if (i === 0) {
      if (comboTimer <= 0) combo = 0;
      combo = classId === "sword" ? (combo + 1) % 3 : 1;
      comboTimer = 2;
      const n =
        c.damage +
        gearBonus.attack +
        gearBonus.spirit +
        (level - 1) * 4 +
        (classId === "sword" && combo === 0 ? 12 : 0);
      if (classId === "mage" || classId === "summoner") projectile(target, n);
      else {
        damage(target, n);
        slash(c.color);
      }
      sfx("attack", { cls: classId });
    } else {
      const center = classId === "mage" ? target.g.position : player.position;
      const x = center.x,
        z = center.z;
      for (const e of enemies.filter(
        (e) => e.alive && !e.dormant && Math.hypot(e.g.position.x - x, e.g.position.z - z) - (e.size || 0) <= c.area,
      ))
        damage(e, c.aoe + (gearBonus.attack + gearBonus.spirit) * 2 + (level - 1) * 6);
      novaFX(x, z);
      sfx("nova", { cls: classId });
    }
  }
  function pause() {
    if (inventoryOpen) closeInventory();
    if (atlasOpen) closeAtlas();
    if (dialogOpen) closeDialog();
    running = false;
    keysClear();
    saveCharacter();
    menuMode = "pause";
    $("modal").style.display = "grid";
    $("roster").hidden = true;
    $("creationFields").hidden = true;
    $("backToSlots").hidden = true;
    $("classSummary").hidden = false;
    $("pauseActions").hidden = false;
    $("introText").textContent = "Jornada em pausa · " + profileName + " · " + config().name;
    $("modal").classList.add("paused");
    $("start").disabled = false;
    $("start").innerHTML = "Continuar jornada <span>→</span>";
  }
  function keysClear() {
    for (const k in keys) keys[k] = false;
    dragging = false;
  }
  $("start").onclick = () => {
    if (menuMode === "pause") {
      running = true;
      menuMode = "playing";
      $("modal").style.display = "none";
      clock.getDelta();
      return;
    }
    if (menuMode === "roster") {
      if (selectedSlot >= 0) enterSlot(selectedSlot);
      return;
    }
    if (menuMode === "create") {
      const name = $("nameInput").value.trim().replace(/\s+/g, " ");
      if (name.length < 2 || name.length > 20) {
        $("profileStatus").textContent = "Digite um nome com 2 a 20 caracteres.";
        $("nameInput").focus();
        return;
      }
      if (selectedSlot < 0 || characterStore.data.slots[selectedSlot]) return;
      const slot = {
        id: crypto.randomUUID ? crypto.randomUUID() : "character-" + Date.now(),
        name,
        classId,
        createdAt: Date.now(),
        updatedAt: Date.now(),
        state: {},
      };
      characterStore.set(selectedSlot, slot);
      enterSlot(selectedSlot);
    }
  };
  $("helpBtn").onclick = pause;
  const soundLabel = () =>
    ($("soundBtn").querySelector("span").textContent = JadeAudio.settings.enabled ? "Som ligado" : "Som desligado");
  soundLabel();
  $("soundBtn").onclick = () => {
    JadeAudio.set("enabled", !JadeAudio.settings.enabled);
    soundLabel();
    sfx("ui");
  };
  document.querySelectorAll("[data-skill]").forEach((b) => (b.onclick = () => skill(Number(b.dataset.skill))));
  window.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && dialogOpen) {
      e.preventDefault();
      closeDialog();
      return;
    }
    if (e.key === "Escape" && (inventoryOpen || atlasOpen)) {
      e.preventDefault();
      if (inventoryOpen) closeInventory();
      else closeAtlas();
      return;
    }
    if (e.target.matches("input:not([type=range]),textarea,select")) return;
    if (document.getElementById("epilogue")) return;
    if (e.key === " " && e.target.closest?.("button")) return;
    if ([" ", "ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(e.key)) e.preventDefault();
    const k = /^Digit\d$/.test(e.code) ? e.code.slice(5) : e.key.toLowerCase();
    keys[k] = true;
    if (e.repeat) return;
    if (k === "i" && started && menuMode === "playing") {
      e.preventDefault();
      if (inventoryOpen) closeInventory();
      else if (!dialogOpen && !atlasOpen) openInventory();
      return;
    }
    if (k === "m" && started && menuMode === "playing") {
      if (atlasOpen) closeAtlas();
      else if (!dialogOpen && !inventoryOpen) openAtlas();
      return;
    }
    if (inventoryOpen || atlasOpen) return;
    if (k === "q" && running) {
      dodge();
      return;
    }
    if (k === "r" && running) {
      quickElixir();
      return;
    }
    if (k === "v" && running) cycleCamera();
    if (k === "e" && running) {
      interact();
      return;
    }
    if (k === "j" && started && menuMode === "playing") {
      if (dialogOpen) closeDialog();
      else openJournal();
      return;
    }
    if (k === "escape" && dialogOpen) {
      closeDialog();
      return;
    }
    if (k === "h" || k === "escape") {
      if (running) pause();
      else if (menuMode === "pause") $("start").click();
      else if (menuMode === "create") showRoster();
    }
    if (k === "tab" && running) {
      e.preventDefault();
      cycleTarget();
    }
    if (k === " " || k === "1") skill(0);
    if (k === "2") skill(1);
    if (k === "3") skill(2);
  });
  window.addEventListener("keyup", (e) => {
    keys[e.key.toLowerCase()] = false;
    if (/^Digit\d$/.test(e.code)) keys[e.code.slice(5)] = false;
  });
  window.addEventListener("blur", () => {
    keysClear();
    if (running) pause();
  });
  document.addEventListener("visibilitychange", () => {
    if (document.hidden && running) pause();
  });
  renderer.domElement.addEventListener("pointerdown", (e) => {
    if (!running || e.button !== 0) return;
    mouse.set((e.clientX / innerWidth) * 2 - 1, (-e.clientY / innerHeight) * 2 + 1);
    ray.setFromCamera(mouse, camera);
    const npcHits = ray.intersectObjects(
      npcs.map((n) => n.g),
      true,
    );
    if (npcHits.length) {
      let o = npcHits[0].object;
      while (o.parent && o.parent !== scene) o = o.parent;
      const n = npcs.find((n) => n.g === o);
      if (n) {
        if (player.position.distanceTo(n.g.position) < 4.5) talk(n);
        else {
          selected = null;
          destination = n.g.position.clone();
          toast("Aproxime-se de " + n.name + " e pressione E.");
        }
        return;
      }
    }
    const alive = enemies.filter((x) => x.alive && !x.dormant && x.g.visible);
    const intersections = ray.intersectObjects(
      alive.map((x) => x.g),
      true,
    );
    selected = null;
    if (intersections.length) {
      let o = intersections[0].object;
      while (o.parent && o.parent !== scene) o = o.parent;
      selected = alive.find((x) => x.g === o);
      if (selected) destination = selected.g.position.clone();
    } else if (ray.ray.intersectPlane(ground, hit) && inWorld(hit.x, hit.z)) {
      destination = hit.clone();
      marker.position.set(hit.x, 0.12, hit.z);
      marker.visible = true;
    }
  });
  renderer.domElement.addEventListener("contextmenu", (e) => e.preventDefault());
  renderer.domElement.addEventListener("pointerdown", (e) => {
    if (e.button === 2 && running) {
      dragging = true;
      lastPointer = { x: e.clientX, y: e.clientY };
      renderer.domElement.setPointerCapture(e.pointerId);
    }
  });
  renderer.domElement.addEventListener("pointermove", (e) => {
    if (!dragging) return;
    camYaw -= (e.clientX - lastPointer.x) * 0.006;
    camPitch = T.MathUtils.clamp(camPitch + (e.clientY - lastPointer.y) * 0.004, 0.06, 1.25);
    lastPointer = { x: e.clientX, y: e.clientY };
  });
  renderer.domElement.addEventListener("pointerup", () => (dragging = false));
  renderer.domElement.addEventListener("lostpointercapture", () => (dragging = false));
  renderer.domElement.addEventListener(
    "wheel",
    (e) => {
      e.preventDefault();
      if (running) setDistance(camDistance + e.deltaY * 0.015);
    },
    { passive: false },
  );
  const marker = ring(0.55, "#f2dfa0", 0, 0);
  marker.visible = false;
  function legal(x, z) {
    if (!inWorld(x, z)) return false;
    if ((x + 13) ** 2 / 55 + (z - 3) ** 2 / 26 < 1 && Math.abs(z - 3) > 1.05) return false;
    return !obstacles.some((o) => Math.hypot(x - o.x, z - o.z) < o.r + 0.35);
  }
  function move(dx, dz) {
    let x = player.position.x + dx,
      z = player.position.z + dz;
    if (legal(x, z)) {
      player.position.x = x;
      player.position.z = z;
    } else {
      if (legal(x, player.position.z)) player.position.x = x;
      if (legal(player.position.x, z)) player.position.z = z;
    }
    if (dx || dz) player.rotation.y = Math.atan2(dx, dz);
  }
  function respawn() {
    resetTrial();
    clearSummons();
    hp = 100;
    mp = 100;
    destination = null;
    selected = null;
    player.position.set(0, 0, 8);
    for (const e of enemies.filter((e) => e.alive && !e.dormant)) {
      e.g.position.set(e.x, 0, e.z);
      e.hp = e.max;
      e.windup = 0;
      e.atk = 1;
    }
    toast("O santuário restaurou suas forças. Tente novamente.");
  }
  function disposeEffect(m) {
    scene.remove(m);
    if (!m.isSprite) m.geometry?.dispose();
    if (m.material.map && m.material.map !== glowTexture) m.material.map.dispose();
    m.material.dispose();
  }
  const petalGeo = new T.BufferGeometry(),
    petalPos = [];
  for (let i = 0; i < 120; i++) petalPos.push(between(-30, 30), between(1, 13), between(-30, 30));
  petalGeo.setAttribute("position", new T.Float32BufferAttribute(petalPos, 3));
  const petals = new T.Points(
    petalGeo,
    new T.PointsMaterial({ color: "#ffe1df", size: 0.12, transparent: true, opacity: 0.8 }),
  );
  scene.add(petals);
  const map = $("map").getContext("2d");
  function minimap() {
    map.clearRect(0, 0, 170, 170);
    map.fillStyle = "#31594e";
    map.fillRect(0, 0, 170, 170);
    map.fillStyle = "#79937a";
    map.beginPath();
    map.arc(85, 85, 73, 0, 7);
    map.fill();
    map.strokeStyle = "#c9c7a0";
    map.lineWidth = 5;
    map.beginPath();
    map.moveTo(85, 32);
    map.lineTo(85, 144);
    map.stroke();
    map.fillStyle = "#6bb1ad";
    map.beginPath();
    map.ellipse(58, 91, 15, 10, 0, 0, 7);
    map.fill();
    map.fillStyle = "#f0d29b";
    map.fillRect(77, 34, 16, 10);
    for (const e of enemies.filter((e) => e.alive && !e.dormant)) {
      map.fillStyle = e.boss ? "#ffc36f" : "#d8b7f3";
      map.beginPath();
      map.arc(85 + e.g.position.x * 2.1, 85 + e.g.position.z * 2.1, e.boss ? 4 : 3, 0, 7);
      map.fill();
    }
    map.fillStyle = "#fff5c7";
    map.beginPath();
    map.arc(85 + player.position.x * 2.1, 85 + player.position.z * 2.1, 4, 0, 7);
    map.fill();
  }
  $("clearTarget").onclick = () => {
    selected = null;
    destination = null;
    hud();
  };
  function cycleTarget() {
    const list = enemies
      .filter((e) => e.alive && !e.dormant && distanceTo(e) < 28)
      .sort((a, b) => distanceTo(a) - distanceTo(b));
    if (!list.length) {
      toast("Nenhum inimigo próximo.");
      return;
    }
    selected = list[(list.indexOf(selected) + 1) % list.length];
    destination = null;
    hud();
  }
  function targetHUD() {
    const e = selected?.alive ? selected : null;
    $("target").hidden = !e;
    $("enemyFloat").hidden = true;
    for (const n of enemies) {
      n.aura.material.color.set(n === e ? "#ffe2a3" : n.boss ? "#e9ab74" : "#a6a0d9");
      n.aura.material.opacity = n === e ? 0.95 : 0.35;
    }
    if (!e) return;
    const pct = (e.hp / e.max) * 100;
    $("targetName").textContent = e.name;
    $("targetKind").textContent = e.kind + (environment.cycle.night >= 0.5 ? " · FÚRIA NOTURNA" : "");
    $("targetHP").style.width = pct + "%";
    $("targetHPText").textContent = Math.ceil(e.hp) + " / " + e.max + " PV";
    $("targetHP").parentElement.setAttribute("aria-valuenow", Math.round(pct));
    $("targetDistance").textContent =
      Math.ceil(distanceTo(e)) +
      " m · " +
      (distanceTo(e) <= config().range ? "Ao alcance" : "Fora do alcance") +
      " · TAB para trocar";
  }
  function floatingTarget() {
    if (!running || !selected?.alive || (selected.final && !$("bossBar").hidden)) {
      $("enemyFloat").hidden = true;
      return;
    }
    const v = selected.g.position.clone();
    v.y += selected.boss ? 4.4 : 2.65;
    v.project(camera);
    const x = ((v.x + 1) * innerWidth) / 2,
      y = ((1 - v.y) * innerHeight) / 2;
    const visible = v.z > -1 && v.z < 1 && x > 40 && x < innerWidth - 40 && y > 120 && y < innerHeight - 160;
    $("enemyFloat").hidden = !visible;
    if (visible) {
      $("enemyFloat").style.transform = `translate(${x}px,${y}px) translate(-50%,-100%)`;
      $("enemyFloatName").textContent = selected.name;
      $("enemyFloatHP").style.width = (selected.hp / selected.max) * 100 + "%";
    }
  }
  let hudTimer = 0;
  function hud() {
    hp = Math.max(0, hp);
    $("hp").style.transform = `scaleX(${hp / 100})`;
    $("mp").style.transform = `scaleX(${mp / 100})`;
    $("hpText").textContent = `${Math.ceil(hp)} / 100`;
    $("mpText").textContent = `${Math.floor(mp)} / 100`;
    $("level").textContent = "Nv. " + level;
    const progress = Math.min(100, (xp / nextXP()) * 100);
    $("xp").style.width = progress + "%";
    $("xp").parentElement.setAttribute("aria-valuenow", Math.round(progress));
    $("xpText").textContent = `${xp} / ${nextXP()} EXP · Nível ${level} → ${level + 1}`;
    $("rankTitle").textContent =
      ["Primeiro despertar", "Discípulo do vale", "Cultivador do jade"][Math.min(level - 1, 2)] +
      (shieldTime > 0 ? " · Égide " + Math.ceil(shieldTime) + "s" : "");
    document.querySelectorAll("[data-skill]").forEach((b, i) => {
      const em = b.querySelector("em");
      em.style.display = cds[i] > 0.05 ? "flex" : "none";
      em.textContent = cds[i] < 1 ? cds[i].toFixed(1) : Math.ceil(cds[i]);
      b.classList.toggle("noEnergy", mp < config().costs[i]);
    });
    targetHUD();
    minimap();
  }
  function frame() {
    requestAnimationFrame(frame);
    const dt = Math.min(clock.getDelta(), 0.04);
    time += dt;
    environment.update(dt, running, toast);
    if (running) {
      updateJourney(dt);
      if (
        (keys["1"] || keys[" "]) &&
        enemies.some((e) => e.alive && !e.dormant && distanceTo(e) <= config().range) &&
        (!selected || distanceTo(selected) <= config().range)
      )
        skill(0);
      saveTimer += dt;
      for (let i = 0; i < 3; i++) cds[i] = Math.max(0, cds[i] - dt);
      mp = Math.min(100, mp + dt * config().regen);
      shieldTime = Math.max(0, shieldTime - dt);
      comboTimer = Math.max(0, comboTimer - dt);
      let dx = 0,
        dz = 0;
      let sx = (keys.d || keys.arrowright ? 1 : 0) - (keys.a || keys.arrowleft ? 1 : 0),
        sy = (keys.s || keys.arrowdown ? 1 : 0) - (keys.w || keys.arrowup ? 1 : 0);
      if (sx || sy) {
        destination = null;
        marker.visible = false;
        dx = sx * Math.cos(camYaw) + sy * Math.sin(camYaw);
        dz = -sx * Math.sin(camYaw) + sy * Math.cos(camYaw);
      } else if (destination) {
        if (selected?.alive) destination.copy(selected.g.position);
        let d = destination.clone().sub(player.position);
        d.y = 0;
        if (d.length() > (selected ? config().range * 0.8 : 0.25)) {
          dx = d.x;
          dz = d.z;
        } else {
          if (selected) skill(0);
          else {
            destination = null;
            marker.visible = false;
          }
        }
      }
      let moving = !!(dx || dz);
      if (moving) {
        let len = Math.hypot(dx, dz);
        move((dx / len) * dt * (keys.shift ? 9 : 5.8), (dz / len) * dt * (keys.shift ? 9 : 5.8));
      }
      player.position.y =
        player.position.x > -21.4 && player.position.x < -5.4 && Math.abs(player.position.z - 3) < 1.15
          ? 0.35 + Math.sin(T.MathUtils.clamp((player.position.x + 21) / 15.2, 0, 1) * Math.PI) * 1.05
          : 0;
      attackAnim = Math.max(0, attackAnim - dt);
      player.userData.arms.forEach(
        (a, i) =>
          (a.rotation.x =
            attackAnim > 0
              ? -1.3 + Math.sin(attackAnim * 22) * 0.9
              : moving
                ? Math.sin(time * 12 + i * Math.PI) * 0.4
                : Math.sin(time * 2 + i) * 0.045),
      );
      updateExpansion(dt);
      updateAdventure(dt);
      for (const e of enemies) {
        if (!e.alive || e.dormant || distanceTo(e) > 65) continue;
        e.hit = Math.max(0, e.hit - dt);
        e.atk -= dt * environment.cycle.attackRate;
        const victim = enemyVictim(e);
        const d = victim.position.clone().sub(e.g.position);
        d.y = 0;
        const distance = d.length(),
          reach = e.type === "wisp" ? 8 : 2.3;
        if (distance < (e.aggro || 10) * environment.cycle.aggro && distance > reach * 0.8) {
          d.normalize();
          const nx = e.g.position.x + d.x * dt * (e.speed || 2) * environment.cycle.speed,
            nz = e.g.position.z + d.z * dt * (e.speed || 2) * environment.cycle.speed;
          if (legal(nx, nz)) {
            e.g.position.x = nx;
            e.g.position.z = nz;
          }
          e.g.rotation.y = Math.atan2(d.x, d.z);
        }
        if (distance < reach && e.atk <= 0 && !e.windup) {
          e.windup = 0.7;
          const warning = ring(e.type === "wisp" ? 1.7 : 2.5, "#ff7759", victim.position.x, victim.position.z, 0.12);
          addFX(warning, 0.7, { grow: 0.15 });
          e.strike = { x: victim.position.x, z: victim.position.z };
          if (distance < 18) sfx("warn");
        }
        if (e.windup) {
          e.windup -= dt;
          if (e.windup <= 0) {
            e.windup = 0;
            e.atk = e.boss ? 1.8 : 2;
            burst(e.strike.x, e.strike.z, e.color || "#f0b69e", 10, 0.3);
            if (resolveEnemyStrike(e)) {
              break;
            }
          }
        }

        e.g.position.y = Math.sin(time * 2.5 + e.x) * 0.08;
        e.g.rotation.z = e.hit > 0 ? Math.sin(time * 70) * 0.12 : 0;
        e.g.traverse((o) => {
          if (o.isMesh && o.material.emissive && o.userData.flash)
            o.material.emissive.set(e.hit > 0 ? "#ffffff" : "#000000");
        });
        e.aura.position.x = e.g.position.x;
        e.aura.position.z = e.g.position.z;
      }
      pet.position.lerp(new T.Vector3(player.position.x - 1.2, player.position.y, player.position.z + 1.3), dt * 3);
      pet.rotation.y = player.rotation.y;
      pet.position.y += Math.sin(time * 8) * 0.04;
    }
    shieldVisual.visible = shieldTime > 0;
    shieldVisual.position.copy(player.position).add(new T.Vector3(0, 1.2, 0));
    shieldVisual.rotation.y = time * 0.3;
    playerRing.position.set(player.position.x, player.position.y + 0.1, player.position.z);
    camAim.set(player.position.x, player.position.y + 1.55, player.position.z);
    const offset = new T.Vector3(
      Math.sin(camYaw) * Math.cos(camPitch),
      Math.sin(camPitch),
      Math.cos(camYaw) * Math.cos(camPitch),
    );
    let actualDistance = camDistance;
    camRay.set(camAim, offset);
    camRay.far = camDistance;
    const occlusion = camRay.intersectObjects(cameraOccluders, true);
    if (occlusion.length) actualDistance = Math.max(2, occlusion[0].distance - 0.45);
    camWanted.copy(camAim).addScaledVector(offset, actualDistance);
    camera.position.lerp(camWanted, 1 - Math.exp(-dt * (actualDistance < camDistance ? 18 : 9)));
    camera.position.y = Math.max(camera.position.y, 0.65);
    camera.lookAt(camAim);

    const effectDt = running ? dt : 0;
    for (let i = effects.length - 1; i >= 0; i--) {
      const e = effects[i];
      e.life -= effectDt;
      e.m.material.opacity = Math.max(0, e.life / e.max) * (e.baseOpacity ?? 1);
      if (e.target && running) {
        if (!e.target.alive) e.life = 0;
        else {
          const goal = e.target.g.position.clone().add(new T.Vector3(0, 1.3, 0));
          const delta = goal.sub(e.m.position);
          if (delta.length() < dt * 22 + 0.3) {
            burst(goal.x, goal.z, config().color, 12, goal.y);
            damage(e.target, e.damage);
            e.life = 0;
          } else {
            e.m.position.addScaledVector(delta.normalize(), dt * 22);
            e.trail = (e.trail || 0) + dt;
            if (e.trail > 0.03) {
              e.trail = 0;
              addFX(glow(config().color, e.m.position.x, e.m.position.y, e.m.position.z, 0.35), 0.35);
            }
          }
        }
      }
      if (e.v) {
        if (e.gravity) e.v.y -= e.gravity * effectDt;
        e.m.position.addScaledVector(e.v, effectDt);
      }
      if (e.orbit) {
        e.orbit.a += effectDt * 4;
        e.m.position.x = e.orbit.x + Math.cos(e.orbit.a) * e.orbit.r;
        e.m.position.z = e.orbit.z + Math.sin(e.orbit.a) * e.orbit.r;
      }
      if (e.spin) e.m.rotation.z += effectDt * e.spin;
      if (e.grow) {
        if (e.baseScale) e.m.scale.copy(e.baseScale).multiplyScalar(1 + (1 - e.life / e.max) * e.grow);
        else e.m.scale.setScalar(1 + (1 - e.life / e.max) * e.grow);
      }
      if (e.life <= 0) {
        disposeEffect(e.m);
        effects.splice(i, 1);
      }
    }
    for (let i = floaters.length - 1; i >= 0; i--) {
      const f = floaters[i];
      f.life -= effectDt;
      f.m.position.y += effectDt;
      f.m.material.opacity = Math.max(0, f.life);
      if (f.life <= 0) {
        disposeEffect(f.m);
        floaters.splice(i, 1);
      }
    }
    const pos = petalGeo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      pos.setY(i, pos.getY(i) - dt * 0.35);
      pos.setX(i, pos.getX(i) + Math.sin(time + i) * dt * 0.15);
      if (pos.getY(i) < 0.1) pos.setY(i, 12);
    }
    pos.needsUpdate = true;
    pond.material.opacity = 0.88 + Math.sin(time) * 0.025;
    waterRings.forEach((r, i) => {
      const p = (time * 0.13 + i / 6) % 1;
      r.scale.set(1 + p * 1.4, 0.65 + p * 0.9, 1);
      r.material.opacity = (1 - p) * 0.22;
    });
    marker.rotation.z = time;
    toastTimer -= dt;
    if (toastTimer <= 0) $("toast").style.opacity = 0;
    hudTimer += dt;
    if (hudTimer > 0.1) {
      hud();
      hudTimer = 0;
    }
    floatingTarget();
    if (running && (saveTimer > 3 || (saveRequested && Date.now() - lastSaveAt > 1500))) saveCharacter();
    renderer.render(scene, camera);
  }
  // Three connected regions, inhabitants and character-specific quest progress.
  const npcs = [],
    crystalNodes = [];
  let questStates = {},
    collected = [],
    dialogOpen = false,
    lastRegion = "";
  const QUESTS = {
    yun: {
      npc: "yun",
      title: "A paz da primeira aurora",
      text: "A névoa tomou cinco espíritos e seu guardião. Purifique-os e volte ao santuário. Mesmo feitos anteriores serão reconhecidos.",
      reward: 80,
      goal: 6,
    },
    lin: {
      npc: "lin",
      title: "Sob as folhas de bambu",
      text: "Lobos e aranhas perderam a serenidade. Purifique quatro criaturas da floresta e volte para me contar.",
      reward: 140,
      goal: 4,
    },
    mei: {
      npc: "mei",
      title: "Memórias de cristal",
      text: "Três cristais guardam a memória destas ruínas. Encontre as luzes azuis, aproxime-se e pressione E. Depois, traga as memórias para mim.",
      reward: 120,
      goal: 3,
    },
    heart: {
      npc: "mei",
      title: "O coração da montanha",
      text: "As memórias revelaram o guardião ancestral. Purifique o Colosso de cristal, ao fundo das ruínas, e retorne.",
      reward: 220,
      goal: 1,
    },
  };
  const TYPES = {
    wolf: {
      name: "Lobo do bambuzal",
      kind: "FERA · NÍVEL 2",
      color: "#779b92",
      hp: 95,
      power: 8,
      speed: 3.4,
      reward: 45,
    },
    spider: {
      name: "Aranha de âmbar",
      kind: "FERA · NÍVEL 2",
      color: "#b38b56",
      hp: 85,
      power: 10,
      speed: 2.8,
      reward: 45,
    },
    wisp: {
      name: "Sentinela astral",
      kind: "ESPÍRITO · NÍVEL 3",
      color: "#91bbf4",
      hp: 110,
      power: 12,
      speed: 1.8,
      reward: 55,
    },
    golem: {
      name: "Golem de jade",
      kind: "CONSTRUTO · NÍVEL 3",
      color: "#72aaa2",
      hp: 170,
      power: 16,
      speed: 1.5,
      reward: 70,
    },
    colossus: {
      name: "Colosso de cristal",
      kind: "CHEFE · NÍVEL 5",
      color: "#b59aec",
      hp: 520,
      power: 23,
      speed: 1.4,
      reward: 180,
    },
  };
  const EXTRA_ENEMIES = [
    [10, "wolf", 62, -10],
    [11, "wolf", 74, -15],
    [12, "wolf", 83, 2],
    [13, "spider", 60, 15],
    [14, "spider", 74, 13],
    [15, "spider", 85, -10],
    [20, "wisp", -60, -13],
    [21, "wisp", -76, 11],
    [22, "wisp", -82, -10],
    [23, "golem", -66, 16],
    [24, "golem", -74, -19],
    [30, "colossus", -88, 0],
  ];
  function inWorld(x, z) {
    return (
      Math.hypot(x, z) <= 35 ||
      Math.hypot(x - 68, z) <= 28 ||
      Math.hypot(x + 68, z) <= 28 ||
      (Math.abs(x) >= 30 && Math.abs(x) <= 44 && Math.abs(z) < 2.6)
    );
  }
  function regionName() {
    return player.position.x > 39
      ? "Floresta dos Sussurros"
      : player.position.x < -39
        ? "Ruínas Celestes"
        : "Santuário da Aurora";
  }
  for (const sign of [-1, 1]) {
    const x = 68 * sign;
    const land = cyl(30, 27, 3, sign > 0 ? "#69876a" : "#818da3", x, -1.65, 0, scene, 64);
    land.material = new T.MeshStandardMaterial({
      map: terrainTexture,
      color: sign > 0 ? "#a7c991" : "#b5b6d0",
      roughness: 1,
    });
    cyl(27, 16, 13, sign > 0 ? "#567b6e" : "#606e88", x, -9.5, 0, scene, 16);
    for (let i = 0; i < 23; i++) {
      const bx = sign * (31 + i * 0.6);
      box(0.58, 0.22, 5.3, "#a7a997", bx, 0.02, 0);
      for (const side of [-1, 1]) {
        if (i % 4 === 0) cyl(0.1, 0.15, 1.2, "#7a7967", bx, 0.6, side * 2.55);
        box(0.63, 0.12, 0.12, "#c5bd9a", bx, 1.1, side * 2.55);
      }
    }
    for (let i = 0; i < 36; i++) {
      const xx = x + between(-25, 25),
        z = between(-24, 24);
      if (
        Math.hypot(xx - x, z) > 27 ||
        Math.abs(z) < 5 ||
        Math.abs(xx - x) < 4 ||
        EXTRA_ENEMIES.some((e) => Math.hypot(xx - e[2], z - e[3]) < 2.4)
      )
        continue;
      if (sign > 0) {
        const bamboo = new T.Group();
        scene.add(bamboo);
        bamboo.position.set(xx, 0, z);
        bamboo.rotation.y = between(0, 6.28);
        for (let j = 0; j < 3; j++) {
          const h = between(4, 7),
            px = j * 0.38;
          const stem = cyl(0.075, 0.11, h, "#537957", px, h / 2, 0, bamboo, 6);
          for (let k = 1; k < h; k += 1.2) {
            cyl(0.095, 0.095, 0.08, "#a6bc7d", px, k, 0, bamboo, 6);
            const leaf = mesh(new T.ConeGeometry(0.42, 2.2, 3), "#6e9b68", px + 0.5, k + 0.6, 0, bamboo);
            leaf.scale.z = 0.16;
            leaf.rotation.z = (j % 2 ? 1 : -1) * between(0.6, 1.2);
            leaf.rotation.y = k * 1.7;
          }
        }
        obstacle(xx, z, 0.35);
        cameraOccluders.push(bamboo);
      } else {
        const crystal = mesh(
          new T.ConeGeometry(between(0.3, 0.65), between(1.3, 3), 5),
          new T.MeshStandardMaterial({
            color: i % 2 ? "#9eabd7" : "#9ad4c5",
            metalness: 0.35,
            roughness: 0.2,
            emissive: "#263d60",
            emissiveIntensity: 0.4,
          }),
          xx,
          0.8,
          z,
        );
        crystal.rotation.z = between(-0.3, 0.3);
      }
    }
    for (let i = 0; i < 40; i++) {
      const z = between(-25, 25),
        xx = x + between(-25, 25);
      if (Math.hypot(xx - x, z) > 27) continue;
      const rock = ball(between(0.2, 0.7), sign > 0 ? "#91a77e" : "#909eb6", xx, 0.15, z, scene, 0.6);
    }
    for (let i = 0; i < 20; i++)
      box(1.7, 0.05, 2.8, sign > 0 ? "#9ca88a" : "#b2b6bf", sign * (44 + i * 2), 0.02, Math.sin(i * 0.35) * 0.7);
    lantern(sign * 45, 3.5);
    lantern(sign * 54, 3.5);
  }
  // Instanced undergrowth adds ground detail without hundreds of extra draw calls.
  for (const sign of [-1, 1]) {
    const geo = new T.ConeGeometry(0.11, 0.65, 3),
      grass = new T.InstancedMesh(geo, mat(sign > 0 ? "#83a26e" : "#b1a9c6"), 400),
      dummy = new T.Object3D();
    let count = 0;
    for (let i = 0; i < 600 && count < 400; i++) {
      const x = sign * 68 + between(-27, 27),
        z = between(-26, 26);
      if (Math.hypot(x - sign * 68, z) > 27 || Math.abs(z) < 3) continue;
      dummy.position.set(x, 0.22, z);
      dummy.rotation.set(0, between(0, 6.28), between(-0.3, 0.3));
      dummy.scale.set(1, between(0.5, 1.3), 1);
      dummy.updateMatrix();
      grass.setMatrixAt(count++, dummy.matrix);
    }
    grass.count = count;
    grass.receiveShadow = true;
    scene.add(grass);
  }
  // An open ruin court leaves the boss arena navigable.
  for (const [x, z] of [
    [-85, -7],
    [-85, 7],
    [-93, -7],
    [-93, 7],
  ]) {
    cyl(0.55, 0.8, 5, "#a1aaba", x, 2.5, z, scene, 8);
    cyl(0.9, 0.9, 0.35, "#c0c4cc", x, 5, z);
    obstacle(x, z, 0.7);
  }
  cyl(6, 6, 0.12, "#8c96ab", -88, 0.01, 0, scene, 48);
  ring(5.4, "#c9b2ed", -88, 0, 0.09);
  for (const [i, x, z] of [
    [0, -55, -7],
    [1, -72, 7],
    [2, -81, -17],
  ]) {
    const g = new T.Group();
    scene.add(g);
    g.position.set(x, 0, z);
    const c = mesh(
      new T.OctahedronGeometry(0.6),
      new T.MeshStandardMaterial({
        color: "#c2f3ff",
        emissive: "#65cce9",
        emissiveIntensity: 0.65,
        metalness: 0.4,
        roughness: 0.1,
      }),
      0,
      1.2,
      0,
      g,
    );
    const halo = ring(1, "#9beaff", x, z);
    const tag = label("Memória de cristal · E", "#bceaff");
    tag.position.y = 2.5;
    g.add(tag);
    crystalNodes.push({ id: i, g, c, halo });
  }
  // Each inhabitant gets a distinct silhouette: hair, hat, beard, apron, skin tone.
  const NPC_STYLES = {
    yun: { hairStyle: "bald", hair: "#d9d6cc", beard: "#e6e3da", hat: "band", skin: "#e8c29f", trim: "#e2c27a" },
    lin: { hairStyle: "long", hair: "#3c5b3e", hat: "band", trim: "#a7d38c" },
    mei: { hairStyle: "twin", hair: "#4d4168", hat: "scholar" },
    aya: { hairStyle: "short", hair: "#7a4f38", hat: "straw", skin: "#e8c29f" },
    tao: { hairStyle: "bun", hair: "#2a2622", hat: "straw", apron: "#7b5a3e", skin: "#d9ad86" },
    bo: { hairStyle: "short", hair: "#2b2b2b", beard: "#3a312b", apron: "#5a4636", skin: "#c69472", scale: 1.08 },
    ren: { hairStyle: "short", hair: "#563a2a", hat: "band", trim: "#6fae7c" },
    noor: { hairStyle: "long", hair: "#cfe3ea", hat: "hood", skin: "#d9ad86" },
    hana: { hairStyle: "bun", hair: "#2f2433", hat: "band", trim: "#e7a9d6" },
    sora: { hairStyle: "long", hair: "#1f1b2a", hat: "helm", skin: "#e8c29f" },
  };
  function addNPC(id, name, title, x, z, color, style) {
    const g = human({ robe: color, ...(NPC_STYLES[id] || {}), ...(style || {}) });
    g.position.set(x, 0, z);
    g.rotation.y = Math.PI * 0.2;
    g.userData.sword.visible = false;
    const tag = label(name + " · " + title, "#fff0be");
    tag.position.y = 3.15;
    tag.scale.x = 6;
    g.add(tag);
    const mark = label("!", "#ffe6a5");
    mark.scale.set(1, 1, 1);
    mark.position.y = 3.9;
    g.add(mark);
    npcs.push({ id, name, title, g, mark });
  }
  addNPC("yun", "Mestre Yun", "Mentor do vale", 3, 9, "#c4a576");
  addNPC("lin", "Lin", "Guardiã da floresta", 49, 4, "#639b76");
  addNPC("mei", "Mei", "Cronista das ruínas", -49, 4, "#9f91c5");
  function spawnExtra(id, type, x, z) {
    const t = TYPES[type],
      g = new T.Group();
    scene.add(g);
    g.position.set(x, 0, z);
    const model = M.creatureFor(type, g);
    if (type === "colossus") g.scale.setScalar(1.4);
    const tag = label(t.name, "#eef2ff");
    tag.position.y = type === "wolf" || type === "spider" ? 2 : 3.2;
    g.add(tag);
    const aura = ring(type === "colossus" ? 1.8 : 1, t.color, x, z);
    const e = {
      id,
      type,
      name: t.name,
      kind: t.kind,
      color: t.color,
      power: t.power,
      speed: t.speed,
      reward: t.reward,
      g,
      aura,
      tag,
      hp: t.hp,
      max: t.hp,
      x,
      z,
      boss: type === "colossus",
      hit: 0,
      atk: 1,
      alive: true,
      model,
    };
    enemies.push(e);
    return e;
  }
  function loadExpansion(st) {
    questStates = { ...st.quests };
    collected = [...(st.crystals || [])];
    for (const [id, type, x, z] of EXTRA_ENEMIES) {
      const e = spawnExtra(id, type, x, z),
        saved = st.enemies?.find((n) => n.id === id);
      if (saved) {
        e.alive = saved.alive && saved.hp > 0;
        e.hp = e.alive ? Math.min(e.max, saved.hp) : 0;
        if (e.alive && inWorld(saved.x, saved.z)) e.g.position.set(saved.x, 0, saved.z);
        if (!e.alive) scene.remove(e.g, e.aura);
      }
    }
    for (const c of crystalNodes) c.g.visible = c.halo.visible = !collected.includes(c.id);
    lastRegion = "";
    updateJournalHint();
  }
  function questProgress(id) {
    return id === "yun"
      ? kills + (won ? 1 : 0)
      : id === "lin"
        ? enemies.filter((e) => e.id >= 10 && e.id <= 15 && !e.alive).length
        : id === "mei"
          ? collected.length
          : enemies.some((e) => e.id === 30 && !e.alive)
            ? 1
            : 0;
  }
  function questAvailable(id) {
    return id !== "heart" || questStates.mei === "done";
  }
  function updateJournalHint() {
    const active = Object.keys(QUESTS).filter((id) => questStates[id] === "active");
    $("journalHint").textContent = active.length
      ? active
          .map((id) => QUESTS[id].title + " · " + Math.min(questProgress(id), QUESTS[id].goal) + "/" + QUESTS[id].goal)
          .join(" | ")
      : "Converse com os habitantes · E perto de um NPC";
  }
  function openDialog(title, subtitle, text) {
    running = false;
    keysClear();
    destination = null;
    dialogOpen = true;
    saveCharacter();
    $("dialogTitle").textContent = title;
    $("dialogSubtitle").textContent = subtitle;
    $("dialogText").textContent = text;
    $("dialogActions").replaceChildren();
    $("dialog").hidden = false;
    $("closeDialog").focus();
  }
  function dialogButton(text, fn) {
    const b = document.createElement("button");
    b.textContent = text;
    b.onclick = fn;
    $("dialogActions").append(b);
  }
  function closeDialog() {
    dialogOpen = false;
    $("dialog").hidden = true;
    if (started && menuMode === "playing" && !document.getElementById("epilogue")) running = true;
    clock.getDelta();
  }
  function talk(n) {
    openDialog(
      n.name,
      n.title,
      n.id === "yun"
        ? "O vento trouxe você até nós. Cada lugar guarda uma história. Atravesse as pontes para conhecer Lin, a leste, e Mei, a oeste."
        : n.id === "lin"
          ? "Escute as folhas. Algo perturba as criaturas entre os bambus."
          : "Estas pedras flutuam há séculos. Os cristais ainda lembram por quê.",
    );
    for (const [id, q] of Object.entries(QUESTS)) {
      if (q.npc !== n.id || !questAvailable(id)) continue;
      const st = questStates[id] || "new",
        progress = Math.min(questProgress(id), q.goal);
      const row = document.createElement("article");
      const title = document.createElement("h3");
      title.textContent = q.title;
      const p = document.createElement("p");
      p.textContent = q.text;
      const small = document.createElement("small");
      small.textContent =
        (st === "done" ? "Concluída" : st === "active" ? progress + " / " + q.goal : "Disponível") +
        " · Recompensa: " +
        q.reward +
        " EXP" +
        describeReward(q);
      row.append(title, p, small);
      $("dialogActions").append(row);
      if (st === "new")
        dialogButton("Aceitar: " + q.title, () => {
          questStates[id] = "active";
          if (JadeCampaign.quests[id]) journey.tracked = id;
          saveRequested = true;
          updateJournalHint();
          talk(n);
        });
      else if (st === "active" && progress >= q.goal)
        dialogButton("Entregar missão · +" + q.reward + " EXP", () => {
          if (!canClaimCampaign(id)) {
            serviceNotice("Libere um espaço na mochila para receber o equipamento desta missão.");
            return;
          }
          questStates[id] = "done";
          awardXP(q.reward);
          rewardCampaign(id);
          saveRequested = true;
          updateJournalHint();
          talk(n);
        });
    }
  }
  function openJournal() {
    openDialog(
      "Diário de jornada",
      "MISSÕES E EXPLORAÇÃO",
      "Dezessete lugares ligados por pontes. Siga ao norte para as terras procedurais. M: mapa completo. Marcadores dourados: habitantes. Azul: memórias. Violeta: inimigos. Shift: correr.",
    );
    for (const [id, q] of Object.entries(QUESTS)) {
      if (!questAvailable(id)) continue;
      const p = document.createElement("p");
      p.textContent =
        q.title +
        " — " +
        (questStates[id] === "done"
          ? "Concluída"
          : questStates[id] === "active"
            ? Math.min(questProgress(id), q.goal) + " / " + q.goal
            : "Converse com " + npcs.find((n) => n.id === q.npc).name);
      $("dialogActions").append(p);
    }
    dialogButton("Retornar ao santuário", () => travelTo(0, 8));
  }
  function interact() {
    const n = npcs
      .filter((n) => player.position.distanceTo(n.g.position) < 4.5)
      .sort((a, b) => player.position.distanceTo(a.g.position) - player.position.distanceTo(b.g.position))[0];
    if (n) {
      talk(n);
      return;
    }
    const c = crystalNodes.find((c) => c.g.visible && player.position.distanceTo(c.g.position) < 3);
    if (c) {
      if (questStates.mei !== "active") {
        toast("Converse primeiro com Mei, junto à ponte das ruínas.");
        return;
      }
      collected.push(c.id);
      c.g.visible = c.halo.visible = false;
      burst(c.g.position.x, c.g.position.z, "#a7e9ff", 24);
      saveRequested = true;
      updateJournalHint();
      toast("Memória recuperada · " + collected.length + " / 3");
      return;
    }
    toast("Aproxime-se de um habitante ou de uma memória de cristal.");
  }
  function updateExpansion(dt) {
    const region = regionName();
    if (region !== lastRegion) {
      lastRegion = region;
      $("regionName").textContent = region;
      toast(region);
    }
    const n = npcs
        .filter((n) => player.position.distanceTo(n.g.position) < 4.5)
        .sort((a, b) => player.position.distanceTo(a.g.position) - player.position.distanceTo(b.g.position))[0],
      c = crystalNodes.find((c) => c.g.visible && player.position.distanceTo(c.g.position) < 3);
    $("interactHint").hidden = !(n || c);
    $("interactHint").textContent = n ? "E · Conversar com " + n.name : c ? "E · Investigar memória de cristal" : "";
    for (const n of npcs) {
      const qs = Object.keys(QUESTS).filter((id) => QUESTS[id].npc === n.id && questAvailable(id));
      n.mark.visible = qs.some((id) => questStates[id] !== "done");
      n.mark.position.y = 3.8 + Math.sin(time * 2) * 0.15;
    }
    for (const c of crystalNodes) {
      c.c.rotation.y += dt;
      c.c.position.y = 1.2 + Math.sin(time * 2 + c.id) * 0.2;
    }
    // Track the player with a compact shadow volume to retain detail across islands.
    sun.position.set(player.position.x - 22, 40, player.position.z + 18);
    sun.target.position.set(player.position.x, 0, player.position.z);
    sun.target.updateMatrixWorld();
  }
  $("closeDialog").onclick = closeDialog;
  $("journalBtn").onclick = () => {
    if (started && running) openJournal();
  };
  // World map with readable region labels, quest markers and selected target.
  minimap = function () {
    map.clearRect(0, 0, 170, 170);
    map.fillStyle = "#1d3937";
    map.fillRect(0, 0, 170, 170);
    const scale = 0.77,
      toX = (x) => 85 + x * scale,
      toY = (z) => 85 + z * scale;
    map.strokeStyle = "#c7b795";
    map.lineWidth = 4;
    map.beginPath();
    map.moveTo(30, 85);
    map.lineTo(140, 85);
    map.stroke();
    for (const [x, r, color] of [
      [0, 35, "#718c72"],
      [68, 28, "#547d62"],
      [-68, 28, "#707e96"],
    ]) {
      map.fillStyle = color;
      map.beginPath();
      map.arc(toX(x), 85, r * scale, 0, 7);
      map.fill();
    }
    for (const e of enemies.filter((e) => e.alive && !e.dormant)) {
      map.fillStyle = e === selected ? "#ffffff" : e.boss ? "#ffac77" : "#d7a9e8";
      map.beginPath();
      map.arc(toX(e.g.position.x), toY(e.g.position.z), e.boss ? 3 : 1.8, 0, 7);
      map.fill();
    }
    for (const n of npcs) {
      map.fillStyle = "#ffe3a1";
      map.fillRect(toX(n.g.position.x) - 2, toY(n.g.position.z) - 2, 4, 4);
    }
    for (const c of crystalNodes.filter((c) => c.g.visible)) {
      map.fillStyle = "#a6efff";
      map.fillRect(toX(c.g.position.x) - 1.5, toY(c.g.position.z) - 1.5, 3, 3);
    }
    map.fillStyle = "#fff";
    map.beginPath();
    map.arc(toX(player.position.x), toY(player.position.z), 3.5, 0, 7);
    map.fill();
    map.font = "10px Georgia";
    map.textAlign = "center";
    map.fillStyle = "#e2e5d8";
    map.fillText("RUÍNAS", 32, 48);
    map.fillText("VALE", 85, 48);
    map.fillText("BAMBU", 138, 48);
    map.font = "9px sans-serif";
    map.fillText("◆ Habitantes   • Inimigos", 85, 137);
  };
  // Layered impacts and vertical light columns make each class identifiable.
  const baseNovaFX = novaFX;
  novaFX = function (x, z) {
    baseNovaFX(x, z);
    for (let i = 0; i < 6; i++) {
      const a = (i * Math.PI) / 3,
        r = classId === "mage" ? 2.4 : 1.7;
      const m = mesh(
        new T.CylinderGeometry(0.035, 0.18, 4.5, 6),
        new T.MeshBasicMaterial({
          color: config().color,
          transparent: true,
          opacity: 0.65,
          blending: T.AdditiveBlending,
          depthWrite: false,
        }),
        x + Math.cos(a) * r,
        2,
        z + Math.sin(a) * r,
      );
      addFX(m, 0.65, { grow: 0.8 });
    }
    const flash = glow("#fff8dd", x, 1, z, 3);
    addFX(flash, 0.22, { grow: 1.5 });
  };

  // v0.5: inventory, procedural frontier and allied shadow creatures.
  const S = JadeSystems;
  let bag = S.starter("sword"),
    gearBonus = S.bonuses(bag),
    inventoryOpen = false,
    atlasOpen = false,
    inventoryTab = "all",
    chosenItem = null,
    discardItem = null;
  let worldData = S.generateWorld(20260920),
    discovered = [],
    worldGroups = [],
    worldObstacles = [],
    summons = [],
    summonBoost = 0,
    adventureTimer = 0;
  const SUMMON_TYPES = {
    hound: { name: "Cão sombrio", hp: 85, damage: 12, speed: 6, range: 2.5, color: "#8873b9" },
    shade: { name: "Espectro", hp: 65, damage: 10, speed: 5.5, range: 9, color: "#bba0f5" },
    brute: { name: "Bruto abissal", hp: 145, damage: 16, speed: 4.8, range: 2.8, color: "#655583" },
  };
  function refreshGear() {
    gearBonus = S.bonuses(bag);
  }
  function canUse(it) {
    return (!it.classId || it.classId === classId) && it.required <= level;
  }
  function inventoryMessage(message) {
    $("inventoryNotice").textContent = message;
  }
  function openInventory() {
    if (!started || menuMode !== "playing" || dialogOpen || atlasOpen) return;
    running = false;
    keysClear();
    destination = null;
    inventoryOpen = true;
    chosenItem = null;
    discardItem = null;
    $("discardConfirm").hidden = true;
    $("inventory").hidden = false;
    saveCharacter();
    renderInventory();
    $("closeInventory").focus();
  }
  function closeInventory() {
    inventoryOpen = false;
    $("inventory").hidden = true;
    discardItem = null;
    $("discardConfirm").hidden = true;
    saveCharacter();
    if (started && menuMode === "playing" && !document.getElementById("epilogue")) running = true;
    keysClear();
    clock.getDelta();
  }
  function renderInventory() {
    $("bagOwner").textContent = profileName + " · " + config().name + " · Nv. " + level;
    $("bagCapacity").textContent = bag.items.length + " / 60 espaços";
    $("bagCoins").textContent = bag.coins + " moedas de jade";
    $("equipmentSlots").replaceChildren();
    for (const [slot, title] of [
      ["weapon", "Arma"],
      ["armor", "Armadura"],
      ["accessory", "Acessório"],
    ]) {
      const it = S.byId(bag.equipped[slot]),
        b = document.createElement("button");
      b.className = "equipmentSlot";
      const small = document.createElement("small");
      small.textContent = title.toUpperCase();
      const strong = document.createElement("b");
      strong.textContent = it ? it.icon + " " + it.name : "Espaço vazio";
      const info = document.createElement("span");
      info.textContent = it ? itemStats(it) : "Selecione um item na mochila";
      b.append(small, strong, info);
      b.onclick = () => {
        if (it) {
          chosenItem = it.id;
          renderInventory();
        }
      };
      $("equipmentSlots").append(b);
    }
    $("inventoryTabs").replaceChildren();
    for (const [key, title] of Object.entries(S.CATEGORIES)) {
      const b = document.createElement("button");
      b.setAttribute("role", "tab");
      b.setAttribute("aria-selected", String(inventoryTab === key));
      b.dataset.category = key;
      b.textContent = title;
      b.onclick = () => {
        inventoryTab = key;
        chosenItem = null;
        renderInventory();
      };
      $("inventoryTabs").append(b);
    }
    const search = $("itemSearch").value.trim().toLocaleLowerCase("pt-BR"),
      rarity = $("rarityFilter").value,
      usable = $("usableFilter").checked,
      order = $("itemSort").value,
      ranks = ["common", "uncommon", "rare", "epic"];
    const rows = bag.items
      .map((row) => ({ ...S.byId(row.id), qty: row.qty }))
      .filter(
        (it) =>
          (inventoryTab === "all" || it.category === inventoryTab) &&
          (!search || it.name.toLocaleLowerCase("pt-BR").includes(search)) &&
          (rarity === "all" || it.rarity === rarity) &&
          (!usable || canUse(it)),
      );
    rows.sort((a, b) =>
      order === "rarity"
        ? ranks.indexOf(b.rarity) - ranks.indexOf(a.rarity) || a.name.localeCompare(b.name)
        : order === "level"
          ? b.required - a.required || a.name.localeCompare(b.name)
          : order === "name"
            ? a.name.localeCompare(b.name)
            : a.category.localeCompare(b.category) || a.name.localeCompare(b.name),
    );
    $("itemGrid").replaceChildren();
    for (const it of rows) {
      const button = document.createElement("button");
      button.className = "itemCard" + (chosenItem === it.id ? " chosen" : "");
      button.dataset.item = it.id;
      button.style.setProperty("--rarity", S.RARITIES[it.rarity].color);
      button.setAttribute("aria-label", it.name + ", " + it.qty + " unidade(s)");
      const icon = document.createElement("span");
      icon.className = "itemIcon";
      icon.textContent = it.icon;
      const title = document.createElement("b");
      title.textContent = it.name;
      const small = document.createElement("small");
      small.textContent = S.RARITIES[it.rarity].name + (it.slot ? " · Nv. " + it.required : "");
      const qty = document.createElement("span");
      qty.className = "itemQty";
      qty.textContent = "×" + it.qty;
      button.append(icon, title, small, qty);
      if (Object.values(bag.equipped).includes(it.id)) {
        const eq = document.createElement("span");
        eq.className = "equippedMark";
        eq.textContent = "EQUIPADO";
        button.append(eq);
      }
      button.onclick = () => {
        chosenItem = it.id;
        discardItem = null;
        $("discardConfirm").hidden = true;
        renderInventory();
      };
      $("itemGrid").append(button);
    }
    if (!rows.length) {
      const p = document.createElement("p");
      p.className = "inventoryEmpty";
      p.textContent = "Nenhum item corresponde aos filtros.";
      $("itemGrid").append(p);
    }
    renderItemDetail();
  }
  function itemStats(it) {
    return it.slot === "weapon"
      ? "+" + it.attack + " de ataque"
      : it.slot === "armor"
        ? "+" + it.defense + " de defesa"
        : it.slot === "accessory"
          ? "+" + it.spirit + " de poder espiritual"
          : it.description;
  }
  function renderItemDetail() {
    const wrap = $("itemDetail");
    wrap.replaceChildren();
    const it = S.byId(chosenItem);
    if (!it || !bag.items.some((row) => row.id === it.id)) {
      const p = document.createElement("p");
      p.textContent =
        "Selecione um item para equipar, usar ou comparar. Ataque: +" +
        gearBonus.attack +
        " · Defesa: " +
        gearBonus.defense +
        " · Espírito: +" +
        gearBonus.spirit;
      wrap.append(p);
      return;
    }
    wrap.style.setProperty("--rarity", S.RARITIES[it.rarity].color);
    const icon = document.createElement("span");
    icon.className = "detailIcon";
    icon.textContent = it.icon;
    const title = document.createElement("h3");
    title.textContent = it.name;
    const info = document.createElement("p");
    info.textContent = S.RARITIES[it.rarity].name + " · " + S.CATEGORIES[it.category];
    const stats = document.createElement("p");
    stats.textContent = itemStats(it);
    wrap.append(icon, title, info, stats);
    const equipped = Object.values(bag.equipped).includes(it.id);
    if (it.slot) {
      const requirement = document.createElement("p");
      requirement.textContent =
        "Requer nível " + it.required + (it.classId ? " · " + CLASSES[it.classId].name : " · Todas as classes");
      wrap.append(requirement);
      const current = S.byId(bag.equipped[it.slot]);
      if (!equipped) {
        const diff = document.createElement("p");
        const delta =
          it.attack + it.defense + it.spirit - (current ? current.attack + current.defense + current.spirit : 0);
        diff.textContent = "Comparação com equipado: " + (delta >= 0 ? "+" : "") + delta;
        wrap.append(diff);
      }
      detailButton(
        equipped ? "Desequipar" : canUse(it) ? "Equipar" : "Requisitos não atendidos",
        () => {
          if (equipped) bag.equipped[it.slot] = null;
          else if (canUse(it)) bag.equipped[it.slot] = it.id;
          else return;
          refreshGear();
          saveCharacter();
          renderInventory();
          inventoryMessage(equipped ? "Item desequipado." : "Equipamento atualizado.");
        },
        !equipped && !canUse(it),
      );
    }
    if (it.category === "consumable") detailButton("Usar", () => useItem(it));
    if (!equipped)
      detailButton(
        "Descartar uma unidade",
        () => {
          discardItem = it.id;
          $("discardConfirm").hidden = false;
        },
        false,
        "discardButton",
      );
    else {
      const p = document.createElement("p");
      p.textContent = "Desequipe antes de descartar.";
      wrap.append(p);
    }
  }
  function detailButton(text, fn, disabled = false, cls = "") {
    const b = document.createElement("button");
    b.textContent = text;
    b.disabled = disabled;
    b.className = cls;
    b.onclick = fn;
    $("itemDetail").append(b);
  }
  function removeItemUnit(id) {
    const row = bag.items.find((n) => n.id === id);
    if (!row) return;
    row.qty--;
    if (row.qty <= 0) bag.items.splice(bag.items.indexOf(row), 1);
  }
  function useItem(it) {
    if ((it.key === "health" || it.key === "mana") && potionCD > 0) {
      inventoryMessage("Aguarde " + Math.ceil(potionCD) + "s para beber outro elixir.");
      return;
    }
    if (it.key === "health") {
      if (hp >= 100) {
        inventoryMessage("Sua vida já está completa. O elixir foi preservado.");
        return;
      }
      hp = Math.min(100, hp + 60);
    } else if (it.key === "mana") {
      if (mp >= 100) {
        inventoryMessage("Sua energia já está completa. O elixir foi preservado.");
        return;
      }
      mp = Math.min(100, mp + 65);
    } else return;
    potionCD = 6;
    removeItemUnit(it.id);
    saveCharacter();
    hud();
    renderInventory();
    inventoryMessage(it.name + " utilizado.");
  }
  function putItem(it, qty = 1) {
    const row = bag.items.find((n) => n.id === it.id);
    if (row && row.qty < 999) {
      const n = Math.min(999 - row.qty, qty);
      row.qty += n;
      if (n === qty) return true;
      qty -= n;
    }
    if (!row && bag.items.length < 60) {
      bag.items.push({ id: it.id, qty });
      return true;
    }
    bag.coins += Math.max(5, it.tier * 8) * qty;
    return false;
  }
  function grantLoot(e) {
    const lv = e.level || (e.boss ? 3 : e.id >= 10 ? 2 : 1),
      rand = S.random(worldData.seed + e.id * 913 + (e.lootCycle || 0) * 771),
      roll = rand(),
      tier = Math.min(12, Math.max(1, Math.floor(lv * 0.75))),
      rarity = e.boss ? "rare" : roll > 0.93 ? "epic" : roll > 0.73 ? "rare" : roll > 0.4 ? "uncommon" : "common";
    const key =
      e.id < 5
        ? e.id % 2
          ? "mana"
          : "health"
        : roll < 0.25
          ? "health"
          : roll < 0.4
            ? "mana"
            : roll < 0.56
              ? "shard"
              : roll < 0.75
                ? S.WEAPONS[classId]
                : roll < 0.9
                  ? "robe"
                  : "amulet";
    const it = S.item(key, tier, rarity),
      added = putItem(it, e.boss && it.category === "material" ? 3 : 1);
    bag.coins += 4 + lv * 3;
    e.lootCycle = (e.lootCycle || 0) + 1;
    $("lootNotice").textContent = added ? "Recebido: " + it.name : "Mochila cheia · item convertido em moedas de jade";
    $("lootNotice").classList.add("show");
    lootTimer = 4;
    saveRequested = true;
  }
  let lootTimer = 0;
  $("inventoryBtn").onclick = () => {
    if (running) openInventory();
  };
  $("closeInventory").onclick = closeInventory;
  for (const id of ["itemSearch", "rarityFilter", "itemSort", "usableFilter"])
    $(id).addEventListener(id === "itemSearch" ? "input" : "change", renderInventory);
  $("cancelDiscard").onclick = () => {
    discardItem = null;
    $("discardConfirm").hidden = true;
  };
  $("confirmDiscard").onclick = () => {
    if (discardItem && !Object.values(bag.equipped).includes(discardItem)) removeItemUnit(discardItem);
    discardItem = null;
    $("discardConfirm").hidden = true;
    saveCharacter();
    renderInventory();
    inventoryMessage("Uma unidade foi descartada.");
  };
  function destroyGroup(group) {
    scene.remove(group);
    const geometries = new Set(),
      materials = new Set(),
      textures = new Set();
    group.traverse((o) => {
      if (!o.isSprite && o.geometry && !o.geometry.userData.shared) geometries.add(o.geometry);
      if (o.material && !o.material.userData.shared) {
        materials.add(o.material);
        const map = o.material.map;
        if (map && map !== glowTexture && map !== terrainTexture && !map.userData.shared) textures.add(map);
      }
      if (o.isInstancedMesh) o.dispose?.();
    });
    geometries.forEach((g) => g.dispose());
    materials.forEach((m) => m.dispose());
    textures.forEach((t) => t.dispose());
  }
  // v1.1 scenery kits for the procedural frontier.
  const detailCanvas = document.createElement("canvas");
  detailCanvas.width = detailCanvas.height = 512;
  {
    const c = detailCanvas.getContext("2d"),
      rr = S.random(4242);
    c.fillStyle = "#d8d8d8";
    c.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 9000; i++) {
      const v = Math.round(170 + rr() * 85);
      c.fillStyle = "rgb(" + v + "," + v + "," + v + ")";
      c.globalAlpha = 0.35;
      c.beginPath();
      c.ellipse(rr() * 512, rr() * 512, 1 + rr() * 5, 0.6 + rr() * 2.5, rr() * 3, 0, 7);
      c.fill();
    }
    c.globalAlpha = 1;
  }
  const detailTexture = new T.CanvasTexture(detailCanvas);
  detailTexture.colorSpace = T.SRGBColorSpace;
  detailTexture.wrapS = detailTexture.wrapT = T.RepeatWrapping;
  detailTexture.repeat.set(3, 3);
  detailTexture.userData.shared = true;
  const decorMaterial = M.toon();
  decorMaterial.userData.shared = true;
  const decorCache = new Map();
  function kitGeometry(k) {
    const lit = M.Kit.merge(k.layers.lit),
      glow = M.Kit.merge(k.layers.glow);
    k.layers = { lit: [], glow: [] };
    return { lit, glow };
  }
  function biomeDecor(biome) {
    if (decorCache.has(biome)) return decorCache.get(biome);
    const out = [],
      K = () => new M.Kit();
    if (biome === 0) {
      for (const [c1, c2] of [
        ["#3f7f62", "#57986f"],
        ["#4d8a52", "#6aa65d"],
      ]) {
        const k = K();
        k.cyl(0.16, 0.28, 1.6, "#6b5642", 0, 0.8, 0, 6);
        for (let i = 0; i < 4; i++) k.cone(1.55 - i * 0.32, 1.5, i % 2 ? c2 : c1, 0, 1.5 + i * 0.85, 0, 8);
        out.push(kitGeometry(k));
      }
    } else if (biome === 1) {
      {
        const k = K();
        const bands = ["#c99a5c", "#b5824a", "#d8ae6d", "#a8733f"];
        for (let i = 0; i < 4; i++) k.cyl(0.95 - i * 0.12, 1.05 - i * 0.12, 0.9, bands[i], 0, 0.45 + i * 0.9, 0, 7);
        k.cyl(0.55, 0.62, 0.3, "#e0bd80", 0, 3.75, 0, 7);
        k.sphere(0.5, "#b88b55", 0.9, 0.25, 0.4, 1, 0.5, 1, 1);
        out.push(kitGeometry(k));
      }
      {
        const k = K();
        k.cyl(0.28, 0.32, 2.6, "#5f8d55", 0, 1.3, 0, 8);
        for (const sx of [-1, 1]) {
          k.cyl(0.16, 0.18, 0.7, "#5f8d55", sx * 0.45, 1.3 + (sx > 0 ? 0.3 : 0), 0, 7, 0, 0, Math.PI / 2);
          k.cyl(0.16, 0.18, 0.9, "#6c9a5f", sx * 0.78, 1.7 + (sx > 0 ? 0.3 : 0), 0, 7);
        }
        k.sphere(0.12, "#f07fa0", 0, 2.65, 0, 1, 0.7, 1, 1);
        k.sphere(0.45, "#c9a36b", 0.6, 0.15, -0.4, 1, 0.45, 1, 1);
        out.push(kitGeometry(k));
      }
    } else if (biome === 2) {
      for (const c1 of ["#3e6f78", "#4f7f86"]) {
        const k = K();
        k.cyl(0.15, 0.25, 1.4, "#5a4a3c", 0, 0.7, 0, 6);
        for (let i = 0; i < 4; i++) {
          k.cone(1.45 - i * 0.3, 1.4, c1, 0, 1.4 + i * 0.8, 0, 8);
          k.cone(1.2 - i * 0.28, 0.5, "#f4fbff", 0, 1.88 + i * 0.8, 0, 8);
        }
        k.sphere(0.6, "#eef7fb", 0.7, 0.1, 0.3, 1.2, 0.4, 1, 1);
        out.push(kitGeometry(k));
      }
    } else {
      {
        const k = K();
        k.cyl(0.14, 0.3, 2.2, "#3a3046", 0, 1.1, 0, 6, 0, 0, 0.18);
        for (const [x, y, rz] of [
          [0.5, 2.3, -0.9],
          [-0.45, 2.0, 0.8],
          [0.1, 2.6, 0.2],
        ])
          k.cyl(0.05, 0.1, 1.1, "#3a3046", x, y, 0, 5, 0, 0, rz);
        for (const [x, y] of [
          [0.95, 2.75],
          [-0.85, 2.35],
          [0.15, 3.2],
        ])
          k.sphere(0.42, "#6b5a8f", x, y, 0, 1, 0.75, 1, 1);
        out.push(kitGeometry(k));
      }
      {
        const k = K();
        for (let i = 0; i < 5; i++) {
          const a = (i / 5) * Math.PI * 2;
          k.add(new T.OctahedronGeometry(0.35), i % 2 ? "#c8a6ff" : "#9f7fe0", Math.cos(a) * 0.4, 0.8, Math.sin(a) * 0.4, 0, a, (i - 2) * 0.15, 0.7, 2.4 + (i % 3) * 0.5, 0.7, "glow");
        }
        k.sphere(0.8, "#4d4262", 0, 0.1, 0, 1.2, 0.45, 1.2, 1);
        out.push(kitGeometry(k));
      }
    }
    decorCache.set(biome, out);
    return out;
  }
  const scatterCache = new Map();
  function biomeScatter(biome) {
    if (scatterCache.has(biome)) return scatterCache.get(biome);
    const k = new M.Kit();
    if (biome === 0) {
      k.sphere(0.45, "#5f9a5c", 0, 0.25, 0, 1.2, 0.7, 1, 1).sphere(0.3, "#78ad66", 0.35, 0.3, 0.2, 1, 0.8, 1, 1);
      for (let i = 0; i < 3; i++) k.sphere(0.07, ["#f2d36b", "#f0a3c0", "#ffffff"][i], Math.cos(i * 2) * 0.35, 0.55, Math.sin(i * 2) * 0.3, 1, 1, 1, 1);
    } else if (biome === 1) {
      k.sphere(0.35, "#b28452", 0, 0.12, 0, 1.3, 0.55, 1, 1).sphere(0.2, "#c99a5c", 0.4, 0.08, 0.25, 1, 0.6, 1, 1);
    } else if (biome === 2) {
      k.sphere(0.5, "#f3fafd", 0, 0.05, 0, 1.4, 0.4, 1.1, 1).add(new T.OctahedronGeometry(0.2), "#bfe8f5", 0.3, 0.35, 0, 0, 0, 0.3, 0.7, 1.6, 0.7);
    } else {
      k.sphere(0.35, "#4d4262", 0, 0.1, 0, 1.3, 0.5, 1, 1).add(new T.OctahedronGeometry(0.16), "#b89af0", 0.2, 0.35, 0, 0, 0, 0.2, 0.7, 2, 0.7);
    }
    const g = M.Kit.merge(k.layers.lit);
    scatterCache.set(biome, g);
    return g;
  }
  function buildWilderness(seed) {
    for (const g of worldGroups) destroyGroup(g);
    worldGroups = [];
    for (const o of worldObstacles) {
      const i = obstacles.indexOf(o);
      if (i >= 0) obstacles.splice(i, 1);
    }
    worldObstacles = [];
    worldData = S.generateWorld(seed);
    for (const r of worldData.regions) {
      const b = S.BIOMES[r.biome],
        g = new T.Group();
      g.position.set(r.x, 0, r.z);
      g.userData.region = r.id;
      scene.add(g);
      worldGroups.push(g);
      cyl(r.r + 1, r.r - 2, 3, b.ground, 0, -1.65, 0, g, 48).material = new T.MeshStandardMaterial({
        map: detailTexture,
        color: b.ground,
        roughness: 1,
      });
      cyl(r.r - 2, r.r * 0.55, 13, b.rock, 0, -9.5, 0, g, 12);
      const center = cyl(4.2, 4.5, 0.14, "#adb3a1", 0, 0.01, 0, g, 32);
      const marker = mesh(
        new T.TorusGeometry(3.7, 0.035, 5, 48),
        new T.MeshBasicMaterial({ color: b.rock }),
        0,
        0.1,
        0,
        g,
      );
      marker.rotation.x = Math.PI / 2;
      // Biome vegetation: two instanced variants (lit + glow layers) per region.
      const variants = biomeDecor(r.biome),
        dummy = new T.Object3D(),
        lists = variants.map(() => []);
      r.decor.forEach((d, i) => {
        lists[i % variants.length].push(d);
        const o = { x: r.x + d.x, z: r.z + d.z, r: 0.55 };
        obstacles.push(o);
        worldObstacles.push(o);
      });
      variants.forEach((v, vi) => {
        const list = lists[vi];
        if (!list.length) return;
        for (const [geo, material] of [
          [v.lit, decorMaterial],
          [v.glow, M.glowMaterial()],
        ]) {
          if (!geo) continue;
          const inst = new T.InstancedMesh(geo, material, list.length);
          list.forEach((d, i) => {
            dummy.position.set(d.x, 0, d.z);
            dummy.rotation.set(0, d.angle, 0);
            dummy.scale.setScalar(d.size);
            dummy.updateMatrix();
            inst.setMatrixAt(i, dummy.matrix);
          });
          inst.castShadow = material === decorMaterial;
          inst.receiveShadow = true;
          g.add(inst);
        }
      });
      // Small scatter: bushes, stones, snow mounds or shards.
      {
        const sc = biomeScatter(r.biome),
          rand2 = S.random(worldData.seed + r.id * 911),
          inst = new T.InstancedMesh(sc, decorMaterial, 70);
        let n = 0;
        for (let i = 0; i < 160 && n < 70; i++) {
          const x = (rand2() - 0.5) * r.r * 1.8,
            z = (rand2() - 0.5) * r.r * 1.8;
          if (Math.abs(x) < 3.2 || Math.abs(z) < 3.2 || Math.hypot(x, z) > r.r - 2.5) continue;
          dummy.position.set(x, 0, z);
          dummy.rotation.set(0, rand2() * 6.28, 0);
          dummy.scale.setScalar(0.6 + rand2() * 0.8);
          dummy.updateMatrix();
          inst.setMatrixAt(n++, dummy.matrix);
        }
        inst.count = n;
        inst.receiveShadow = true;
        g.add(inst);
      }
      const groundDetail = new T.InstancedMesh(new T.ConeGeometry(0.1, 0.45, 3), mat(b.rock), 220),
        rand = S.random(worldData.seed + r.id * 137);
      let count = 0;
      for (let i = 0; i < 300 && count < 220; i++) {
        const x = (rand() - 0.5) * r.r * 1.8,
          z = (rand() - 0.5) * r.r * 1.8;
        if (Math.abs(x) < 4 || Math.abs(z) < 4 || Math.hypot(x, z) > r.r - 2) continue;
        dummy.position.set(x, 0.17, z);
        dummy.rotation.set(0, rand() * 6.28, 0);
        dummy.scale.setScalar(0.6 + rand());
        dummy.updateMatrix();
        groundDetail.setMatrixAt(count++, dummy.matrix);
      }
      groundDetail.count = count;
      g.add(groundDetail);
      const name = label("Nv. " + r.tier + " · " + r.name, "#f6e4b7");
      name.scale.set(10, 1.1, 1);
      name.position.set(0, 4.5, 0);
      g.add(name);
    }
    const roads = new T.Group();
    scene.add(roads);
    worldGroups.push(roads);
    const tileGeo = new T.BoxGeometry(5.4, 0.15, 1.85),
      tileCount = worldData.bridges.reduce((n, b) => n + Math.ceil(Math.hypot(b.x2 - b.x1, b.z2 - b.z1) / 2), 0),
      tiles = new T.InstancedMesh(tileGeo, mat("#b2b3a1"), tileCount),
      dummy = new T.Object3D();
    let i = 0;
    for (const b of worldData.bridges) {
      const length = Math.hypot(b.x2 - b.x1, b.z2 - b.z1),
        dx = (b.x2 - b.x1) / length,
        dz = (b.z2 - b.z1) / length,
        count = Math.ceil(length / 2);
      for (let j = 0; j < count; j++) {
        const t = (j + 0.5) / count;
        dummy.position.set(b.x1 + (b.x2 - b.x1) * t, 0.01, b.z1 + (b.z2 - b.z1) * t);
        dummy.rotation.set(0, Math.atan2(dx, dz), 0);
        dummy.updateMatrix();
        tiles.setMatrixAt(i++, dummy.matrix);
      }
      const gap = length - 58;
      for (const side of [-1, 1]) {
        const rail = box(
          0.13,
          0.15,
          gap,
          "#b9a778",
          (b.x1 + b.x2) / 2 + dz * side * 2.6,
          1.1,
          (b.z1 + b.z2) / 2 - dx * side * 2.6,
          roads,
        );
        rail.rotation.y = Math.atan2(dx, dz);
        for (const end of [-1, 1])
          cyl(
            0.1,
            0.15,
            1.2,
            "#827e6b",
            (b.x1 + b.x2) / 2 + (dx * end * gap) / 2 + dz * side * 2.6,
            0.5,
            (b.z1 + b.z2) / 2 + (dz * end * gap) / 2 - dx * side * 2.6,
            roads,
          );
      }
    }
    tiles.receiveShadow = true;
    roads.add(tiles);
  }
  const originalInWorld = inWorld;
  inWorld = function (x, z) {
    return (
      originalInWorld(x, z) ||
      worldData.regions.some((r) => Math.hypot(x - r.x, z - r.z) < r.r) ||
      worldData.bridges.some((b) => S.onBridge(x, z, b))
    );
  };
  const originalRegionName = regionName;
  regionName = function () {
    const r = regionAt(player.position.x, player.position.z);
    return r ? r.name + " · Nv. " + r.tier : player.position.z < -35 ? "Passagens das nuvens" : originalRegionName();
  };
  function regionAt(x, z) {
    return worldData.regions.find((r) => Math.hypot(x - r.x, z - r.z) < r.r);
  }
  function loadAdventure(st) {
    bag = S.cleanInventory(st.inventory, classId, level);
    refreshGear();
    discovered = [...(st.discovered || [])];
    summonBoost = 0;
    for (const f of worldData.foes) {
      const e = spawnExtra(f.id, f.type, f.x, f.z);
      e.procedural = true;
      e.level = f.level;
      e.region = f.region;
      e.max = f.max;
      e.hp = f.max;
      e.power = f.power;
      e.reward = f.reward;
      e.aggro = 10;
      e.kind = (f.elite ? "ELITE" : "CRIATURA") + " · NÍVEL " + f.level;
      e.boss = f.elite;
      e.name = S.BIOMES[worldData.regions[f.region].biome].name.split(" ")[0] + " · " + TYPES[f.type].name;
      e.tag.material.map.dispose();
      e.tag.material.dispose();
      e.g.remove(e.tag);
      e.tag = label(e.name + " · Nv. " + e.level, "#eed4f0");
      e.tag.position.y = e.boss ? 3.5 : 3;
      e.g.add(e.tag);
      const saved = st.enemies?.find((n) => n.id === e.id);
      if (saved) {
        e.lootCycle = saved.cycle || 0;
        e.alive = saved.alive && saved.hp > 0;
        e.hp = e.alive ? Math.min(e.max, saved.hp) : 0;
        e.respawn = e.alive ? 0 : Math.max(0.1, saved.respawn ?? 180);
        if (e.alive && Math.hypot(saved.x - f.x, saved.z - f.z) < 30 && inWorld(saved.x, saved.z))
          e.g.position.set(saved.x, 0, saved.z);
        if (!e.alive) scene.remove(e.g, e.aura);
      }
    }
    if (classId === "summoner") for (const n of st.summons || []) summonCreature(n.kind, n.hp, n.life);
    lootTimer = 0;
    $("lootNotice").classList.remove("show");
    inventoryOpen = atlasOpen = false;
    $("inventory").hidden = $("atlas").hidden = true;
    updateSummonHUD();
  }
  function summonCreature(kind, savedHP, savedLife) {
    const t = SUMMON_TYPES[kind],
      g = new T.Group();
    scene.add(g);
    const model = M.creatureFor(kind, g);
    g.userData.model = model;
    const idx = Object.keys(SUMMON_TYPES).indexOf(kind);
    g.position.copy(player.position).add(new T.Vector3((idx - 1) * 1.8, 0, 2));
    const tag = label(t.name + " · aliado", "#ceb6ff");
    tag.position.y = 3;
    g.add(tag);
    const aura = ring(0.7, "#b998ef", g.position.x, g.position.z);
    const max = t.hp + level * 12;
    summons.push({ kind, g, aura, hp: savedHP ? Math.min(max, savedHP) : max, max, life: savedLife || 60, atk: 0.5 });
    return g;
  }
  function clearSummons() {
    for (const n of summons) {
      destroyGroup(n.g);
      destroyGroup(n.aura);
    }
    summons = [];
    summonBoost = 0;
    if ($("summonHUD")) $("summonHUD").hidden = true;
  }
  function castSummoner(i) {
    const c = config();
    if (i === 1) {
      const boost = summonBoost;
      clearSummons();
      summonBoost = boost;
      for (const kind of Object.keys(SUMMON_TYPES)) summonCreature(kind);
      magicCircle(player.position.x, player.position.z, c.color, 2.7);
      burst(player.position.x, player.position.z, "#bc88ff", 35);
      toast("Pacto firmado · três criaturas das trevas por 60s.");
    } else {
      if (hp >= 100 && !summons.length) {
        toast("Invoque aliados com 2 ou use o ritual quando precisar de vida.");
        return;
      }
      hp = Math.min(100, hp + 30);
      for (const n of summons) n.hp = n.max;
      summonBoost = 8;
      healFX();
      toast("Ritual das almas · cura e +60% de dano dos aliados por 8s.");
    }
    mp -= c.costs[i];
    cds[i] = c.cooldowns[i];
    saveRequested = true;
    sfx("summon");
    updateSummonHUD();
  }
  function enemyVictim(e) {
    let victim = { position: player.position },
      distance = distanceTo(e);
    for (const n of summons) {
      if (n.hp <= 0) continue;
      const d = n.g.position.distanceTo(e.g.position) * (n.kind === "brute" ? 0.75 : 1);
      if (d < distance) {
        victim = { position: n.g.position };
        distance = d;
      }
    }
    return victim;
  }
  function resolveEnemyStrike(e) {
    const radius = e.type === "wisp" ? 1.7 : 2.5,
      power = e.power || (e.boss ? 15 : 6);
    for (const n of summons)
      if (Math.hypot(n.g.position.x - e.strike.x, n.g.position.z - e.strike.z) < radius)
        n.hp -= power * (n.kind === "brute" ? 0.75 : 1);
    if (dodgeTime <= 0 && Math.hypot(player.position.x - e.strike.x, player.position.z - e.strike.z) < radius) {
      combatTime = 6;
      hp -= power * config().armor * (shieldTime > 0 ? 0.35 : 1) * (1 - Math.min(0.65, gearBonus.defense / 100));
      sfx("hurt");
      if (hp <= 0) {
        respawn();
        return true;
      }
    }
    return false;
  }
  function moveCompanion(n, target, dt, speed) {
    const d = target.clone().sub(n.g.position);
    d.y = 0;
    if (d.length() < 0.1) return;
    d.normalize();
    const nx = n.g.position.x + d.x * dt * speed,
      nz = n.g.position.z + d.z * dt * speed;
    if (legal(nx, nz)) n.g.position.set(nx, 0, nz);
    else {
      if (legal(nx, n.g.position.z)) n.g.position.x = nx;
      if (legal(n.g.position.x, nz)) n.g.position.z = nz;
    }
    n.g.rotation.y = Math.atan2(d.x, d.z);
  }
  function updateSummons(dt) {
    summonBoost = Math.max(0, summonBoost - dt);
    for (let i = summons.length - 1; i >= 0; i--) {
      const n = summons[i],
        t = SUMMON_TYPES[n.kind];
      n.life -= dt;
      n.atk -= dt;
      if (n.life <= 0 || n.hp <= 0) {
        destroyGroup(n.g);
        destroyGroup(n.aura);
        summons.splice(i, 1);
        saveRequested = true;
        continue;
      }
      if (n.g.position.distanceTo(player.position) > 28)
        n.g.position.copy(player.position).add(new T.Vector3(i - 1, 0, 1));
      const target =
        selected?.alive && distanceTo(selected) < 22
          ? selected
          : enemies
              .filter((e) => e.alive && !e.dormant && distanceTo(e) < 13)
              .sort((a, b) => a.g.position.distanceTo(n.g.position) - b.g.position.distanceTo(n.g.position))[0];
      if (target) {
        const dist = n.g.position.distanceTo(target.g.position) - (target.size || 0);
        if (dist > t.range * 0.85) moveCompanion(n, target.g.position, dt, t.speed);
        if (dist < t.range && n.atk <= 0) {
          damage(
            target,
            (t.damage + level * 2 + gearBonus.spirit + gearBonus.attack * 0.35) * (summonBoost > 0 ? 1.6 : 1),
          );
          n.atk = n.kind === "brute" ? 1.7 : 1.2;
          const fx = glow(t.color, target.g.position.x, 1.2, target.g.position.z, 0.75);
          addFX(fx, 0.25, { grow: 1 });
        }
      } else {
        const follow = player.position.clone().add(new T.Vector3((i - 1) * 1.8, 0, 2));
        if (n.g.position.distanceTo(follow) > 1.3) moveCompanion(n, follow, dt, t.speed);
      }
      n.g.position.y = Math.sin(time * 3 + i) * 0.08;
      n.aura.position.set(n.g.position.x, 0.09, n.g.position.z);
    }
  }
  function updateSummonHUD() {
    const panel = $("summonHUD");
    panel.hidden = classId !== "summoner" || !started;
    if (panel.hidden) return;
    panel.replaceChildren();
    const title = document.createElement("b");
    title.textContent =
      "PACTO DAS TREVAS · " +
      summons.length +
      " / 3" +
      (summonBoost > 0 ? " · Ritual " + Math.ceil(summonBoost) + "s" : "");
    panel.append(title);
    if (!summons.length) {
      const small = document.createElement("span");
      small.textContent = "2: invocar · 3: curar e fortalecer";
      panel.append(small);
    }
    for (const n of summons) {
      const row = document.createElement("div");
      row.className = "allyRow";
      const name = document.createElement("span");
      name.textContent = SUMMON_TYPES[n.kind].name;
      const bar = document.createElement("progress");
      bar.max = n.max;
      bar.value = n.hp;
      bar.setAttribute("aria-label", "Vida de " + SUMMON_TYPES[n.kind].name);
      const timer = document.createElement("span");
      timer.textContent = Math.ceil(n.life) + "s";
      row.append(name, bar, timer);
      panel.append(row);
    }
  }
  function updateAdventure(dt) {
    sky.position.set(player.position.x, 0, player.position.z);
    updateSummons(dt);
    lootTimer -= dt;
    if (lootTimer <= 0) $("lootNotice").classList.remove("show");
    adventureTimer += dt;
    if (adventureTimer < 0.25) return;
    const step = adventureTimer;
    adventureTimer = 0;
    const r = regionAt(player.position.x, player.position.z);
    if (r && !discovered.includes(r.id)) {
      discovered.push(r.id);
      saveRequested = true;
      toast("Nova área · " + r.name + " · Nível " + r.tier);
    }
    for (const e of enemies) {
      const distance = distanceTo(e);
      e.g.visible = e.aura.visible = distance < 90 && !e.dormant;
      if (e.procedural && !e.alive) {
        e.respawn = Math.max(0, (e.respawn ?? 180) - step);
        if (e.respawn <= 0 && Math.hypot(player.position.x - e.x, player.position.z - e.z) > 15) {
          e.alive = true;
          e.hp = e.max;
          e.g.position.set(e.x, 0, e.z);
          e.atk = 2;
          e.windup = 0;
          scene.add(e.g, e.aura);
          saveRequested = true;
        }
      }
      if (e.alive && e.g.position.distanceTo(new T.Vector3(e.x, 0, e.z)) > 32 && distance > 18) {
        e.g.position.set(e.x, 0, e.z);
        e.hp = e.max;
        e.windup = 0;
      }
    }
    for (const g of worldGroups) {
      if (g.userData.region !== undefined)
        g.visible = Math.hypot(g.position.x - player.position.x, g.position.z - player.position.z) < 145;
    }
    updateSummonHUD();
  }
  function openAtlas() {
    if (!started || menuMode !== "playing" || dialogOpen || inventoryOpen) return;
    running = false;
    keysClear();
    destination = null;
    atlasOpen = true;
    $("atlas").hidden = false;
    drawAtlas();
    $("closeAtlas").focus();
    saveCharacter();
  }
  function closeAtlas() {
    atlasOpen = false;
    $("atlas").hidden = true;
    if (started && menuMode === "playing" && !document.getElementById("epilogue")) running = true;
    keysClear();
    clock.getDelta();
  }
  function drawAtlas() {
    const ctx = $("worldMap").getContext("2d"),
      sx = (x) => 270 + x * 2.05,
      sy = (z) => 528 + z * 1.16;
    ctx.fillStyle = "#112c33";
    ctx.fillRect(0, 0, 540, 660);
    ctx.strokeStyle = "#7d998f";
    ctx.lineWidth = 5;
    for (const b of worldData.bridges) {
      ctx.beginPath();
      ctx.moveTo(sx(b.x1), sy(b.z1));
      ctx.lineTo(sx(b.x2), sy(b.z2));
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.moveTo(sx(-68), sy(0));
    ctx.lineTo(sx(68), sy(0));
    ctx.moveTo(sx(0), sy(30));
    ctx.lineTo(sx(0), sy(50));
    ctx.stroke();
    // Crystal Bridge to the Altar of the Eclipse.
    ctx.strokeStyle = "#9d8fd0";
    ctx.beginPath();
    ctx.moveTo(sx(0), sy(-328));
    ctx.lineTo(sx(0), sy(-368));
    ctx.stroke();
    const all = [
      { x: -68, z: 0, r: 28, name: "Ruínas", tier: 3, old: true },
      { x: 0, z: 0, r: 35, name: "Santuário", tier: 1, old: true },
      { x: 68, z: 0, r: 28, name: "Bambu", tier: 2, old: true },
      { x: 0, z: 76, r: 31, name: "Cidade de Jade", tier: 1, old: true },
      { x: 0, z: -392, r: 24, name: "Altar do Eclipse", tier: 15, old: true, altar: true },
      ...worldData.regions,
    ];
    ctx.textAlign = "center";
    for (const r of all) {
      const known = r.old || discovered.includes(r.id);
      ctx.fillStyle = r.altar ? "#4b4262" : r.old ? "#628977" : known ? S.BIOMES[r.biome].ground : "#344550";
      ctx.beginPath();
      ctx.ellipse(sx(r.x), sy(r.z), r.r * 1.7, r.r * 1.16, 0, 0, 7);
      ctx.fill();
      ctx.strokeStyle = known ? "#b5c9a6" : "#65767f";
      ctx.lineWidth = 1;
      ctx.stroke();
      ctx.fillStyle = !r.old && known && r.biome === 2 ? "#213b49" : "#f1ead1";
      ctx.font = "12px Georgia";
      ctx.fillText(r.old ? r.name : S.BIOMES[r.biome].name.split(" ").slice(-1)[0], sx(r.x), sy(r.z) - 3);
      ctx.font = "10px Arial";
      ctx.fillStyle = "#ccdacb";
      ctx.fillText("Nv. " + r.tier, sx(r.x), sy(r.z) + 14);
    }
    ctx.fillStyle = "#ffe397";
    ctx.strokeStyle = "#112c33";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(sx(player.position.x), sy(player.position.z), 6, 0, 7);
    ctx.fill();
    ctx.stroke();
    ctx.font = "12px Arial";
    ctx.fillText("NORTE · PERIGO CRESCENTE", 270, 16);
    $("regionList").replaceChildren();
    const intro = document.createElement("p");
    intro.textContent =
      discovered.length + " / 12 novas áreas descobertas · " + worldData.foes.length + " criaturas na fronteira";
    intro.style.font = "12px Arial";
    $("regionList").append(intro);
    for (const r of worldData.regions) {
      const row = document.createElement("div");
      row.className =
        "regionRow" + (discovered.includes(r.id) ? " discovered" : "") + (r.tier > level + 2 ? " danger" : "");
      const title = document.createElement("strong");
      title.textContent = r.name;
      const subtitle = document.createElement("small");
      subtitle.textContent =
        "Nível " + r.tier + "–" + (r.tier + 1) + " · " + (discovered.includes(r.id) ? "Descoberta" : "A explorar");
      row.append(title, subtitle);
      $("regionList").append(row);
    }
  }
  $("atlasBtn").onclick = () => {
    if (running) openAtlas();
  };
  $("closeAtlas").onclick = closeAtlas;
  // The local minimap follows the player; M opens the full world.
  minimap = function () {
    map.fillStyle = "#15343a";
    map.fillRect(0, 0, 170, 170);
    const scale = 1.18,
      px = player.position.x,
      pz = player.position.z,
      x = (n) => 85 + (n - px) * scale,
      z = (n) => 85 + (n - pz) * scale;
    map.strokeStyle = "#adb18b";
    map.lineWidth = 5;
    for (const b of worldData.bridges) {
      map.beginPath();
      map.moveTo(x(b.x1), z(b.z1));
      map.lineTo(x(b.x2), z(b.z2));
      map.stroke();
    }
    map.beginPath();
    map.moveTo(x(-68), z(0));
    map.lineTo(x(68), z(0));
    map.stroke();
    for (const r of [
      { x: 0, z: 0, r: 35, color: "#789571" },
      { x: 68, z: 0, r: 28, color: "#5f886b" },
      { x: -68, z: 0, r: 28, color: "#7e829d" },
      ...worldData.regions.map((r) => ({ ...r, color: S.BIOMES[r.biome].ground })),
    ]) {
      map.fillStyle = r.color;
      map.beginPath();
      map.arc(x(r.x), z(r.z), r.r * scale, 0, 7);
      map.fill();
    }
    for (const e of enemies.filter((e) => e.alive && !e.dormant && distanceTo(e) < 65)) {
      map.fillStyle = e === selected ? "#fff" : e.boss ? "#ffb070" : "#e6a1d1";
      map.beginPath();
      map.arc(x(e.g.position.x), z(e.g.position.z), e.boss ? 3 : 2, 0, 7);
      map.fill();
    }
    for (const n of npcs) {
      map.fillStyle = "#ffdf9c";
      map.fillRect(x(n.g.position.x) - 2, z(n.g.position.z) - 2, 4, 4);
    }
    for (const n of summons) {
      map.fillStyle = "#c4a9ff";
      map.fillRect(x(n.g.position.x) - 2, z(n.g.position.z) - 2, 4, 4);
    }
    for (const c of crystalNodes.filter((c) => c.g.visible)) {
      map.fillStyle = "#a6efff";
      map.fillRect(x(c.g.position.x) - 1.5, z(c.g.position.z) - 1.5, 3, 3);
    }
    map.fillStyle = "#fff3b6";
    map.beginPath();
    map.arc(85, 85, 4, 0, 7);
    map.fill();
    map.fillStyle = "#eceddd";
    map.font = "10px Arial";
    map.textAlign = "center";
    map.fillText("M · MAPA DO MUNDO", 85, 148);
  };

  // v0.6: expedition campaign, services, field activities and responsive combat.
  let journey = JadeCampaign.clean(null),
    activities = [],
    trial = null,
    dodgeCD = 0,
    dodgeTime = 0,
    potionCD = 0,
    combatTime = 0,
    journeyHUDTime = 0;
  Object.assign(QUESTS, JadeCampaign.quests);
  const npcLines = {
    aya: "Um mapa só ganha vida com as histórias de quem o atravessa. Ren está além da ponte norte. Registre o primeiro acampamento e volte para receber uma arma de viagem.",
    ren: "Eu conhecia estas trilhas de olhos fechados. Agora as criaturas seguem a névoa. Abra caminho e Noor poderá recuperar nossos faróis.",
    noor: "As três luzes se respondiam de ilha em ilha. Acenda os faróis da segunda faixa, junto ao centro de cada região, e voltaremos a enxergar a travessia.",
    hana: "Força sem movimento vira pedra. Nesta arena, observe os avisos no chão, use Q para esquivar e R para beber um elixir. Eu organizo as três ondas quando você estiver pronto.",
    sora: "A névoa veio dos colossos da última faixa. Purifique um deles. Não precisa enfrentar os três: uma única vitória pode mudar o destino do reino.",
    tao: "Provisões frescas, preços honestos. Levo as peças que não servem mais e encontro um novo viajante para elas.",
    bo: "Não jogue fora as essências das trevas. Com elas e algumas moedas, reforço a arma que você está usando. Cada grau aumenta seu ataque.",
  };
  for (const n of [
    ["aya", "Aya", "Cartógrafa", -3, 13, "#abbb91"],
    ["tao", "Tao", "Mercador", -6, 8, "#cfaa72"],
    ["bo", "Bo", "Mestre da forja", 8, 12, "#b17b63"],
    ["ren", "Ren", "Batedor", 0, -72, "#6a9974"],
    ["noor", "Noor", "Guardiã dos faróis", 0, -148, "#8bb5c2"],
    ["hana", "Hana", "Mestra dos ecos", 0, -224, "#b58eba"],
    ["sora", "Sora", "Vigia do eclipse", 0, -300, "#8776ac"],
  ])
    addNPC(...n);
  const loadAdventureV5 = loadAdventure;
  loadAdventure = function (st) {
    loadAdventureV5(st);
    journey = JadeCampaign.clean(st.journey, st.enemies || []);
    dodgeCD = dodgeTime = potionCD = combatTime = 0;
    trial = null;
    buildActivities();
    updateQuest();
    updateObjective();
  };
  function buildActivities() {
    for (const a of activities) destroyGroup(a.g);
    activities = [];
    for (const r of worldData.regions) {
      const g = new T.Group();
      scene.add(g);
      g.position.set(r.x - 3, 0, r.z - 10);
      box(1.1, 0.65, 0.72, "#775842", 0, 0.36, 0, g);
      const lid = box(1.15, 0.22, 0.8, "#b69358", 0, 0.82, 0, g);
      for (const x of [-0.4, 0.4]) box(0.09, 0.7, 0.78, "#deba71", x, 0.47, 0, g);
      box(0.18, 0.2, 0.07, "#f8e2a0", 0, 0.6, 0.42, g);
      const tag = label("Baú de viagem · E", "#ffe3a7");
      tag.position.y = 1.7;
      g.add(tag);
      g.visible = !journey.chests.includes(r.id);
      activities.push({ kind: "chest", id: r.id, g });
    }
    for (let i = 0; i < 3; i++) {
      const r = worldData.regions[3 + i],
        g = new T.Group();
      scene.add(g);
      g.position.set(r.x + 3, 0, r.z - 10);
      cyl(0.7, 0.85, 0.4, "#a3b5b0", 0, 0.2, 0, g);
      cyl(0.18, 0.25, 2.4, "#748b90", 0, 1.4, 0, g);
      const orb = ball(
        0.48,
        new T.MeshStandardMaterial({
          color: "#b5e9f6",
          emissive: "#83ddeb",
          emissiveIntensity: journey.beacons.includes(i) ? 1.3 : 0.05,
        }),
        0,
        2.8,
        0,
        g,
      );
      const tag = label("Farol das nuvens · E", "#c4f1ff");
      tag.position.y = 3.5;
      g.add(tag);
      activities.push({ kind: "beacon", id: i, g, orb });
    }
    const arena = ring(10, "#c7a4ec", 0, -228, 0.11);
    const g = new T.Group();
    scene.add(g);
    g.add(arena);
    activities.push({ kind: "arena", id: 0, g });
  }
  function recordVictory(e) {
    if (e.procedural) {
      journey.frontierKills++;
      if (e.boss) journey.eliteKills++;
    }
    saveRequested = true;
  }
  const progressV5 = questProgress;
  questProgress = function (id) {
    return id === "trail"
      ? discovered.includes(1)
        ? 1
        : 0
      : id === "hunt"
        ? journey.frontierKills
        : id === "lights"
          ? journey.beacons.length
          : id === "trial"
            ? journey.trialWon
              ? 1
              : 0
            : id === "crown"
              ? journey.eliteKills
              : progressV5(id);
  };
  const availableV5 = questAvailable;
  questAvailable = function (id) {
    const q = QUESTS[id];
    return availableV5(id) && (!q.requires || questStates[q.requires] === "done");
  };
  function canClaimCampaign(id) {
    const q = JadeCampaign.quests[id];
    if (!q) return true;
    const [key, tier, rarity] = q.item,
      it = S.item(key === "weapon" ? S.WEAPONS[classId] : key, tier, rarity),
      row = bag.items.find((n) => n.id === it.id);
    return row ? row.qty < 999 : bag.items.length < 60;
  }
  function rewardCampaign(id) {
    const q = JadeCampaign.quests[id];
    if (!q) return;
    bag.coins += q.coins;
    const [key, tier, rarity] = q.item;
    putItem(S.item(key === "weapon" ? S.WEAPONS[classId] : key, tier, rarity));
    journey.tracked = null;
    saveRequested = true;
  }
  function describeReward(q) {
    if (!q.item) return "";
    const [key, tier, rarity] = q.item;
    return " · " + q.coins + " moedas · " + S.item(key === "weapon" ? S.WEAPONS[classId] : key, tier, rarity).name;
  }
  const talkV5 = talk;
  talk = function (n) {
    talkV5(n);
    if (npcLines[n.id]) $("dialogText").textContent = npcLines[n.id];
    if (n.id === "tao") merchant(n);
    if (n.id === "bo") forge(n);
    if (n.id === "hana") {
      if (!questAvailable("trial")) {
        const p = document.createElement("p");
        p.textContent = "Noor precisa recuperar os faróis antes da prova. Termine a missão Três luzes na fronteira.";
        $("dialogActions").append(p);
      } else if (!trial)
        dialogButton(journey.trialWon ? "Repetir a prova dos ecos" : "Iniciar prova · três ondas", () => {
          closeDialog();
          startTrial();
        });
      else dialogButton("Continuar a prova", closeDialog);
    }
    if (["ren", "noor", "hana", "sora"].includes(n.id))
      dialogButton("Descansar no acampamento", () => {
        if (!canTravel()) {
          serviceNotice("Afaste os inimigos e conclua a prova antes de descansar.");
          return;
        }
        hp = mp = 100;
        for (const ally of summons) ally.hp = ally.max;
        saveCharacter();
        serviceNotice("Forças restauradas. A estrada espera por você.");
      });
  };
  function serviceNotice(text) {
    $("dialogText").textContent = text;
  }
  function merchant() {
    dialogButton("Abrir mercado e trocas", () => commerce.open(0));
  }
  function forge(n) {
    const plan = JadeCampaign.upgradePlan(S, bag, level);
    const p = document.createElement("p");
    p.textContent =
      plan.error ||
      plan.old.name +
        " → " +
        plan.next.name +
        " · Ataque +" +
        (plan.next.attack - plan.old.attack) +
        " · Custo: " +
        plan.coins +
        " moedas e " +
        plan.shards +
        " essências.";
    $("dialogActions").append(p);
    if (plan.error) return;
    dialogButton("Reforçar arma equipada", () => {
      const fresh = JadeCampaign.upgradePlan(S, bag, level);
      if (fresh.error || !fresh.ready) {
        serviceNotice(
          fresh.error || "Recursos insuficientes. Abra baús e enfrente criaturas para reunir moedas e essências.",
        );
        return;
      }
      bag.coins -= fresh.coins;
      for (let i = 0; i < fresh.shards; i++) removeItemUnit("shard:0:common");
      removeItemUnit(fresh.old.id);
      putItem(fresh.next);
      bag.equipped.weapon = fresh.next.id;
      refreshGear();
      saveCharacter();
      talk(n);
      serviceNotice("Sua arma foi reforçada. O bônus já está ativo em combate.");
    });
  }
  function nearestActivity() {
    return activities
      .filter((a) => a.kind !== "arena" && a.g.visible && player.position.distanceTo(a.g.position) < 3.2)
      .sort((a, b) => player.position.distanceTo(a.g.position) - player.position.distanceTo(b.g.position))[0];
  }
  const interactV5 = interact;
  interact = function () {
    const a = nearestActivity();
    if (!a) {
      interactV5();
      return;
    }
    if (a.kind === "chest") {
      if (journey.chests.includes(a.id)) return;
      journey.chests.push(a.id);
      a.g.visible = false;
      const r = worldData.regions[a.id];
      bag.coins += 35 + r.tier * 8;
      putItem(S.item("shard"), 2);
      putItem(S.item(a.id % 2 ? "mana" : "health"), 2);
      if (a.id % 3 === 1)
        putItem(S.item(a.id % 2 ? "robe" : S.WEAPONS[classId], Math.max(1, Math.floor(r.tier * 0.7)), "rare"));
      burst(a.g.position.x, a.g.position.z, "#ffe0a1", 24);
      sfx("chest");
      toast("Baú encontrado · moedas, essências e suprimentos!");
    } else {
      if (questStates.lights !== "active") {
        toast(
          journey.beacons.includes(a.id)
            ? "Este farol já ilumina a travessia."
            : "Converse com Noor para recuperar os faróis.",
        );
        return;
      }
      if (journey.beacons.includes(a.id)) {
        toast("Este farol já está aceso.");
        return;
      }
      journey.beacons.push(a.id);
      a.orb.material.emissiveIntensity = 1.3;
      burst(a.g.position.x, a.g.position.z, "#b7edff", 26);
      toast("Farol aceso · " + journey.beacons.length + " / 3");
    }
    saveRequested = true;
    updateObjective();
  };
  function dodge() {
    if (!running || dodgeCD > 0) return;
    let sx = (keys.d || keys.arrowright ? 1 : 0) - (keys.a || keys.arrowleft ? 1 : 0),
      sz = (keys.s || keys.arrowdown ? 1 : 0) - (keys.w || keys.arrowup ? 1 : 0),
      dx = sx * Math.cos(camYaw) + sz * Math.sin(camYaw),
      dz = -sx * Math.sin(camYaw) + sz * Math.cos(camYaw);
    if (!sx && !sz) {
      dx = Math.sin(player.rotation.y);
      dz = Math.cos(player.rotation.y);
    }
    const length = Math.hypot(dx, dz) || 1;
    dx /= length;
    dz /= length;
    const from = player.position.clone();
    for (let i = 0; i < 32; i++) move(dx * 0.17, dz * 0.17);
    dodgeCD = 3;
    dodgeTime = 0.38;
    destination = null;
    marker.visible = false;
    for (let j = 0; j < 5; j++) {
      const m = glow(
        config().color,
        T.MathUtils.lerp(from.x, player.position.x, j / 4),
        0.8,
        T.MathUtils.lerp(from.z, player.position.z, j / 4),
        0.7,
      );
      addFX(m, 0.4);
    }
    sfx("dodge");
  }
  function quickElixir() {
    if (!running || potionCD > 0) return;
    const row = bag.items.find((i) => i.id === "health:0:common");
    if (!row) {
      toast("Sem elixir de vida. Procure Tao ou abra baús.");
      return;
    }
    if (hp >= 100) {
      toast("Vida completa · elixir preservado.");
      return;
    }
    hp = Math.min(100, hp + 60);
    removeItemUnit(row.id);
    potionCD = 6;
    healFX();
    sfx("potion");
    saveRequested = true;
    toast("Elixir de vida · +60 PV");
  }
  function canTravel() {
    return !trial && combatTime <= 0 && !enemies.some((e) => e.alive && !e.dormant && distanceTo(e) < 10);
  }
  function travelTo(x, z) {
    if (!canTravel()) {
      const msg = "Viagem indisponível durante combate ou prova. Afaste-se dos inimigos.";
      if (dialogOpen) serviceNotice(msg);
      else toast(msg);
      return;
    }
    player.position.set(x, 0, z);
    pet.position.copy(player.position);
    for (const ally of summons) ally.g.position.copy(player.position);
    selected = null;
    destination = null;
    if (atlasOpen) closeAtlas();
    if (dialogOpen) closeDialog();
    saveRequested = true;
    toast("Travessia concluída.");
  }
  function startTrial() {
    if (trial || !questAvailable("trial")) return;
    resetTrial();
    trial = { wave: 0, next: 1 };
    for (const e of enemies)
      if (e.procedural && e.region === 7) {
        e.dormant = true;
        e.windup = 0;
        e.g.visible = e.aura.visible = false;
      }
    player.position.set(0, 0, -222);
    selected = null;
    destination = null;
    toast("Prova dos ecos · permaneça na arena. Q esquiva, R cura.");
  }
  function resetTrial() {
    trial = null;
    for (const e of enemies) if (e.procedural && e.region === 7) e.dormant = false;
    for (let i = enemies.length - 1; i >= 0; i--) {
      const e = enemies[i];
      if (!e.event) continue;
      e.alive = false;
      if (selected === e) selected = null;
      destroyGroup(e.g);
      destroyGroup(e.aura);
      enemies.splice(i, 1);
    }
    if ($("trialHUD")) $("trialHUD").hidden = true;
  }
  function nextTrialWave() {
    trial.wave++;
    const wave = trial.wave,
      types = wave === 1 ? ["wolf", "wolf"] : wave === 2 ? ["wisp", "spider"] : ["colossus"];
    for (let i = 0; i < types.length; i++) {
      const e = spawnExtra(600 + wave * 10 + i, types[i], i ? 7 : -7, -232);
      e.event = true;
      e.max = e.hp = wave === 3 ? 450 : 135 + wave * 35;
      e.power = 10 + wave * 3;
      e.reward = 50 + wave * 15;
      e.level = 6 + wave;
      e.kind = "PROVA · ONDA " + wave;
      e.lootCycle = journey.trialRuns || 0;
      e.boss = wave === 3;
      e.aggro = 28;
    }
    toast("Onda " + wave + " / 3 · " + (wave === 3 ? "O eco guardião despertou!" : "Prepare-se!"));
  }
  function updateTrial(dt) {
    if (!trial) return;
    if (Math.hypot(player.position.x, player.position.z + 228) > 30) {
      resetTrial();
      toast("Você deixou a arena. Fale com Hana para tentar novamente.");
      return;
    }
    const alive = enemies.some((e) => e.event && e.alive);
    if (!alive) {
      trial.next -= dt;
      if (trial.next <= 0) {
        if (trial.wave >= 3) {
          const first = !journey.trialWon;
          journey.trialWon = true;
          journey.trialRuns = (journey.trialRuns || 0) + 1;
          resetTrial();
          if (first) {
            bag.coins += 140;
            putItem(S.item("shard"), 5);
          }
          saveRequested = true;
          toast(first ? "Prova vencida! Volte a Hana para entregar a missão." : "Prova vencida novamente!");
          updateObjective();
          return;
        }
        nextTrialWave();
        trial.next = 2;
      }
    }
    $("trialHUD").hidden = false;
    $("trialHUD").textContent =
      "PROVA DOS ECOS · Onda " +
      trial.wave +
      " / 3 · " +
      enemies.filter((e) => e.event && e.alive).length +
      " inimigos";
  }
  function currentExpedition() {
    if (journey.tracked && questStates[journey.tracked] === "active") return journey.tracked;
    return Object.keys(JadeCampaign.quests).find((id) => questStates[id] === "active") || null;
  }
  function objectiveTarget(id) {
    const q = QUESTS[id];
    if (questProgress(id) >= q.goal) return npcs.find((n) => n.id === q.npc)?.g.position;
    if (id === "trail") return new T.Vector3(0, 0, -72);
    if (id === "hunt") {
      const e = enemies.filter((e) => e.procedural && e.alive).sort((a, b) => distanceTo(a) - distanceTo(b))[0];
      return e?.g.position;
    }
    if (id === "lights")
      return activities
        .filter((a) => a.kind === "beacon" && !journey.beacons.includes(a.id))
        .sort((a, b) => a.g.position.distanceTo(player.position) - b.g.position.distanceTo(player.position))[0]?.g
        .position;
    if (id === "crown")
      return enemies.filter((e) => e.procedural && e.boss && e.alive).sort((a, b) => distanceTo(a) - distanceTo(b))[0]
        ?.g.position;
    return npcs.find((n) => n.id === q.npc)?.g.position;
  }
  const updateQuestV5 = updateQuest;
  updateQuest = function () {
    const id = currentExpedition();
    document.querySelector(".quest h2").textContent = id ? "Além das nuvens" : "O despertar do vale";
    if (!id) {
      updateQuestV5();
      return;
    }
    const q = QUESTS[id],
      progress = Math.min(q.goal, questProgress(id));
    $("questText").textContent = q.title;
    $("questProgress").textContent =
      progress + " / " + q.goal + " · " + (progress >= q.goal ? "Volte ao NPC para entregar" : "Missão em andamento");
    $("questBar").style.width = (progress / q.goal) * 100 + "%";
    $("questHint").textContent = "J: diário · M: acampamentos · E: conversar";
  };
  function updateObjective() {
    updateQuest();
    const id = currentExpedition();
    if (!id) {
      const next = Object.keys(JadeCampaign.quests).find((q) => questAvailable(q) && questStates[q] !== "done");
      const n = next ? npcs.find((n) => n.id === QUESTS[next].npc) : null;
      $("objectiveGuide").textContent = n
        ? "Converse com " +
          n.name +
          " · " +
          Math.round(n.g.position.distanceTo(player.position)) +
          " m · J para detalhes"
        : "Expedição concluída · explore baús, melhore equipamentos e repita a prova.";
      return;
    }
    const target = objectiveTarget(id);
    if (!target) return;
    const dx = target.x - player.position.x,
      dz = target.z - player.position.z,
      d = Math.round(Math.hypot(dx, dz)),
      direction = Math.abs(dz) > Math.abs(dx) ? (dz < 0 ? "Norte" : "Sul") : dx < 0 ? "Oeste" : "Leste";
    $("objectiveGuide").textContent =
      (d < 5 ? "Você chegou · pressione E" : direction + " · " + d + " m") +
      " · " +
      (questProgress(id) >= QUESTS[id].goal ? "Entregar missão" : "Objetivo acompanhado");
  }
  const journalV5 = openJournal;
  openJournal = function () {
    journalV5();
    for (const [id, q] of Object.entries(JadeCampaign.quests)) {
      if (questStates[id] === "active")
        dialogButton("Acompanhar: " + q.title, () => {
          journey.tracked = id;
          updateObjective();
          saveCharacter();
          closeDialog();
        });
    }
    const p = document.createElement("p");
    p.textContent =
      "Baús: " +
      journey.chests.length +
      " / 12 · Q: esquiva · R: elixir · Segure 1 / Espaço para atacar continuamente.";
    $("dialogActions").append(p);
  };
  const atlasV5 = drawAtlas;
  drawAtlas = function () {
    atlasV5();
    const wrap = $("regionList");
    const header = document.createElement("h3");
    header.textContent = "Viagem entre acampamentos";
    wrap.prepend(header);
    const create = (name, x, z) => {
      const b = document.createElement("button");
      b.className = "travelButton";
      b.textContent = "Viajar: " + name;
      b.onclick = () => travelTo(x, z);
      wrap.insertBefore(b, header.nextSibling);
    };
    create("Santuário", 0, 8);
    for (const id of [1, 4, 7, 10])
      if (discovered.includes(id)) {
        const r = worldData.regions[id];
        create(r.name, r.x, r.z + 4);
      }
  };
  function updateJourney(dt) {
    dodgeCD = Math.max(0, dodgeCD - dt);
    dodgeTime = Math.max(0, dodgeTime - dt);
    potionCD = Math.max(0, potionCD - dt);
    combatTime = Math.max(0, combatTime - dt);
    if (combatTime <= 0 && !trial && !enemies.some((e) => e.alive && !e.dormant && distanceTo(e) < 11))
      hp = Math.min(100, hp + dt * 3);
    updateTrial(dt);
    journeyHUDTime += dt;
    if (journeyHUDTime < 0.2) return;
    journeyHUDTime = 0;
    updateObjective();
    $("dodgeStatus").textContent = dodgeCD > 0 ? dodgeCD.toFixed(1) + "s" : "pronta";
    $("potionCount").textContent =
      potionCD > 0 ? Math.ceil(potionCD) + "s" : "×" + (bag.items.find((i) => i.id === "health:0:common")?.qty || 0);
  }
  const expansionV5 = updateExpansion;
  updateExpansion = function (dt) {
    expansionV5(dt);
    const a = nearestActivity();
    if (a) {
      $("interactHint").hidden = false;
      $("interactHint").textContent = a.kind === "chest" ? "E · Abrir baú de viagem" : "E · Acender farol";
    }
    for (const n of npcs.filter((n) => ["tao", "bo"].includes(n.id))) n.mark.visible = true;
  };
  $("dodgeBtn").onclick = dodge;
  $("potionBtn").onclick = quickElixir;

  // v0.7: shared markets and atomic trades between local character slots.
  const baseEconomyDialog = openDialog;
  openDialog = function (...args) {
    document.querySelector(".dialogCard").classList.remove("commerce");
    baseEconomyDialog(...args);
  };
  function economyData() {
    const data = JSON.parse(JSON.stringify(characterStore.data));
    if (activeSlot >= 0)
      data.slots[activeSlot] = {
        ...data.slots[activeSlot],
        name: profileName,
        classId,
        updatedAt: Date.now(),
        state: snapshot(),
      };
    return data;
  }
  const commerce = JadeCommerce({
    data: economyData,
    index: () => activeSlot,
    dialog: (...args) => openDialog(...args),
    commit(action) {
      const result = JadeEconomy.run(economyData(), activeSlot, action);
      if (!characterStore.commit(result.data))
        throw Error(
          "Não foi possível salvar. A negociação foi cancelada e os recursos foram preservados. Baixe um backup no menu.",
        );
      bag = JSON.parse(JSON.stringify(characterStore.data.slots[activeSlot].state.inventory));
      refreshGear();
      saveRequested = false;
      saveTimer = 0;
      hud();
      return result.message;
    },
  });
  const talkEconomyBase = talk;
  talk = function (n) {
    talkEconomyBase(n);
    const r = JadeEconomy.REGIONS.findIndex((r) => r.id === n.id);
    if (r > 0) dialogButton("Abrir mercado e trocas", () => commerce.open(r));
  };

  // v0.8: persistent daylight and pooled torch lighting.
  const environment = JadeEnvironment({ T, scene, sky, sun, ambient, player, glowTexture, legal });
  const loadDaylightBase = loadAdventure;
  loadAdventure = function (st) {
    loadDaylightBase(st);
    environment.load(st, worldData);
  };

  applyClass();
  setDistance(30);
  camera.position.set(15, 23, 30);
  showRoster();
  hud();
  frame();
  window.addEventListener("resize", () => {
    camera.aspect = innerWidth / innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(innerWidth, innerHeight);
  });
  // v1.0: objective beacon in the world, edge compass, campaign epilogue and HUD polish.
  const guideBeacon = new T.Group();
  scene.add(guideBeacon);
  guideBeacon.visible = false;
  {
    const beamMat = new T.MeshBasicMaterial({
      color: "#ffe3a3",
      transparent: true,
      opacity: 0.14,
      depthWrite: false,
      blending: T.AdditiveBlending,
      side: T.DoubleSide,
    });
    const beam = new T.Mesh(new T.CylinderGeometry(0.42, 0.7, 26, 18, 1, true), beamMat);
    beam.position.y = 13;
    guideBeacon.add(beam);
    const core = new T.Mesh(
      new T.CylinderGeometry(0.12, 0.18, 26, 10, 1, true),
      new T.MeshBasicMaterial({
        color: "#ffe9b8",
        transparent: true,
        opacity: 0.22,
        depthWrite: false,
        blending: T.AdditiveBlending,
      }),
    );
    core.position.y = 13;
    guideBeacon.add(core);
    const halo = ring(1.6, "#ffd98a", 0, 0, 0.06);
    scene.remove(halo);
    halo.position.set(0, 0.06, 0);
    guideBeacon.add(halo);
    guideBeacon.userData.halo = halo;
  }
  const compass = document.createElement("div");
  compass.id = "objectiveCompass";
  compass.hidden = true;
  compass.innerHTML = "<b>➤</b><span></span>";
  document.body.append(compass);
  function guideTarget() {
    if (trial) return null;
    const id = currentExpedition();
    if (id) {
      const t = objectiveTarget(id);
      return t ? { pos: t, label: QUESTS[id].title } : null;
    }
    const next = Object.keys(JadeCampaign.quests).find((q) => questAvailable(q) && questStates[q] !== "done");
    const n = next && npcs.find((n) => n.id === QUESTS[next].npc);
    return n ? { pos: n.g.position, label: "Falar com " + n.name } : null;
  }
  const guideV = new T.Vector3();
  let guideTick = 0;
  function updateGuide(dt) {
    guideTick -= dt;
    const g =
      guideTick <= 0
        ? ((guideTick = 0.25), (guideBeacon.userData.target = started && menuMode === "playing" ? guideTarget() : null))
        : guideBeacon.userData.target;
    const show = !!g && started && menuMode === "playing" && !dialogOpen && !inventoryOpen && !atlasOpen;
    const d = show ? Math.hypot(g.pos.x - player.position.x, g.pos.z - player.position.z) : 0;
    guideBeacon.visible = show && d > 3.5;
    if (guideBeacon.visible) {
      guideBeacon.position.set(g.pos.x, 0, g.pos.z);
      const s = 1 + Math.sin(time * 3) * 0.08;
      guideBeacon.userData.halo.scale.setScalar(s);
      guideBeacon.children[0].material.opacity = 0.08 + Math.min(0.12, d / 300);
    }
    if (!show || d <= 3.5) {
      compass.hidden = true;
      return;
    }
    guideV.set(g.pos.x, 1.5, g.pos.z).project(camera);
    const behind = guideV.z > 1,
      onScreen = !behind && Math.abs(guideV.x) < 0.92 && Math.abs(guideV.y) < 0.88;
    if (onScreen) {
      compass.hidden = true;
      return;
    }
    let x = guideV.x,
      y = guideV.y;
    if (behind) {
      x = -x;
      y = -y;
    }
    const a = Math.atan2(y, x),
      m = Math.max(Math.abs(Math.cos(a)) / 0.86, Math.abs(Math.sin(a)) / 0.74);
    const px = ((Math.cos(a) / m + 1) * innerWidth) / 2,
      py = ((1 - Math.sin(a) / m) * innerHeight) / 2;
    compass.hidden = false;
    // Keep the compass clear of the side column and the action bar.
    const asideLeft = document.querySelector("aside")?.getBoundingClientRect().left || innerWidth,
      footTop = document.querySelector("footer")?.getBoundingClientRect().top || innerHeight,
      half = (compass.offsetWidth || 160) / 2;
    compass.style.left = Math.max(120, Math.min(asideLeft - half - 12, px)) + "px";
    compass.style.top = Math.max(150, Math.min(footTop - 46, py)) + "px";
    compass.firstChild.style.transform = "rotate(" + -a + "rad)";
    compass.lastChild.textContent = g.label + " · " + Math.round(d) + " m";
  }
  (function guideLoop() {
    requestAnimationFrame(guideLoop);
    updateGuide(1 / 60);
  })();
  function showEpilogue() {
    const el = document.createElement("div");
    el.id = "epilogue";

    el.innerHTML =
      '<div class="epiCard"><small>REINO DAS NUVENS · EPÍLOGO</small><h2>A névoa se dissipa</h2>' +
      "<p>Com o Esquecimento adormecido, a névoa abandona as pontes. As lanternas da capital se acendem sozinhas, os faróis respondem de ilha em ilha e, pela primeira vez em mil anos, o vale amanhece sem medo de esquecer.</p>" +
      '<div class="epiStats"><div><b></b><span>Nível</span></div><div><b></b><span>Regiões descobertas</span></div><div><b></b><span>Baús abertos</span></div><div><b></b><span>Moedas de jade</span></div></div>' +
      '<p class="epiNote">Mestre Yun, no santuário, tem uma última história para você. Campanha Além das nuvens concluída. O mundo continua aberto: explore os baús restantes, reforce sua arma com Bo, enfrente os colossos e desafie de novo o Altar do Eclipse.</p>' +
      "<button>Continuar a jornada →</button></div>";
    const st = el.querySelectorAll(".epiStats b");
    st[0].textContent = level;
    st[1].textContent = discovered.length + " / " + worldData.regions.length;
    st[2].textContent = (journey.chests || []).length + " / 12";
    st[3].textContent = bag.coins;
    document.body.append(el);
    running = false;
    keysClear();
    el.querySelector("button").onclick = () => {
      el.remove();
      if (started && menuMode === "playing" && !dialogOpen) running = true;
      clock.getDelta();
    };
    el.querySelector("button").focus();
    sfx("fanfare");
  }
  const rewardCampaignV6 = rewardCampaign;
  rewardCampaign = function (id) {
    rewardCampaignV6(id);
    if (id === "dawn") {
      closeDialog();
      setTimeout(showEpilogue, 250);
    } else if (id === "crown") toast("A terra treme sob as nuvens. Volte ao Mestre Yun, no santuário.");
  };
  // v1.1: Cidade de Jade — the walled capital south of the sanctuary.
  const CITY = { x: 0, z: 76, r: 31, wall: 27 };
  const cityRand = S.random(77031);
  const cityPick = (list) => list[Math.floor(cityRand() * list.length)];
  const cityTorches = [];
  // Painted flagstones for the streets.
  const paveCanvas = document.createElement("canvas");
  paveCanvas.width = paveCanvas.height = 1024;
  {
    const c = paveCanvas.getContext("2d");
    c.fillStyle = "#8d846e";
    c.fillRect(0, 0, 1024, 1024);
    for (let y = 0; y < 1024; y += 64) {
      const shift = (y / 64) % 2 ? 48 : 0;
      for (let x = -96; x < 1024; x += 96) {
        const v = 0.82 + cityRand() * 0.26;
        c.fillStyle = "rgb(" + [204 * v, 192 * v, 165 * v].map(Math.round).join(",") + ")";
        c.fillRect(x + shift + 3, y + 3, 90, 58);
      }
    }
    c.globalAlpha = 0.12;
    for (let i = 0; i < 2500; i++) {
      c.fillStyle = i % 2 ? "#6e7a5c" : "#fff6e0";
      c.fillRect(cityRand() * 1024, cityRand() * 1024, 2 + cityRand() * 3, 2);
    }
    c.globalAlpha = 1;
  }
  const paveTexture = new T.CanvasTexture(paveCanvas);
  paveTexture.colorSpace = T.SRGBColorSpace;
  paveTexture.wrapS = paveTexture.wrapT = T.RepeatWrapping;
  paveTexture.repeat.set(4, 4);
  paveTexture.anisotropy = renderer.capabilities.getMaxAnisotropy();
  const cityRoot = new T.Group();
  cityRoot.position.set(CITY.x, 0, CITY.z);
  scene.add(cityRoot);
  // Island body, grass rim and paved interior.
  {
    const land = cyl(CITY.r, CITY.r - 3, 3, "#7d9a6c", 0, -1.65, 0, cityRoot, 64);
    land.material = new T.MeshStandardMaterial({ map: terrainTexture, color: "#c9dbb0", roughness: 1 });
    cyl(CITY.r - 3, 15, 15, "#6f8780", 0, -10, 0, cityRoot, 18);
    const pave = mesh(
      new T.CircleGeometry(CITY.wall - 0.3, 64),
      new T.MeshStandardMaterial({ map: paveTexture, roughness: 0.95 }),
      0,
      0.03,
      0,
      cityRoot,
    );
    pave.rotation.x = -Math.PI / 2;
  }
  const worldOf = (lx, lz) => [CITY.x + lx, CITY.z + lz];
  const cityObstacle = (lx, lz, r) => obstacle(CITY.x + lx, CITY.z + lz, r);
  // Upturned Chinese gable roof added to a Kit; ridge runs along local x.
  function gableRoof(k, w, d, y, color, ridge = "#d8b56a") {
    const slope = 0.52,
      half = d / 2 + 0.55,
      len = half / Math.cos(slope);
    for (const side of [-1, 1])
      k.box(w + 1.1, 0.16, len, color, 0, y + Math.sin(slope) * len * 0.5, side * Math.cos(slope) * len * 0.5, side * slope);
    k.box(w + 1.3, 0.22, 0.28, M.shade(color, 0.7), 0, y + Math.sin(slope) * len, 0);
    for (const sx of [-1, 1]) {
      k.cone(0.14, 0.7, ridge, sx * (w / 2 + 0.75), y + Math.sin(slope) * len + 0.25, 0, 5, 0, 0, sx * -0.6);
      for (const sz of [-1, 1])
        k.cone(0.09, 0.55, M.shade(color, 0.8), sx * (w / 2 + 0.6), y + 0.05, sz * (half + 0.05), 5, sz * 0.9, 0, sx * -0.9);
    }
    // Tile ribs.
    for (let i = -Math.floor(w / 0.8) / 2; i <= Math.floor(w / 0.8) / 2; i++)
      for (const side of [-1, 1])
        k.box(0.07, 0.05, len, M.shade(color, 1.18), i * 0.8, y + Math.sin(slope) * len * 0.5 + 0.1, side * Math.cos(slope) * len * 0.5, side * slope);
  }
  const WALLS = ["#efe6cf", "#e9dcc0", "#f3ecdc", "#e2d3b5"],
    ROOFS = ["#3f6e66", "#4d5f73", "#8c3f3a", "#55705a", "#3c4d5c"],
    WOOD = ["#7a4a36", "#5d3b2e", "#8f5a3c"];
  function cityHouse(lx, lz, rot, w, d, floors = 1) {
    const g = M.group(cityRoot, lx, 0, lz);
    g.rotation.y = rot;
    const k = new M.Kit(),
      wall = cityPick(WALLS),
      roofC = cityPick(ROOFS),
      wood = cityPick(WOOD),
      h = 2.4;
    k.box(w + 0.6, 0.35, d + 0.6, "#a7a796", 0, 0.17, 0);
    for (let f = 0; f < floors; f++) {
      const y0 = 0.35 + f * (h + 0.35),
        fw = w - f * 0.6,
        fd = d - f * 0.5;
      k.box(fw, h, fd, wall, 0, y0 + h / 2, 0);
      // Timber frame.
      for (const sx of [-1, 1]) for (const sz of [-1, 1]) k.box(0.2, h, 0.2, wood, (sx * fw) / 2, y0 + h / 2, (sz * fd) / 2);
      k.box(fw + 0.1, 0.16, 0.16, wood, 0, y0 + h - 0.08, fd / 2 + 0.02);
      k.box(fw + 0.1, 0.16, 0.16, wood, 0, y0 + 0.1, fd / 2 + 0.02);
      // Windows with lattice and a door on the ground floor.
      const wins = Math.max(1, Math.floor(fw / 1.6));
      for (let i = 0; i < wins; i++) {
        const x = -fw / 2 + (fw / wins) * (i + 0.5);
        if (f === 0 && i === Math.floor(wins / 2)) {
          k.box(0.95, 1.65, 0.06, "#4a3127", x, y0 + 0.83, fd / 2 + 0.03);
          k.box(1.15, 0.12, 0.1, wood, x, y0 + 1.7, fd / 2 + 0.05);
          continue;
        }
        k.box(0.8, 0.75, 0.05, "#3b4e52", x, y0 + 1.35, fd / 2 + 0.03);
        k.box(0.8, 0.75, 0.05, "#f5d89a", x, y0 + 1.35, fd / 2 + 0.035, 0, 0, 0, "glow");
        for (let j = -1; j <= 1; j++) k.box(0.04, 0.78, 0.07, wood, x + j * 0.26, y0 + 1.35, fd / 2 + 0.05);
        k.box(0.86, 0.06, 0.08, wood, x, y0 + 1.35, fd / 2 + 0.05);
      }
      gableRoof(k, fw, fd, y0 + h, roofC);
    }
    // A shop sign or hanging lantern by the door.
    k.sphere(0.2, "#e2473a", w / 2 - 0.4, 2.2, d / 2 + 0.45, 1, 1.25, 1, 1);
    k.sphere(0.12, "#ffcf7a", w / 2 - 0.4, 2.2, d / 2 + 0.45, 1, 1, 1, 1, "glow");
    const parts = k.build(g, M.toon(), 0);
    cameraOccluders.push(parts.mesh);
    const [wx, wz] = worldOf(lx, lz);
    const reach = Math.max(w, d) / 2 + 0.3;
    for (let t = -1; t <= 1; t++) {
      const ox = Math.cos(rot) * t * (w / 3),
        oz = -Math.sin(rot) * t * (w / 3);
      obstacle(wx + ox, wz + oz, Math.min(w, d) / 2 + 0.25);
    }
    void reach;
    return g;
  }
  // Wall ring with crenellations and towers; the north gate faces the sanctuary.
  {
    const k = new M.Kit(),
      seg = 72,
      gapHalf = 0.13;
    for (let i = 0; i < seg; i++) {
      const a = (i / seg) * Math.PI * 2,
        rel = Math.atan2(Math.sin(a + Math.PI / 2), Math.cos(a + Math.PI / 2));
      if (Math.abs(rel) < gapHalf) continue;
      const x = Math.cos(a) * CITY.wall,
        z = Math.sin(a) * CITY.wall,
        len = ((Math.PI * 2 * CITY.wall) / seg) * 1.04;
      k.box(len, 3, 1.1, i % 2 ? "#d9d0b8" : "#d3c9af", x, 1.5, z, 0, -a + Math.PI / 2, 0);
      k.box(len * 1.02, 0.25, 1.4, "#a99a79", x, 3.05, z, 0, -a + Math.PI / 2, 0);
      if (i % 2 === 0) k.box(len * 0.45, 0.55, 1.2, "#cfc4a8", x, 3.45, z, 0, -a + Math.PI / 2, 0);
      k.box(len, 0.5, 1.25, "#9a9b88", x, 0.25, z, 0, -a + Math.PI / 2, 0);
      obstacle(CITY.x + x, CITY.z + z, 1.35);
    }
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2 + Math.PI / 8,
        x = Math.cos(a) * CITY.wall,
        z = Math.sin(a) * CITY.wall;
      k.cyl(1.9, 2.1, 5, "#ddd3ba", x, 2.5, z, 10);
      k.cyl(2.2, 2.2, 0.3, "#a99a79", x, 5.1, z, 10);
      k.cone(2.8, 1.8, cityPick(ROOFS), x, 6.1, z, 10);
      k.sphere(0.2, "#d9b86a", x, 7.1, z);
      obstacle(CITY.x + x, CITY.z + z, 2.3);
    }
    const walls = k.build(cityRoot, M.toon(), 0);
    walls.mesh.receiveShadow = true;
    cameraOccluders.push(walls.mesh);
    // Gatehouse (its own mesh so the camera can avoid clipping through it).
    for (const sx of [-1, 1]) {
      k.box(2.2, 6, 2.4, "#ddd3ba", sx * 4.2, 3, -CITY.wall);
      k.box(2.6, 0.3, 2.8, "#a99a79", sx * 4.2, 6.1, -CITY.wall);
      k.cyl(0.32, 0.38, 5.2, "#a33f34", sx * 2.9, 2.6, -CITY.wall - 1.3, 8);
      obstacle(CITY.x + sx * 4.2, CITY.z - CITY.wall, 1.6);
    }
    k.box(7.4, 0.45, 1.1, "#8b3a31", 0, 5.4, -CITY.wall - 1.3);
    k.box(2.2, 0.9, 0.12, "#244a43", 0, 4.6, -CITY.wall - 1.4);
    k.box(1.9, 0.6, 0.06, "#e0c27a", 0, 4.6, -CITY.wall - 1.47, 0, 0, 0, "glow");
    gableRoof(k, 9, 3, 6.2, "#3f6e66");
    cameraOccluders.push(k.build(cityRoot, M.toon(), 0).mesh);
    const sign = label("Cidade de Jade", "#fff0be");
    sign.material.depthTest = true;
    sign.scale.set(5, 0.8, 1);
    sign.position.set(0, 8.4, -CITY.wall - 1.5);
    cityRoot.add(sign);
  }
  // Bridge from the sanctuary's south edge to the gate.
  {
    const k = new M.Kit();
    const z0 = 33.5,
      z1 = CITY.z - CITY.wall - 2;
    for (let z = z0; z < z1; z += 1.2) {
      k.box(5.2, 0.22, 1.1, (Math.round(z * 10) % 3) ? "#b7ab90" : "#a99f86", 0, 0.02, z);
    }
    for (const side of [-1, 1]) {
      k.box(0.16, 0.16, z1 - z0, "#b9a778", side * 2.6, 1.1, (z0 + z1) / 2);
      for (let z = z0; z <= z1; z += 3) k.cyl(0.12, 0.16, 1.25, "#7f7566", side * 2.6, 0.55, z, 6);
    }
    k.build(scene, M.toon(), 0);
    for (const z of [36, 44]) cityTorches.push([2.2, z]);
  }
  // Central plaza with a jade fountain.
  {
    const k = new M.Kit();
    k.cyl(7.5, 7.5, 0.08, "#cfc6ac", 0, 0.06, 0, 48);
    k.torus(7.3, 0.08, "#a1957a", 0, 0.1, 0, Math.PI / 2);
    k.torus(5.2, 0.06, "#b3aa90", 0, 0.1, 0, Math.PI / 2);
    k.cyl(3, 3.2, 0.7, "#d9d2bd", 0, 0.35, 0, 24);
    k.cyl(2.7, 2.7, 0.1, "#57a6a0", 0, 0.66, 0, 24);
    k.cyl(0.55, 0.75, 2.1, "#bfb59a", 0, 1.4, 0, 10);
    k.cyl(1.1, 1.1, 0.25, "#d9d2bd", 0, 2.5, 0, 16);
    k.add(new T.OctahedronGeometry(0.55), "#7fe3c4", 0, 3.3, 0, 0, 0, 0, 1, 1.4, 1, "glow");
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
      k.sphere(0.32, "#d8b86a", Math.cos(a) * 1.1, 2.75, Math.sin(a) * 1.1, 1, 0.8, 1);
    }
    cameraOccluders.push(k.build(cityRoot, M.toon(), 0).mesh);
    cityObstacle(0, 0, 3.4);
    const spray = [];
    for (let i = 0; i < 4; i++) {
      const s = new T.Mesh(
        new T.TorusGeometry(0.9 + i * 0.5, 0.03, 4, 32),
        new T.MeshBasicMaterial({ color: "#d8fff4", transparent: true, opacity: 0.5 }),
      );
      s.rotation.x = Math.PI / 2;
      s.position.y = 0.72;
      cityRoot.add(s);
      spray.push(s);
    }
    cityRoot.userData.spray = spray;
  }
  // The five-tier Pagoda of Dawn, landmark of the capital.
  {
    const g = M.group(cityRoot, 0, 0, 17);
    const k = new M.Kit();
    k.box(11, 0.5, 9, "#a7a796", 0, 0.25, 0);
    k.box(9.6, 0.4, 7.8, "#cfc8b0", 0, 0.7, 0);
    for (let i = 0; i < 5; i++) k.box(3.4, 0.16, 0.9, "#c8c2a8", 0, 0.08 + i * 0.16, -4.7 - i * 0.45 + 1.8);
    let y = 0.9;
    for (let i = 0; i < 5; i++) {
      const w = 7 - i * 1.15,
        h = i === 0 ? 3 : 2.1;
      k.box(w, h, w * 0.82, i % 2 ? "#efe6cf" : "#e8dcc0", 0, y + h / 2, 0);
      for (const sx of [-1, 1])
        for (const sz of [-1, 1]) k.cyl(0.16, 0.2, h, "#a33f34", (sx * w) / 2, y + h / 2, (sz * w * 0.82) / 2, 8);
      k.box(w * 0.5, h * 0.55, 0.06, "#f6d08b", 0, y + h * 0.5, (w * 0.82) / 2 + 0.03, 0, 0, 0, "glow");
      gableRoof(k, w, w * 0.82, y + h, i % 2 ? "#3f6e66" : "#2f5b56");
      y += h + 1.0;
    }
    k.cyl(0.08, 0.18, 2.6, "#d9b86a", 0, y + 0.6, 0, 8);
    for (let i = 0; i < 4; i++) k.torus(0.3 - i * 0.05, 0.04, "#e0c27a", 0, y + 0.2 + i * 0.4, 0, Math.PI / 2);
    k.sphere(0.3, "#ffe39a", 0, y + 2.1, 0, 1, 1, 1, 2, "glow");
    const parts = k.build(g, M.toon(), 0);
    cameraOccluders.push(parts.mesh);
    cityObstacle(0, 17, 5.6);
    for (const sx of [-1, 1]) cityObstacle(sx * 3.5, 17, 3.6);
    cityTorches.push(worldOf(-3, 11.2), worldOf(3, 11.2));
  }
  // Houses along the streets.
  const cityHouses = [];
  for (let gx = -21; gx <= 21; gx += 6.5)
    for (let gz = -21; gz <= 21; gz += 6.5) {
      const d = Math.hypot(gx, gz);
      if (d > 21.5 || Math.abs(gx) < 5 || d < 11) continue;
      if (Math.abs(gx) < 9 && gz > 9) continue; // pagoda court
      if (gx > 5 && gx < 17 && gz > -6 && gz < 8) continue; // market
      if (gx < -5 && gx > -17 && gz > -6 && gz < 8) continue; // garden
      const w = 3.6 + cityRand() * 1.4,
        dd = 3 + cityRand() * 0.8,
        rot = gx < 0 ? Math.PI / 2 : -Math.PI / 2,
        x = gx + (cityRand() - 0.5) * 0.6,
        z = gz + (cityRand() - 0.5) * 0.6;
      cityHouses.push(cityHouse(x, z, rot, w, dd, cityRand() < 0.35 ? 2 : 1));
    }
  // Market stalls with awnings and goods.
  {
    const AWN = ["#d2473b", "#e4b547", "#3d8a7c", "#7d5bb0", "#e07a3f", "#4f79b5"];
    let n = 0;
    for (const lz of [-3, 4])
      for (const lx of [8, 11.5, 15]) {
        const g = M.group(cityRoot, lx, 0, lz);
        g.rotation.y = lz < 0 ? 0 : Math.PI;
        const k = new M.Kit(),
          c = AWN[n++ % AWN.length];
        k.box(2.4, 0.85, 1.2, "#8c5c3d", 0, 0.45, 0);
        k.box(2.5, 0.08, 1.3, "#b27b52", 0, 0.9, 0);
        for (const sx of [-1, 1]) for (const sz of [-1, 1]) k.cyl(0.05, 0.05, 2.2, "#6b4630", sx * 1.15, 1.1, sz * 0.6, 5);
        for (let i = 0; i < 5; i++)
          k.box(0.52, 0.06, 1.8, i % 2 ? "#f4ead2" : c, -1.04 + i * 0.52, 2.15, -0.2, 0.35, 0, 0);
        for (let i = 0; i < 6; i++) {
          const goods = ["#e2563d", "#f1c14b", "#8fbf5a", "#d98fb7", "#f3e3b5", "#7fc6e3"];
          k.sphere(0.16, goods[(i + n) % goods.length], -0.9 + i * 0.36, 1.06, 0.15, 1, 0.8, 1, 1);
        }
        k.box(0.6, 0.35, 0.4, "#c69a5b", 0.6, 1.1, -0.3);
        k.build(g, M.toon(), 0.02);
        cityObstacle(lx, lz, 1.35);
      }
  }
  // Garden: pond, stones and blossom trees west of the plaza.
  {
    const k = new M.Kit();
    k.cyl(4.6, 4.6, 0.06, "#7fa06b", -11, 0.05, 1, 32);
    k.cyl(2.6, 2.6, 0.08, "#4f9b98", -11, 0.08, 1, 28);
    for (let i = 0; i < 14; i++) {
      const a = (i / 14) * Math.PI * 2;
      k.sphere(0.38 + cityRand() * 0.25, "#a2ada0", -11 + Math.cos(a) * 2.9, 0.15, 1 + Math.sin(a) * 2.9, 1, 0.6, 1, 1);
    }
    for (let i = 0; i < 6; i++) k.cyl(0.4, 0.4, 0.03, "#5f9a6d", -11 + Math.cos(i) * 1.4, 0.14, 1 + Math.sin(i * 1.7) * 1.2, 10);
    k.build(cityRoot, M.toon(), 0);
    cityObstacle(-11, 1, 2.7);
  }
  for (const [lx, lz, pink] of [
    [-14, -5, true],
    [-8, 6, true],
    [-15, 6, false],
    [7, -9, true],
    [-7, -9, true],
    [9, 11, false],
    [-9, 11, false],
  ]) {
    const [wx, wz] = worldOf(lx, lz);
    tree(wx, wz, 0.8, pink);
  }
  // Lantern strings across the avenue.
  {
    const k = new M.Kit();
    for (const lz of [-21, -16, -11]) {
      for (const sx of [-1, 1]) k.cyl(0.08, 0.1, 4.2, "#6b4630", sx * 2.9, 2.1, lz, 6);
      k.cyl(0.02, 0.02, 5.8, "#3a2d26", 0, 4.0, lz, 4, 0, 0, Math.PI / 2);
      for (let i = 0; i < 5; i++) {
        const x = -2.4 + i * 1.2,
          y = 3.8 - Math.sin((i / 4) * Math.PI) * 0.4;
        k.sphere(0.2, i % 2 ? "#e2473a" : "#f0a33a", x, y, lz, 1, 1.25, 1, 1);
        k.sphere(0.1, "#ffd98f", x, y, lz, 1, 1, 1, 1, "glow");
      }
      for (const sx of [-1, 1]) cityObstacle(sx * 2.9, lz, 0.25);
    }
    k.build(cityRoot, M.toon(), 0);
  }
  // A sky ship moored beyond the eastern wall.
  const skyShip = M.group(scene, CITY.x + CITY.r + 6, 3, CITY.z + 4);
  {
    const k = new M.Kit();
    k.lathe(
      [
        [0, -1.2],
        [1.3, -0.9],
        [1.9, -0.1],
        [2.0, 0.6],
        [0, 0.6],
      ],
      "#8b5a3c",
      0,
      0,
      0,
      12,
      1,
      1,
      3.2,
    );
    k.box(3.4, 0.15, 11.5, "#b78a5c", 0, 0.62, 0);
    k.box(2.4, 1.4, 2.6, "#e8dcc0", 0, 1.35, -3.2);
    gableRoof(k, 2.4, 2.6, 2.05, "#8c3f3a");
    k.cyl(0.14, 0.18, 8, "#6b4630", 0, 4.6, 1, 8);
    k.box(0.12, 0.12, 4.2, "#6b4630", 0, 7.6, 1);
    k.cone(0.4, 1.4, "#d8b86a", 0, 0.4, 6.6, 6, Math.PI / 2 + 0.25);
    for (const sx of [-1, 1]) {
      k.box(0.08, 0.5, 11, "#d0b07a", sx * 1.7, 1.0, 0);
      k.box(3, 0.08, 1.4, "#c9e6f0", sx * 3.1, 0.2, 0.5, 0, 0, sx * -0.35);
    }
    k.sphere(0.25, "#ffcf7a", 0, 2.2, -4.6, 1, 1.2, 1, 1, "glow");
    k.build(skyShip, M.toon(), 0.03);
    const sail = new T.Mesh(
      new T.PlaneGeometry(4, 5.4, 6, 6),
      new T.MeshToonMaterial({ color: "#f2e6c8", side: T.DoubleSide, gradientMap: null }),
    );
    sail.position.set(0, 4.9, 1.1);
    sail.rotation.y = Math.PI / 2;
    sail.castShadow = true;
    skyShip.add(sail);
    skyShip.rotation.y = 0.15;
    skyShip.userData.sail = sail;
  }
  // Festival lanterns for the city quest; lit state lives in journey.cityLanterns.
  const festivalLanterns = [
    [-2.6, -7.8],
    [-3.4, -23],
    [8.5, 8],
    [-17.5, 2],
    [15, -9.5],
  ].map(([lx, lz], id) => {
    const g = M.group(cityRoot, lx, 0, lz);
    const k = new M.Kit();
    k.cyl(0.1, 0.14, 2.6, "#5d3b2e", 0, 1.3, 0, 6);
    k.box(1.1, 0.1, 0.1, "#5d3b2e", 0.4, 2.55, 0);
    k.cyl(0.36, 0.36, 0.08, "#2f2b28", 0.8, 2.12, 0, 10);
    k.cyl(0.36, 0.36, 0.08, "#2f2b28", 0.8, 1.4, 0, 10);
    k.build(g, M.toon(), 0.02);
    const shellMat = new T.MeshToonMaterial({ color: "#8e3b35", emissive: "#000000" });
    const shell = new T.Mesh(new T.CylinderGeometry(0.42, 0.42, 0.7, 12), shellMat);
    shell.position.set(0.8, 1.76, 0);
    shell.scale.set(1, 1, 1);
    g.add(shell);
    const flame = new T.Mesh(
      new T.IcosahedronGeometry(0.16, 1),
      new T.MeshBasicMaterial({ color: "#ffd27a", transparent: true, opacity: 0 }),
    );
    flame.position.set(0.8, 1.76, 0);
    g.add(flame);
    const halo = ring(1.1, "#ffd27a", 0, 0, 0.08);
    scene.remove(halo);
    halo.position.set(0, 0.08, 0);
    g.add(halo);
    cityObstacle(lx, lz, 0.3);
    return { id, g, shellMat, flame, halo, x: CITY.x + lx, z: CITY.z + lz };
  });
  function refreshLanterns() {
    const lit = journey?.cityLanterns || [];
    for (const l of festivalLanterns) {
      const on = lit.includes(l.id);
      l.shellMat.color.set(on ? "#ff6a4a" : "#8e3b35");
      l.shellMat.emissive.set(on ? "#ff7a3a" : "#000000");
      l.shellMat.emissiveIntensity = on ? 0.9 : 0;
      l.flame.material.opacity = on ? 0.95 : 0;
      l.halo.visible = !on && questStates.lanterns === "active";
    }
  }
  // Relics hidden in the original three islands.
  const relicSpots = [
    [24, 3],
    [69, 20],
    [-58, 19],
  ].map(([x, z], id) => {
    const g = M.group(scene, x, 0, z);
    const k = new M.Kit();
    k.cyl(0.7, 0.85, 0.35, "#9c917a", 0, 0.17, 0, 8);
    k.build(g, M.toon(), 0.02);
    const relic = M.group(g, 0, 1.5, 0);
    const rk = new M.Kit();
    rk.cyl(0.45, 0.45, 0.1, "#c99b45", 0, 0, 0, 16, Math.PI / 2);
    rk.torus(0.45, 0.06, "#e8c26a", 0, 0, 0.03);
    rk.cyl(0.25, 0.25, 0.04, "#9fe8d8", 0, 0, 0.06, 12, Math.PI / 2, 0, 0, "glow");
    rk.build(relic, M.toon(), 0.02);
    const beam = new T.Mesh(
      new T.CylinderGeometry(0.25, 0.5, 9, 12, 1, true),
      new T.MeshBasicMaterial({ color: "#ffe08a", transparent: true, opacity: 0.16, depthWrite: false, blending: T.AdditiveBlending }),
    );
    beam.position.y = 4.5;
    g.add(beam);
    obstacle(x, z, 0.6);
    return { id, g, relic, beam, x, z };
  });
  function refreshRelics() {
    const found = journey?.relics || [];
    for (const r of relicSpots) r.g.visible = !found.includes(r.id) && questStates.relics === "active";
  }
  // City inhabitants.
  addNPC("lian", "Lian", "Governadora", 5, CITY.z - 10, "#b8434a", {
    hairStyle: "long",
    hair: "#1f1a1d",
    hat: "band",
    trim: "#f0cf7d",
    inner: "#f6e9d2",
  });
  addNPC("kai", "Kai", "Antiquário", 9.8, CITY.z + 0.6, "#5d6f8f", {
    hairStyle: "bald",
    hair: "#9b9b9b",
    beard: "#c9c9c9",
    hat: "scholar",
  });
  addNPC("wei", "Capitão Wei", "Guarda da capital", 5, CITY.z - CITY.wall + 4, "#5b6b7a", {
    hairStyle: "short",
    hair: "#2a2622",
    skin: "#d9ad86",
  });
  {
    const wei = npcs.find((n) => n.id === "wei").g;
    M.setClassLook(wei, "guardian", "#5b6b7a");
  }
  Object.assign(npcLines, {
    lian: "Boas-vindas à Cidade de Jade, a capital que flutua ao sul do santuário. Desde que a névoa chegou, as lanternas do festival se apagaram. Reacenda-as e o povo voltará a sorrir.",
    kai: "Coleciono histórias que cabem na palma da mão. As relíquias da antiga corte se espalharam pelas três ilhas do vale. Traga-as e eu as guardarei para sempre.",
    wei: "A muralha protege a cidade, mas as caravanas dependem das pontes do norte. Um viajante com a sua coragem faria a diferença na patrulha.",
  });
  // Gate guards and walking citizens.
  for (const sx of [-1, 1]) {
    const gd = human({ robe: "#5b6b7a", hairStyle: "short", hair: "#2a2622", skin: cityPick(M.SKIN) });
    M.setClassLook(gd, "guardian", "#5b6b7a");
    gd.position.set(sx * 3.8, 0, CITY.z - CITY.wall + 2.5);
    gd.rotation.y = Math.PI;
    obstacle(gd.position.x, gd.position.z, 0.5);
  }
  const CITY_PATHS = [
    [0, -24],
    [0, -14],
    [0, -9],
    [6, -6],
    [9, 0.5],
    [6, 7],
    [0, 9.5],
    [-6, 7],
    [-9, -4],
    [-6, -7],
    [-4.5, -18],
    [4.5, -18],
    [-16, -12],
    [16, -12],
    [17, 3],
    [-18, -2],
  ];
  const citizens = [];
  for (let i = 0; i < 16; i++) {
    const child = i % 5 === 4;
    const c = human({
      robe: cityPick(["#c45a4c", "#5f8f7a", "#d9a54f", "#7a6aa8", "#4f79b5", "#b9806a", "#8aa05a", "#d07a9a"]),
      hair: cityPick(["#2a2622", "#4a3328", "#1f1b2a", "#6b4a35", "#bdb9b0"]),
      hairStyle: cityPick(["bun", "short", "long", "twin", "short"]),
      hat: cityPick([null, null, "straw", "band", null]),
      skin: cityPick(M.SKIN),
      apron: cityRand() < 0.2 ? "#7b5a3e" : null,
      scale: child ? 0.68 : 0.94 + cityRand() * 0.1,
    });
    c.userData.sword.visible = false;
    const start = CITY_PATHS[i % CITY_PATHS.length];
    c.position.set(CITY.x + start[0], 0, CITY.z + start[1]);
    citizens.push({ g: c, target: Math.floor(cityRand() * CITY_PATHS.length), speed: child ? 2.2 : 1.3 + cityRand() * 0.4, wait: cityRand() * 3 });
  }
  function updateCity(dt) {
    const near = Math.hypot(player.position.x - CITY.x, player.position.z - CITY.z) < 75;
    cityRoot.visible = true;
    for (const c of citizens) c.g.visible = near;
    skyShip.position.y = 3 + Math.sin(time * 0.7) * 0.35;
    skyShip.rotation.z = Math.sin(time * 0.5) * 0.03;
    const sp = cityRoot.userData.spray;
    sp.forEach((r, i) => {
      const p = (time * 0.35 + i / sp.length) % 1;
      r.scale.setScalar(0.6 + p * 1.2);
      r.material.opacity = (1 - p) * 0.5;
    });
    for (const l of festivalLanterns) if (l.flame.material.opacity > 0) l.flame.scale.setScalar(1 + Math.sin(time * 9 + l.id) * 0.15);
    for (const r of relicSpots)
      if (r.g.visible) {
        r.relic.rotation.y = time * 1.4;
        r.relic.position.y = 1.5 + Math.sin(time * 2 + r.id) * 0.15;
      }
    if (!near || !running) return;
    for (const c of citizens) {
      if (c.wait > 0) {
        c.wait -= dt;
        c.g.userData.arms.forEach((a) => (a.rotation.x *= 0.9));
        continue;
      }
      const [tx, tz] = CITY_PATHS[c.target],
        dx = CITY.x + tx - c.g.position.x,
        dz = CITY.z + tz - c.g.position.z,
        d = Math.hypot(dx, dz);
      if (d < 0.4) {
        c.target = Math.floor(cityRand() * CITY_PATHS.length);
        c.wait = 1 + cityRand() * 4;
        continue;
      }
      // Step aside around the player instead of walking through them.
      const px = player.position.x - c.g.position.x,
        pz = player.position.z - c.g.position.z;
      if (Math.hypot(px, pz) < 1.1) {
        c.wait = 0.6;
        continue;
      }
      c.g.position.x += (dx / d) * c.speed * dt;
      c.g.position.z += (dz / d) * c.speed * dt;
      c.g.rotation.y = Math.atan2(dx, dz);
      c.g.userData.arms.forEach((a, i) => (a.rotation.x = Math.sin(time * 7 * (c.speed / 1.4) + i * Math.PI) * 0.35));
    }
  }
  let cityLast = performance.now();
  (function cityLoop(now = performance.now()) {
    requestAnimationFrame(cityLoop);
    const dt = Math.min(0.05, (now - cityLast) / 1000);
    cityLast = now;
    updateCity(running ? dt : 0);
  })();
  // Walkable space, names, maps, torches and travel for the capital.
  const inWorldV10 = inWorld;
  inWorld = function (x, z) {
    return (
      inWorldV10(x, z) ||
      Math.hypot(x - CITY.x, z - CITY.z) <= CITY.wall - 0.6 ||
      (Math.abs(x - CITY.x) < 2.35 && z > 33 && z < CITY.z - CITY.wall + 1)
    );
  };
  const regionNameV10 = regionName;
  regionName = function () {
    const d = Math.hypot(player.position.x - CITY.x, player.position.z - CITY.z);
    if (d < CITY.wall) return "Cidade de Jade";
    if (player.position.z > 34 && Math.abs(player.position.x) < 3) return "Ponte da Capital";
    return regionNameV10();
  };
  cityTorches.push(worldOf(-4.5, -24), worldOf(4.5, -24), worldOf(-4.5, -6), worldOf(4.5, -3), worldOf(-8, 9), worldOf(8, 9));
  const buildWildernessV10 = buildWilderness;
  buildWilderness = function (seed) {
    buildWildernessV10(seed);
    worldData.extraTorches = cityTorches;
  };
  const minimapV10 = minimap;
  minimap = function () {
    minimapV10();
    // Overlay the capital when it is in range of the local map.
    const scale = 1.18,
      x = 85 + (CITY.x - player.position.x) * scale,
      z = 85 + (CITY.z - player.position.z) * scale;
    if (Math.hypot(x - 85, z - 85) > 85 + CITY.r * scale) return;
    map.save();
    map.beginPath();
    map.arc(85, 85, 85, 0, 7);
    map.clip();
    map.fillStyle = "#adb18b";
    map.fillRect(85 + (-2.4 - player.position.x) * scale, 85 + (33 - player.position.z) * scale, 4.8 * scale, 16 * scale);
    map.fillStyle = "#7d9a6c";
    map.beginPath();
    map.arc(x, z, CITY.r * scale, 0, 7);
    map.fill();
    map.fillStyle = "#cdbf9b";
    map.beginPath();
    map.arc(x, z, CITY.wall * scale, 0, 7);
    map.fill();
    map.fillStyle = "#8a6b5a";
    map.fillRect(x - 3, z + 17 * scale - 3, 6, 6);
    map.fillStyle = "#ffdf9c";
    for (const n of npcs.filter((n) => n.g.position.z > 45)) map.fillRect(85 + (n.g.position.x - player.position.x) * scale - 2, 85 + (n.g.position.z - player.position.z) * scale - 2, 4, 4);
    map.fillStyle = "#fff3b6";
    map.beginPath();
    map.arc(85, 85, 4, 0, 7);
    map.fill();
    map.restore();
  };
  // Lanterns, relics and quest progress.
  const progressV10 = questProgress;
  questProgress = function (id) {
    if (id === "lanterns") return journey.cityLanterns.length;
    if (id === "relics") return journey.relics.length;
    if (id === "patrol") return journey.frontierKills;
    return progressV10(id);
  };
  const objectiveTargetV10 = objectiveTarget;
  objectiveTarget = function (id) {
    const q = QUESTS[id];
    if (questProgress(id) < q.goal) {
      const near = (list) =>
        list.sort((a, b) => Math.hypot(a.x - player.position.x, a.z - player.position.z) - Math.hypot(b.x - player.position.x, b.z - player.position.z))[0];
      if (id === "lanterns") {
        const l = near(festivalLanterns.filter((l) => !journey.cityLanterns.includes(l.id)));
        if (l) return new T.Vector3(l.x, 0, l.z);
      }
      if (id === "relics") {
        const r = near(relicSpots.filter((r) => !journey.relics.includes(r.id)));
        if (r) return new T.Vector3(r.x, 0, r.z);
      }
      if (id === "patrol") return objectiveTargetV10("hunt");
    }
    return objectiveTargetV10(id);
  };
  function nearestCityThing() {
    const p = player.position;
    if (questStates.lanterns === "active") {
      const l = festivalLanterns.find((l) => !journey.cityLanterns.includes(l.id) && Math.hypot(l.x - p.x, l.z - p.z) < 3);
      if (l) return { kind: "lantern", l };
    }
    if (questStates.relics === "active") {
      const r = relicSpots.find((r) => !journey.relics.includes(r.id) && Math.hypot(r.x - p.x, r.z - p.z) < 3);
      if (r) return { kind: "relic", r };
    }
    return null;
  }
  const interactV10 = interact;
  interact = function () {
    const near = npcs.some((n) => player.position.distanceTo(n.g.position) < 4.5);
    const thing = near ? null : nearestCityThing();
    if (!thing) {
      interactV10();
      return;
    }
    if (thing.kind === "lantern") {
      journey.cityLanterns.push(thing.l.id);
      burst(thing.l.x, thing.l.z, "#ffcf7a", 26, 1.8);
      toast("Lanterna acesa · " + journey.cityLanterns.length + " / 5");
      refreshLanterns();
    } else {
      journey.relics.push(thing.r.id);
      burst(thing.r.x, thing.r.z, "#ffe08a", 30, 1.5);
      toast("Relíquia recuperada · " + journey.relics.length + " / 3");
      refreshRelics();
    }
    sfx("chime");
    saveRequested = true;
    updateObjective();
  };
  const updateExpansionV10 = updateExpansion;
  updateExpansion = function (dt) {
    updateExpansionV10(dt);
    const thing = nearestCityThing();
    if (thing && !npcs.some((n) => player.position.distanceTo(n.g.position) < 4.5)) {
      $("interactHint").hidden = false;
      $("interactHint").textContent = thing.kind === "lantern" ? "E · Acender lanterna do festival" : "E · Recolher relíquia";
    }
    refreshLanterns();
    refreshRelics();
  };
  const loadAdventureV11 = loadAdventure;
  loadAdventure = function (st) {
    loadAdventureV11(st);
    refreshLanterns();
    refreshRelics();
  };
  const atlasV10 = drawAtlas;
  drawAtlas = function () {
    atlasV10();
    const wrap = $("regionList"),
      header = wrap.querySelector("h3");
    const b = document.createElement("button");
    b.className = "travelButton";
    b.textContent = "Viajar: Cidade de Jade";
    b.onclick = () => travelTo(CITY.x, CITY.z - 18);
    if (header) wrap.insertBefore(b, header.nextSibling);
  };
  // v1.1: a drifting sea of clouds below the floating islands.
  const cloudSea = [];
  {
    const c = document.createElement("canvas");
    c.width = c.height = 512;
    const g = c.getContext("2d"),
      rr = S.random(9031);
    for (let i = 0; i < 260; i++) {
      const x = rr() * 512,
        y = rr() * 512,
        r = 18 + rr() * 60;
      for (const [ox, oy] of [
        [0, 0],
        [512, 0],
        [-512, 0],
        [0, 512],
        [0, -512],
      ]) {
        const grad = g.createRadialGradient(x + ox, y + oy, 0, x + ox, y + oy, r);
        grad.addColorStop(0, "rgba(255,255,255,0.55)");
        grad.addColorStop(1, "rgba(255,255,255,0)");
        g.fillStyle = grad;
        g.fillRect(x + ox - r, y + oy - r, r * 2, r * 2);
      }
    }
    for (const [y, rep, op] of [
      [-24, 6, 0.85],
      [-15, 4, 0.45],
    ]) {
      const tex = new T.CanvasTexture(c);
      tex.wrapS = tex.wrapT = T.RepeatWrapping;
      tex.repeat.set(rep, rep);
      const m = new T.Mesh(
        new T.PlaneGeometry(1400, 1400),
        new T.MeshBasicMaterial({ map: tex, transparent: true, opacity: op, depthWrite: false, color: "#fffaf0" }),
      );
      m.rotation.x = -Math.PI / 2;
      m.position.set(0, y, -110);
      m.renderOrder = -1;
      scene.add(m);
      cloudSea.push(m);
    }
  }
  (function cloudLoop() {
    requestAnimationFrame(cloudLoop);
    cloudSea.forEach((m, i) => {
      m.material.map.offset.x = time * (0.0016 + i * 0.0012);
      m.material.map.offset.y = time * 0.0007;
      const night = environment.cycle.night || 0;
      m.material.color.setRGB(1 - night * 0.55, 0.98 - night * 0.5, 0.94 - night * 0.35);
    });
  })();
  // v1.1: model animation, distance culling and biome-tinted creatures.
  const lastPos = new WeakMap();
  function wasMoving(obj) {
    let p = lastPos.get(obj);
    if (!p) lastPos.set(obj, (p = obj.position.clone()));
    const moved = p.distanceToSquared(obj.position) > 1e-6;
    p.copy(obj.position);
    return moved;
  }
  function animateModels() {
    const t = time;
    for (const e of enemies) {
      if (!e.model) continue;
      const d = distanceTo(e),
        near = d < 95;
      e.model.rig.visible = near;
      if (e.tag) e.tag.visible = near && d < 42;
      if (!near || !e.alive) continue;
      e.model.anim(t + e.id * 0.37, running && wasMoving(e.g));
    }
    for (const n of summons) n.g.userData.model?.anim(t + n.kind.length, running && wasMoving(n.g));
    const pu = pet.userData,
      petMoving = running && wasMoving(pet);
    if (pu.legs) {
      const f = petMoving ? 13 : 0;
      pu.legs[0].position.set(0, Math.max(0, Math.sin(t * f)) * 0.08, Math.sin(t * f) * 0.1);
      pu.legs[1].position.set(0, Math.max(0, -Math.sin(t * f)) * 0.08, -Math.sin(t * f) * 0.1);
      pu.tail.rotation.y = Math.sin(t * (petMoving ? 10 : 2.5)) * 0.45;
    }
    // Name tags fade out when the camera is right on top of an inhabitant.
    for (const n of npcs) {
      const d = camera.position.distanceTo(n.g.position);
      for (const c of n.g.children) if (c.isSprite && c !== n.mark) c.visible = d > 7 && d < 70;
    }
    for (const h of [player, ...npcs.map((n) => n.g)]) {
      const rig = h.userData.rig;
      if (!rig) continue;
      rig.scale.y = (h.userData.style?.scale || 1) * (1 + Math.sin(t * 2.2 + h.position.x) * 0.012);
    }
  }
  (function modelLoop() {
    requestAnimationFrame(modelLoop);
    animateModels();
  })();
  const loadAdventureV10 = loadAdventure;
  loadAdventure = function (st) {
    loadAdventureV10(st);
    for (const e of enemies) {
      if (!e.procedural || !e.model?.body) continue;
      const b = S.BIOMES[worldData.regions[e.region]?.biome];
      if (b) e.model.body.material.color.set("#ffffff").lerp(new T.Color(b.rock), 0.5);
    }
  };
  // v1.2: lore — storytellers, the five echoes of the Song of Dawn, chronicles and prologue.
  const L = JadeLore;
  Object.assign(NPC_STYLES, {
    shan: { hairStyle: "bun", hair: "#dcd7cc", skin: "#d9ad86", trim: "#e2c27a", scale: 0.94 },
    qing: { hairStyle: "bald", hair: "#2a2622", skin: "#c69472", trim: "#7b3f2a" },
    feng: { hairStyle: "short", hair: "#3b2a22", hat: "band", trim: "#e4b547", skin: "#e8c29f" },
    mi: { hairStyle: "twin", hair: "#2a2622", skin: "#e8c29f", trim: "#f4e3a1", scale: 0.68 },
  });
  for (const [id, name, title, lx, lz, color] of [
    ["shan", "Vó Shan", "Contadora de histórias", -5, -3, "#8a5a7a"],
    ["feng", "Capitã Feng", "Piloto celeste", 5.5, -4, "#3f6f8f"],
    ["qing", "Irmão Qing", "Monge do pagode", 4.6, 12.2, "#d08a3a"],
    ["mi", "Mi", "Criança da capital", -6.5, 2.5, "#e0a040"],
  ]) {
    addNPC(id, name, title, lx, CITY.z + lz, color);
    const n = npcs[npcs.length - 1];
    n.g.rotation.y = Math.atan2(-lx, -lz);
    obstacle(n.g.position.x, n.g.position.z, 0.45);
  }
  // A small speech mark over inhabitants that still have stories to tell.
  for (const n of npcs) {
    const holder = new T.Group();
    const s = label("…", "#bfe9ff");
    s.scale.set(1.6, 0.5, 1);
    holder.add(s);
    holder.position.y = 3.75;
    holder.visible = false;
    n.g.add(holder);
    n.loreMark = holder;
  }
  const readPages = () => journey.lore.pages;
  function unlockPage(id, quiet) {
    if (!id || readPages().includes(id)) return null;
    readPages().push(id);
    saveRequested = true;
    const page = L.pageById(id);
    if (!quiet) sfx("page");
    return page;
  }
  function newPageNote(page) {
    if (!page) return;
    const s = document.createElement("small");
    s.className = "loreNew";
    s.textContent = "✦ Nova página nas Crônicas: " + page.title + " · C para ler";
    $("dialogText").append(document.createElement("br"), s);
  }
  // Conversation topics and greetings that change with the story.
  const talkV12 = talk;
  talk = function (n) {
    talkV12(n);
    const greet = L.greetingFor(n.id, questStates);
    if (greet) $("dialogText").textContent = greet;
    const list = L.topicsFor(n.id, questStates);
    if (!list.length) return;
    const box = document.createElement("div");
    box.className = "loreTopics";
    for (const t of list) {
      const b = document.createElement("button");
      const mark = () => {
        b.classList.toggle("read", !t.page || readPages().includes(t.page));
        b.textContent = "❝ " + t.ask + (t.page && !readPages().includes(t.page) ? " ✦" : "");
      };
      mark();
      b.onclick = () => {
        $("dialogText").textContent = t.text;
        newPageNote(unlockPage(t.page));
        if (!t.page) b.classList.add("read");
        mark();
      };
      box.append(b);
    }
    $("dialogActions").prepend(box);
  };
  // The five echoes: translucent singers standing on crystal shards.
  const echoViews = L.echoes.map((e) => {
    const g = M.group(scene, e.x, 0, e.z);
    const fig = human({ robe: e.color, hairStyle: "long", hair: e.color, skin: e.color, trim: "#ffffff" });
    g.add(fig);
    fig.position.set(0, 0.4, 0);
    fig.userData.sword.visible = false;
    const ghost = new T.MeshBasicMaterial({
      color: new T.Color(e.color).multiplyScalar(0.92),
      transparent: true,
      opacity: 0.78,
      depthWrite: false,
    });
    fig.traverse((m) => {
      if (!m.isMesh) return;
      if (m.material?.side === T.BackSide) m.visible = false;
      else m.material = ghost;
    });
    const k = new M.Kit();
    k.add(new T.OctahedronGeometry(0.5), e.color, 0, 0.35, 0, 0, 0, 0, 1.3, 0.7, 1.3, "glow");
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2;
      k.add(new T.OctahedronGeometry(0.22), e.color, Math.cos(a) * 1.1, 0.2, Math.sin(a) * 1.1, 0, a, 0.4, 1, 1.8, 1, "glow");
    }
    k.build(g, M.toon(), 0);
    const halo = ring(1.5, e.color, 0, 0);
    scene.remove(halo);
    g.add(halo);
    // A soft column of light so each echo can be spotted from across the island.
    const beam = new T.Mesh(
      new T.CylinderGeometry(0.55, 1.1, 16, 20, 1, true),
      new T.MeshBasicMaterial({ color: e.color, transparent: true, opacity: 0.2, depthWrite: false, side: T.DoubleSide }),
    );
    beam.position.y = 8;
    g.add(beam);
    const tag = label(e.name + " · E", "#fffaf0");
    tag.position.y = 3.4;
    tag.scale.set(5.4, 0.85, 1);
    g.add(tag);
    const block = { x: e.x, z: e.z, r: 0.6 };
    obstacles.push(block);
    return { e, g, fig, ghost, tag, halo, beam, block };
  });
  const heardEchoes = () => journey.lore.echoes;
  function refreshEchoes() {
    for (const v of echoViews) {
      const heard = heardEchoes().includes(v.e.id);
      v.g.visible = L.echoReady(v.e, heardEchoes());
      v.block.r = v.g.visible ? 0.6 : -1;
      v.ghost.opacity = heard ? 0.35 : 0.78;
      v.halo.material.opacity = heard ? 0.2 : 0.7;
      v.beam.visible = !heard;
    }
  }
  function nearEcho() {
    return echoViews.find((v) => v.g.visible && Math.hypot(v.e.x - player.position.x, v.e.z - player.position.z) < 3.2);
  }
  function listenEcho(v) {
    const first = !heardEchoes().includes(v.e.id);
    const page = L.pageById(v.e.page);
    openDialog(v.e.name, "VOZ DA CANÇÃO DA AURORA · " + (first ? heardEchoes().length + 1 : heardEchoes().length) + " / 5", page.text);
    sfx("echo", { id: v.e.id });
    if (first) {
      heardEchoes().push(v.e.id);
      newPageNote(unlockPage(v.e.page, true));
      burst(v.e.x, v.e.z, v.e.color, 26, 1.6);
      refreshEchoes();
      updateObjective();
      saveRequested = true;
      if (heardEchoes().length === 4 && !heardEchoes().includes(4)) {
        const p = document.createElement("p");
        p.textContent = "Quatro vozes ouvidas. Longe, no santuário, uma quinta voz começa a cantar.";
        $("dialogActions").append(p);
      }
    }
    dialogButton("Ouvir em silêncio", closeDialog);
  }
  const interactV12 = interact;
  interact = function () {
    const v = nearEcho();
    if (v && !npcs.some((n) => player.position.distanceTo(n.g.position) < 4.5)) listenEcho(v);
    else interactV12();
  };
  const updateExpansionV12 = updateExpansion;
  updateExpansion = function (dt) {
    updateExpansionV12(dt);
    for (const n of npcs) n.loreMark.visible = !n.mark.visible && L.unreadFor(n.id, questStates, readPages()) > 0;
    for (const v of echoViews) {
      if (!v.g.visible) continue;
      v.fig.position.y = 0.45 + Math.sin(time * 1.6 + v.e.id) * 0.12;
      v.fig.rotation.y = Math.sin(time * 0.4 + v.e.id) * 0.5;
    }
    const v = nearEcho();
    if (v && $("interactHint").hidden) {
      $("interactHint").hidden = false;
      $("interactHint").textContent = "E · Ouvir o " + v.e.name;
    }
  };
  const progressV12 = questProgress;
  questProgress = function (id) {
    return id === "song" ? heardEchoes().length : progressV12(id);
  };
  const objectiveTargetV12 = objectiveTarget;
  objectiveTarget = function (id) {
    if (id === "song" && questProgress(id) < QUESTS[id].goal) {
      const v = echoViews
        .filter((v) => !heardEchoes().includes(v.e.id) && L.echoReady(v.e, heardEchoes()))
        .sort((a, b) => Math.hypot(a.e.x - player.position.x, a.e.z - player.position.z) - Math.hypot(b.e.x - player.position.x, b.e.z - player.position.z))[0];
      if (v) return new T.Vector3(v.e.x, 0, v.e.z);
    }
    return objectiveTargetV12(id);
  };
  // Chronicles of the valley: every page heard so far, with hints for the missing ones.
  function openChronicles() {
    const read = readPages();
    openDialog(
      "Crônicas do vale",
      read.length + " / " + L.pages.length + " PÁGINAS",
      "Histórias ouvidas pelo reino. Converse com os habitantes (… sobre a cabeça) e procure os cinco ecos para completar o livro.",
    );
    for (const p of L.pages) {
      const row = document.createElement("article");
      row.className = "chronicle" + (read.includes(p.id) ? "" : " locked");
      const h = document.createElement("h3"),
        t = document.createElement(read.includes(p.id) ? "p" : "small");
      h.textContent = read.includes(p.id) ? p.title : "Página perdida";
      t.textContent = read.includes(p.id) ? p.text : "Onde procurar: " + p.hint;
      row.append(h, t);
      $("dialogActions").append(row);
    }
    dialogButton("Voltar ao diário", openJournal);
  }
  const journalV12 = openJournal;
  openJournal = function () {
    journalV12();
    const b = document.createElement("button");
    b.textContent = "C · Crônicas do vale · " + readPages().length + " / " + L.pages.length;
    b.onclick = openChronicles;
    $("dialogActions").prepend(b);
  };
  window.addEventListener("keydown", (ev) => {
    if (ev.key.toLowerCase() !== "c" || !started || menuMode !== "playing" || inventoryOpen || atlasOpen) return;
    if (ev.target.matches?.("input,select,textarea")) return;
    if (document.getElementById("epilogue")) return;
    if (dialogOpen && $("dialogTitle").textContent === "Crônicas do vale") closeDialog();
    else openChronicles();
  });
  // Prologue: shown once per character, short enough to read in a breath.
  function showPrologue() {
    if (document.getElementById("epilogue")) return;
    const el = document.createElement("div");
    el.id = "epilogue";
    el.className = "prologue";
    el.innerHTML =
      '<div class="epiCard"><small>VALE DE JADE · PRÓLOGO</small><h2>Além das nuvens</h2>' +
      "<p>Há mil anos, uma sombra cobriu o sol e tudo o que ela tocava se esquecia de si. Para salvar seu povo, a Imperatriz Shen e quatro sábios cantaram ao Coração de Jade, e o vale inteiro subiu acima das nuvens.</p>" +
      "<p>Agora uma névoa sobe pelas pontes. Quem a respira esquece. E você acaba de acordar no Santuário da Aurora, sem lembrar como chegou.</p>" +
      '<p class="epiNote">Mestre Yun espera por você junto ao templo. Ele diz que o vento não traz ninguém por acaso.</p>' +
      "<button>Começar a jornada →</button></div>";
    document.body.append(el);
    running = false;
    keysClear();
    const done = () => {
      el.remove();
      journey.lore.prologue = true;
      unlockPage("prologo", true);
      saveRequested = true;
      if (started && menuMode === "playing" && !dialogOpen) running = true;
      clock.getDelta();
    };
    el.querySelector("button").onclick = done;
    el.querySelector("button").focus();
  }
  const loadAdventureV12 = loadAdventure;
  loadAdventure = function (st) {
    loadAdventureV12(st);
    refreshEchoes();
    if (!journey.lore.prologue) setTimeout(() => !journey.lore.prologue && showPrologue(), 400);
  };
  refreshEchoes();
  // v1.4: final boss — Esquecimento, the shadow beneath the clouds, on the Altar of the Eclipse.
  const ARENA = { x: 0, z: -392, r: 24 };
  const PILLAR_R = 16;
  const ECHO_COLORS = JadeLore.echoes.map((e) => e.color);
  const arenaRoot = M.group(scene, ARENA.x, 0, ARENA.z);
  {
    const k = new M.Kit();
    k.cyl(ARENA.r + 1, ARENA.r - 4, 3, "#3a3149", 0, -1.62, 0, 64);
    k.cyl(ARENA.r + 0.6, ARENA.r + 0.6, 0.12, "#4b4262", 0, -0.08, 0, 64);
    k.cyl(10.5, 10.5, 0.1, "#3d3452", 0, -0.02, 0, 48);
    for (const [r, c] of [
      [22.6, "#8f74d6"],
      [10.2, "#b394ff"],
      [5.4, "#d9c4ff"],
    ])
      k.torus(r, 0.09, c, 0, 0.06, 0, Math.PI / 2, 0, 0, "glow");
    // Rune spokes between the inner and outer rings.
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2;
      k.box(0.12, 0.04, 11.6, "#7a62bd", Math.sin(a) * 16.4, 0.05, Math.cos(a) * 16.4, 0, a, 0, "glow");
    }
    // Broken crystal spikes along the rim, like the cracks of a colossus.
    for (let i = 0; i < 26; i++) {
      const a = (i / 26) * Math.PI * 2 + 0.11,
        r = ARENA.r - 0.6,
        h = 1.4 + ((i * 37) % 11) * 0.28;
      k.add(new T.OctahedronGeometry(0.6), i % 3 ? "#5a4a7d" : "#8d6ed1", Math.sin(a) * r, h * 0.45, Math.cos(a) * r, 0.2, a, 0.15, 0.7, h, 0.7, i % 3 ? "lit" : "glow");
    }
    k.build(arenaRoot, M.toon(), 0.02);
  }
  // Crystal bridge from the last camp to the altar.
  const bridgeStart = ARENA.z + 64,
    bridgeEnd = ARENA.z + ARENA.r - 0.5;
  {
    const k = new M.Kit();
    for (let z = bridgeEnd; z < bridgeStart; z += 2.1) {
      k.box(4.4, 0.32, 1.95, "#4b4262", 0, -0.16, z - ARENA.z);
      for (const sx of [-1, 1]) k.box(0.18, 0.12, 1.95, "#9b80e0", sx * 2.25, 0.04, z - ARENA.z, 0, 0, 0, "glow");
    }
    for (let z = bridgeEnd + 3; z < bridgeStart; z += 8)
      for (const sx of [-1, 1]) {
        k.cyl(0.14, 0.18, 1.6, "#3a3149", sx * 2.35, 0.8, z - ARENA.z);
        k.add(new T.OctahedronGeometry(0.28), "#c9a8ff", sx * 2.35, 1.85, z - ARENA.z, 0, 0, 0, 1, 1.5, 1, "glow");
      }
    k.build(arenaRoot, M.toon(), 0.02);
  }
  const altarSign = label("Altar do Eclipse", "#d9c4ff");
  altarSign.position.set(ARENA.x, 4.2, bridgeEnd + 2);
  altarSign.scale.set(6, 0.94, 1);
  scene.add(altarSign);
  // The five pillars of the echoes: lit pillars break the shield and shelter from the eclipse.
  const pillars = ECHO_COLORS.map((color, i) => {
    const a = (i / 5) * Math.PI * 2 + Math.PI,
      x = ARENA.x + Math.sin(a) * PILLAR_R,
      z = ARENA.z + Math.cos(a) * PILLAR_R;
    const g = M.group(scene, x, 0, z);
    const k = new M.Kit();
    k.cyl(1.1, 1.3, 0.5, "#4b4262", 0, 0.25, 0, 10);
    k.cyl(0.42, 0.55, 3.4, "#5d527a", 0, 2.1, 0, 8);
    k.cyl(0.75, 0.6, 0.3, "#4b4262", 0, 3.9, 0, 8);
    k.build(g, M.toon(), 0.03);
    const crystal = new T.Mesh(new T.OctahedronGeometry(0.62), new T.MeshBasicMaterial({ color: "#4a4258" }));
    crystal.position.y = 4.8;
    crystal.scale.y = 1.5;
    g.add(crystal);
    const safe = ring(3, color, 0, 0, 0.09);
    scene.remove(safe);
    g.add(safe);
    safe.visible = false;
    const tag = label(JadeLore.echoes[i].name.replace("Eco", "Pilar") + " · E", "#efe6ff");
    tag.position.y = 6.2;
    g.add(tag);
    tag.visible = false;
    obstacle(x, z, 0.9);
    return { i, x, z, g, crystal, safe, tag, color, lit: false };
  });
  // The boss model: a hooded giant of shadow with a crown of shards and long claws.
  function shadowModel(g) {
    const rig = new T.Group(),
      float = new T.Group();
    g.add(rig);
    rig.add(float);
    const k = new M.Kit();
    k.lathe(
      [
        [0.2, 0],
        [1.9, 0.4],
        [1.6, 1.6],
        [1.25, 3.1],
        [1.05, 4.2],
        [0.7, 4.8],
      ],
      "#1f1830",
      0,
      0.3,
      0,
      18,
    );
    for (let i = 0; i < 9; i++) {
      const a = (i / 9) * Math.PI * 2;
      k.cone(0.42, 1.5, "#2a2140", Math.sin(a) * 1.55, 0.25, Math.cos(a) * 1.55, 5, Math.PI, 0, 0);
    }
    k.sphere(1.25, "#261d3a", 0, 4.6, 0, 1.6, 0.85, 1.1);
    k.sphere(0.95, "#2c2244", 0, 5.55, -0.05, 1, 1.15, 1);
    k.cone(0.9, 1.5, "#2c2244", 0, 6.5, -0.25, 8, -0.35, 0, 0);
    k.sphere(0.62, "#07040d", 0, 5.45, 0.42, 1, 1.05, 0.7);
    for (const sx of [-1, 1]) k.sphere(0.11, "#ffd4f5", sx * 0.24, 5.55, 0.86, 1.6, 0.8, 0.6, 1, "glow");
    for (let i = 0; i < 7; i++) {
      const a = -0.9 + (i / 6) * 1.8;
      k.add(new T.OctahedronGeometry(0.22), "#c39bff", Math.sin(a) * 0.95, 6.55 + Math.cos(a * 1.7) * 0.25, Math.cos(a) * 0.55 - 0.2, 0, 0, a * 0.4, 0.8, 2.4, 0.8, "glow");
    }
    k.torus(1.2, 0.05, "#b394ff", 0, 4.2, 0, Math.PI / 2, 0, 0, "glow");
    const parts = k.build(float, M.toon(), 0.05, "#7d4bc9");
    parts.mesh.userData.flash = true;
    const arms = [-1, 1].map((sx) => {
      const arm = M.group(float, sx * 1.75, 4.7, 0);
      const ak = new M.Kit();
      ak.cyl(0.3, 0.42, 2.4, "#241b36", 0, -1.2, 0, 8);
      ak.sphere(0.46, "#2c2244", 0, -2.5, 0.1);
      for (let c = 0; c < 4; c++) ak.cone(0.1, 1.2, "#cbb0ff", (c - 1.5) * 0.2, -3.05, 0.35, 5, 0.55, 0, (c - 1.5) * 0.15, "glow");
      ak.build(arm, parts.mesh.material, 0.04, "#7d4bc9");
      arm.rotation.z = sx * 0.35;
      return arm;
    });
    const shards = [];
    for (let i = 0; i < 6; i++) {
      const s = new T.Mesh(new T.OctahedronGeometry(0.32), new T.MeshBasicMaterial({ color: "#c9a8ff" }));
      float.add(s);
      shards.push(s);
    }
    const shield = new T.Mesh(
      new T.SphereGeometry(4.4, 28, 18),
      new T.MeshBasicMaterial({ color: "#b394ff", transparent: true, opacity: 0.22, depthWrite: false }),
    );
    shield.position.y = 3.6;
    shield.visible = false;
    float.add(shield);
    return {
      rig,
      float,
      body: parts.mesh,
      arms,
      shield,
      pose: 0,
      anim(t) {
        float.position.y = 0.6 + Math.sin(t * 1.3) * 0.35 + (fb.phase === 2 ? 2.4 : 0);
        const raise = this.pose;
        arms.forEach((a, i) => {
          const sx = i ? 1 : -1;
          a.rotation.x = -raise * 2.2 + Math.sin(t * 1.6 + i) * 0.12;
          a.rotation.z = sx * (0.35 + raise * 0.5 + Math.sin(t * 1.1 + i * 2) * 0.06);
        });
        shards.forEach((s, i) => {
          const a = t * 0.9 + (i / shards.length) * Math.PI * 2;
          s.position.set(Math.cos(a) * 3, 3.2 + Math.sin(t * 2 + i) * 0.6, Math.sin(a) * 3);
          s.rotation.y = t * 2;
        });
        shield.rotation.y = t * 0.4;
        shield.material.opacity = 0.18 + Math.sin(t * 3) * 0.05;
      },
    };
  }
  const BOSS_HP = 15000;
  const bossGroup = new T.Group();
  scene.add(bossGroup);
  bossGroup.position.set(ARENA.x, 0, ARENA.z);
  const bossModel = shadowModel(bossGroup);
  bossGroup.scale.setScalar(1.25);
  const bossTag = label("Esquecimento · Sombra do Eclipse", "#f1e4ff");
  bossTag.position.y = 8.6;
  bossTag.scale.set(6.2, 0.95, 1);
  bossGroup.add(bossTag);
  const bossAura = ring(5, "#b394ff", ARENA.x, ARENA.z);
  const shadowBoss = {
    id: 990,
    type: "eclipse",
    name: "Esquecimento",
    kind: "CHEFE FINAL · NÍVEL 15",
    color: "#b394ff",
    power: 30,
    reward: 1400,
    level: 15,
    g: bossGroup,
    aura: bossAura,
    tag: bossTag,
    hp: BOSS_HP,
    max: BOSS_HP,
    x: ARENA.x,
    z: ARENA.z,
    boss: true,
    hit: 0,
    atk: Infinity,
    aggro: 0.001,
    alive: true,
    dormant: true,
    model: bossModel,
    final: true,
    size: 2.2,
  };
  enemies.push(shadowBoss);
  // The boss is huge: reach is measured from the edge of its robe, not its center.
  const BOSS_SIZE = 2.2;
  obstacle(ARENA.x, ARENA.z, BOSS_SIZE);
  const bossObstacle = obstacles[obstacles.length - 1];
  const distanceToV14 = distanceTo;
  distanceTo = function (e) {
    const d = distanceToV14(e);
    return e === shadowBoss ? Math.max(0, d - BOSS_SIZE) : d;
  };
  // Fight state. Telegraphs are ground rings that resolve after a delay; waves expand with a gap.
  const fb = { phase: 0, cd: 3, stagger: 0, eclipseCD: 0, adds: [], marks: [], waves: [], next80: true, next45: true, intro: false, won: false };
  function bossAvailable() {
    return questStates.crown === "done";
  }
  function bossMusic() {
    return fb.phase > 0 && fb.phase < 4;
  }
  function arenaDistance() {
    return Math.hypot(player.position.x - ARENA.x, player.position.z - ARENA.z);
  }
  function hurtPlayerAt(x, z, radius, power) {
    for (const n of summons) if (Math.hypot(n.g.position.x - x, n.g.position.z - z) < radius) n.hp -= power * 0.8;
    if (dodgeTime > 0 || Math.hypot(player.position.x - x, player.position.z - z) >= radius) return false;
    combatTime = 6;
    hp -= power * config().armor * (shieldTime > 0 ? 0.35 : 1) * (1 - Math.min(0.65, gearBonus.defense / 100));
    sfx("hurt");
    if (hp <= 0) {
      respawn();
      return true;
    }
    return false;
  }
  function telegraph(x, z, r, delay, power, color = "#ffcf5c") {
    const m = ring(r, color, x, z, 0.12);
    m.geometry.dispose();
    m.geometry = new T.RingGeometry(r - 0.2, r, 64);
    m.material.opacity = 0.95;
    const fill = new T.Mesh(
      new T.CircleGeometry(r, 40),
      new T.MeshBasicMaterial({ color, transparent: true, opacity: 0.12, depthWrite: false }),
    );
    fill.rotation.x = -Math.PI / 2;
    fill.position.set(x, 0.1, z);
    scene.add(fill);
    fb.marks.push({ x, z, r, t: delay, t0: delay, power, m, fill });
  }
  function bossWave(power, speed = 9) {
    const gap = Math.random() * Math.PI * 2,
      width = Math.PI / 3;
    const m = new T.Mesh(
      new T.RingGeometry(0.88, 1, 72, 1, gap + width / 2, Math.PI * 2 - width),
      new T.MeshBasicMaterial({ color: "#c08cff", transparent: true, opacity: 0.75, side: T.DoubleSide, depthWrite: false }),
    );
    m.rotation.x = -Math.PI / 2;
    m.position.set(shadowBoss.g.position.x, 0.15, shadowBoss.g.position.z);
    scene.add(m);
    fb.waves.push({ r: 1.5, speed, gap, width, power, m, hit: false });
    sfx("nova", { cls: "summoner" });
  }
  function clearHazards() {
    for (const k of fb.marks) {
      if (k.fill) {
        scene.remove(k.fill);
        k.fill.geometry.dispose();
      }
      scene.remove(k.m);
      k.m.geometry.dispose();
    }
    for (const w of fb.waves) {
      scene.remove(w.m);
      w.m.geometry.dispose();
    }
    fb.marks = [];
    fb.waves = [];
  }
  function clearAdds() {
    for (const a of fb.adds) {
      const i = enemies.indexOf(a);
      if (i >= 0) enemies.splice(i, 1);
      if (selected === a) selected = null;
      destroyGroup(a.g);
      destroyGroup(a.aura);
    }
    fb.adds = [];
  }
  function summonAdds() {
    for (const sx of [-1, 1]) {
      const e = spawnExtra(980 + fb.adds.length, "wisp", shadowBoss.g.position.x + sx * 6, shadowBoss.g.position.z + 4);
      e.event = true;
      e.max = e.hp = 420;
      e.power = 18;
      e.level = 14;
      e.reward = 120;
      e.aggro = 30;
      e.kind = "ECO ESQUECIDO · NÍVEL 14";
      e.name = "Eco esquecido";
      fb.adds.push(e);
    }
    toast("O Esquecimento chama ecos perdidos!");
  }
  function setPillar(p, lit) {
    p.lit = lit;
    p.crystal.material.color.set(lit ? p.color : "#4a4258");
    p.safe.visible = lit && fb.phase === 3;
    p.tag.visible = !lit && fb.phase === 2;
  }
  function resetFight() {
    clearHazards();
    clearAdds();
    fb.phase = 0;
    fb.cd = 3;
    fb.stagger = 0;
    fb.eclipseCD = 0;
    fb.next80 = fb.next45 = true;
    fb.intro = false;
    for (const p of pillars) setPillar(p, false);
    shadowBoss.hp = shadowBoss.max;
    shadowBoss.dormant = true;
    shadowBoss.hit = 0;
    if (!shadowBoss.alive) {
      shadowBoss.alive = true;
      scene.add(shadowBoss.g, shadowBoss.aura);
    }
    bossModel.shield.visible = false;
    bossModel.pose = 0;
    $("bossBar").hidden = true;
  }
  function startFight() {
    fb.phase = 1;
    fb.cd = 2.5;
    shadowBoss.dormant = false;
    $("bossBar").hidden = false;
    toast("O Esquecimento desperta · desvie dos círculos e use Q nas ondas");
    sfx("summon");
  }
  function enterShield() {
    fb.phase = 2;
    fb.cd = 2;
    bossModel.shield.visible = true;
    clearHazards();
    const heard = journey.lore.echoes;
    toast(heard.length ? "Escudo do Esquecimento! Os ecos que você ouviu já cantam nos pilares." : "Escudo do Esquecimento! Acenda os cinco pilares com E.");
    pillars.forEach((p, i) => {
      setPillar(p, false);
      if (heard.includes(i))
        setTimeout(() => {
          if (fb.phase !== 2) return;
          lightPillar(p);
        }, 700 + i * 650);
    });
  }
  function lightPillar(p) {
    if (p.lit) return;
    setPillar(p, true);
    burst(p.x, p.z, p.color, 22, 4.6);
    sfx("echo", { id: p.i });
    if (pillars.every((q) => q.lit)) breakShield();
  }
  function breakShield() {
    fb.phase = 3;
    fb.stagger = 6;
    fb.cd = 6.5;
    fb.eclipseCD = 7;
    bossModel.shield.visible = false;
    for (const p of pillars) setPillar(p, true);
    burst(shadowBoss.g.position.x, shadowBoss.g.position.z, "#f3e6ff", 40, 4);
    sfx("levelup");
    toast("A canção quebrou o escudo! A sombra está vulnerável.");
  }
  function victory() {
    fb.phase = 4;
    fb.won = true;
    journey.finalWon = true;
    clearHazards();
    clearAdds();
    for (const p of pillars) {
      p.crystal.material.color.set("#ffe9a8");
      p.safe.visible = false;
    }
    for (let i = 0; i < 5; i++)
      setTimeout(() => burst(ARENA.x + (Math.random() - 0.5) * 12, ARENA.z + (Math.random() - 0.5) * 12, i % 2 ? "#ffe9a8" : "#d9c4ff", 40, 3), i * 220);
    sfx("fanfare");
    unlockPage("esquecimento", true);
    saveRequested = true;
    updateObjective();
    setTimeout(() => {
      $("bossBar").hidden = true;
      toast("O Esquecimento adormeceu. Volte ao Mestre Yun, no santuário.");
    }, 1600);
  }
  // Boss HUD bar.
  {
    const bar = document.createElement("div");
    bar.id = "bossBar";
    bar.hidden = true;
    bar.innerHTML = '<b>Esquecimento</b><small id="bossPhase">SOMBRA DO ECLIPSE</small><div class="bossTrack"><i id="bossFill"></i><i id="bossShield"></i></div>';
    document.body.append(bar);
  }
  function updateBossHUD() {
    if ($("bossBar").hidden) return;
    $("bossFill").style.width = (shadowBoss.hp / shadowBoss.max) * 100 + "%";
    const lit = pillars.filter((p) => p.lit).length;
    $("bossShield").style.width = fb.phase === 2 ? (1 - lit / 5) * 100 + "%" : "0%";
    $("bossPhase").textContent =
      fb.phase === 1
        ? "FASE 1 · A SOMBRA DESPERTA"
        : fb.phase === 2
          ? "ESCUDO · PILARES ACESOS " + lit + " / 5"
          : fb.phase === 3
            ? fb.stagger > 0
              ? "VULNERÁVEL · DANO AUMENTADO"
              : "FASE 3 · O ECLIPSE"
            : "VENCIDO";
  }
  function bossAttack() {
    const p = player.position;
    if (fb.phase === 2) {
      bossWave(24, 8);
      fb.cd = 3.6;
      return;
    }
    const roll = Math.random(),
      hard = fb.phase === 3;
    bossModel.pose = 1;
    setTimeout(() => (bossModel.pose = 0), 900);
    if (hard && fb.eclipseCD <= 0 && shadowBoss.hp < shadowBoss.max * 0.4) {
      // Total eclipse: only the light of a pillar protects.
      fb.eclipseCD = 22;
      const dark = new T.Mesh(
        new T.CircleGeometry(ARENA.r, 64),
        new T.MeshBasicMaterial({ color: "#14081f", transparent: true, opacity: 0, depthWrite: false }),
      );
      dark.rotation.x = -Math.PI / 2;
      dark.position.set(ARENA.x, 0.08, ARENA.z);
      scene.add(dark);
      fb.marks.push({ eclipse: true, t: 3.4, t0: 3.4, m: dark });
      toast("ECLIPSE TOTAL · abrigue-se no círculo de um pilar!");
      sfx("summon");
      fb.cd = 5;
      return;
    }
    if (roll < 0.4) {
      telegraph(p.x, p.z, 3.2, hard ? 0.85 : 1.05, 34);
      sfx("warn");
    } else if (roll < 0.75) {
      for (let i = 0; i < (hard ? 7 : 5); i++) {
        const a = Math.random() * Math.PI * 2,
          r = i === 0 ? 0 : 2 + Math.random() * 5;
        telegraph(p.x + Math.cos(a) * r, p.z + Math.sin(a) * r, 2, 1.25 + i * 0.08, 22, "#ffb347");
      }
      sfx("warn");
    } else bossWave(26, hard ? 10 : 8.5);
    fb.cd = hard ? 1.9 : 2.6;
  }
  function updateFight(dt) {
    const d = arenaDistance();
    shadowBoss.g.visible = shadowBoss.aura.visible = bossAvailable() && (shadowBoss.alive || fb.phase === 4);
    bossObstacle.r = bossAvailable() && shadowBoss.alive ? BOSS_SIZE : -1;
    if (!bossAvailable()) {
      shadowBoss.dormant = true;
      if (selected === shadowBoss) selected = null;
      return;
    }
    if (fb.phase > 0 && d > ARENA.r + 7) {
      resetFight();
      return;
    }
    if (fb.phase === 4) return;
    if (fb.phase === 0) {
      if (d < ARENA.r - 5 && shadowBoss.alive) startFight();
      return;
    }
    shadowBoss.g.rotation.y = Math.atan2(player.position.x - shadowBoss.g.position.x, player.position.z - shadowBoss.g.position.z);
    fb.cd -= dt;
    fb.stagger = Math.max(0, fb.stagger - dt);
    fb.eclipseCD -= dt;
    if (fb.phase === 1 && shadowBoss.hp <= shadowBoss.max * 0.8 && fb.next80) {
      fb.next80 = false;
      summonAdds();
    }
    if (fb.phase === 1 && shadowBoss.hp <= shadowBoss.max * 0.6) enterShield();
    if (fb.phase === 3 && shadowBoss.hp <= shadowBoss.max * 0.45 && fb.next45) {
      fb.next45 = false;
      summonAdds();
    }
    if (fb.cd <= 0 && fb.stagger <= 0) bossAttack();
    // Resolve ground telegraphs.
    for (let i = fb.marks.length - 1; i >= 0; i--) {
      const k = fb.marks[i];
      k.t -= dt;
      if (k.eclipse) {
        k.m.material.opacity = Math.min(0.7, (1 - Math.max(0, k.t) / k.t0) * 0.7);
        if (k.t > 0) continue;
        fb.marks.splice(i, 1);
        scene.remove(k.m);
        k.m.geometry.dispose();
        const sheltered = pillars.some((p) => p.lit && Math.hypot(player.position.x - p.x, player.position.z - p.z) < 3);
        burst(player.position.x, player.position.z, "#5b3d8f", 40, 2);
        if (!sheltered) {
          const dodge = dodgeTime;
          dodgeTime = 0;
          hurtPlayerAt(player.position.x, player.position.z, 99, 48);
          dodgeTime = Math.max(dodgeTime, dodge);
        }
        continue;
      }
      const grow = 1 - Math.max(0, k.t) / k.t0;
      k.fill.material.opacity = 0.2 + grow * 0.3;
      k.fill.scale.setScalar(0.15 + grow * 0.85);
      if (k.t > 0) continue;
      fb.marks.splice(i, 1);
      scene.remove(k.m, k.fill);
      k.m.geometry.dispose();
      k.fill.geometry.dispose();
      burst(k.x, k.z, "#c08cff", 12, 0.4);
      if (hurtPlayerAt(k.x, k.z, k.r, k.power)) return;
    }
    // Expanding waves: pass through the gap or dodge with Q.
    for (let i = fb.waves.length - 1; i >= 0; i--) {
      const w = fb.waves[i];
      w.r += w.speed * dt;
      w.m.scale.setScalar(w.r);
      w.m.material.opacity = 0.75 * (1 - w.r / (ARENA.r + 3));
      const dx = player.position.x - w.m.position.x,
        dz = player.position.z - w.m.position.z,
        dist = Math.hypot(dx, dz);
      if (!w.hit && Math.abs(dist - w.r) < 0.85) {
        // Ring geometry angles start on +x and turn toward -z once laid flat.
        const ang = Math.atan2(-dz, dx),
          off = Math.abs(((ang - w.gap + Math.PI * 3) % (Math.PI * 2)) - Math.PI);
        if (off > w.width / 2) {
          w.hit = true;
          if (hurtPlayerAt(player.position.x, player.position.z, 99, w.power)) return;
        }
      }
      if (w.r > ARENA.r + 3) {
        scene.remove(w.m);
        w.m.geometry.dispose();
        fb.waves.splice(i, 1);
      }
    }
    updateBossHUD();
  }
  // Damage rules: shielded shadowBoss is immune, a staggered shadowBoss takes more.
  const damageV14 = damage;
  damage = function (e, n) {
    if (e === shadowBoss) {
      if (!bossAvailable() || fb.phase === 4) return;
      if (fb.phase === 0) startFight();
      if (fb.phase === 2) {
        const f = label("Escudo", "#d9c4ff");
        f.scale.set(2.4, 0.5, 1);
        f.position.copy(shadowBoss.g.position);
        f.position.y = 6;
        scene.add(f);
        floaters.push({ m: f, life: 0.7 });
        return;
      }
      if (fb.stagger > 0) n *= 1.5;
    }
    damageV14(e, n);
    if (e === shadowBoss && !shadowBoss.alive) victory();
  };
  const interactV14 = interact;
  interact = function () {
    if (fb.phase === 2) {
      const p = pillars.find((p) => !p.lit && Math.hypot(player.position.x - p.x, player.position.z - p.z) < 3.4);
      if (p) {
        lightPillar(p);
        return;
      }
    }
    interactV14();
  };
  const inWorldV14 = inWorld;
  inWorld = function (x, z) {
    return (
      inWorldV14(x, z) ||
      Math.hypot(x - ARENA.x, z - ARENA.z) <= ARENA.r - 0.8 ||
      (Math.abs(x - ARENA.x) < 2.2 && z > bridgeEnd - 1 && z < bridgeStart + 2)
    );
  };
  const regionNameV14 = regionName;
  regionName = function () {
    if (arenaDistance() < ARENA.r) return "Altar do Eclipse";
    if (Math.abs(player.position.x - ARENA.x) < 3 && player.position.z < bridgeStart && player.position.z > bridgeEnd - 1)
      return "Ponte de Cristal";
    return regionNameV14();
  };
  const minimapV14 = minimap;
  minimap = function () {
    minimapV14();
    const scale = 1.18,
      x = 85 + (ARENA.x - player.position.x) * scale,
      z = 85 + (ARENA.z - player.position.z) * scale;
    if (Math.hypot(x - 85, z - 85) > 85 + ARENA.r * scale) return;
    map.save();
    map.beginPath();
    map.arc(85, 85, 85, 0, 7);
    map.clip();
    map.fillStyle = "#6f64a0";
    map.fillRect(85 + (-2.2 - player.position.x) * scale, 85 + (bridgeEnd - player.position.z) * scale, 4.4 * scale, (bridgeStart - bridgeEnd) * scale);
    map.fillStyle = "#4b4262";
    map.beginPath();
    map.arc(x, z, ARENA.r * scale, 0, 7);
    map.fill();
    if (bossAvailable() && shadowBoss.alive) {
      map.fillStyle = "#c39bff";
      map.beginPath();
      map.arc(x, z, 5, 0, 7);
      map.fill();
    }
    map.fillStyle = "#fff3b6";
    map.beginPath();
    map.arc(85, 85, 4, 0, 7);
    map.fill();
    map.restore();
  };
  const progressV14 = questProgress;
  questProgress = function (id) {
    return id === "dawn" ? (journey.finalWon ? 1 : 0) : progressV14(id);
  };
  const objectiveTargetV14 = objectiveTarget;
  objectiveTarget = function (id) {
    if (id === "dawn" && !journey.finalWon) return new T.Vector3(ARENA.x, 0, ARENA.z);
    return objectiveTargetV14(id);
  };
  const updateExpansionV14 = updateExpansion;
  updateExpansion = function (dt) {
    updateExpansionV14(dt);
    if (fb.phase === 2) {
      const p = pillars.find((p) => !p.lit && Math.hypot(player.position.x - p.x, player.position.z - p.z) < 3.4);
      if (p) {
        $("interactHint").hidden = false;
        $("interactHint").textContent = "E · Acender o " + p.tag.userData.name;
      }
    }
  };
  pillars.forEach((p) => (p.tag.userData.name = JadeLore.echoes[p.i].name.replace("Eco", "Pilar")));
  // The fight runs on the main frame clock, after enemy visibility is decided and before render.
  const updateAdventureV14 = updateAdventure;
  updateAdventure = function (dt) {
    updateAdventureV14(dt);
    if (started && menuMode === "playing") updateFight(dt);
  };
  // The boss bar already shows the boss; hide the regular target card for it.
  const targetHUDV14 = targetHUD;
  targetHUD = function () {
    targetHUDV14();
    if (selected === shadowBoss && !$("bossBar").hidden) $("target").hidden = true;
  };
  // Loading a character clears every enemy; keep the boss and put it back, reset.
  const clearEnemiesV14 = clearEnemies;
  clearEnemies = function () {
    const i = enemies.indexOf(shadowBoss);
    if (i >= 0) enemies.splice(i, 1);
    clearEnemiesV14();
    enemies.push(shadowBoss);
    resetFight();
  };
  const loadAdventureV14 = loadAdventure;
  loadAdventure = function (st) {
    loadAdventureV14(st);
    resetFight();
    fb.won = !!journey.finalWon;
  };
  // v1.3: music by region, ambience, footsteps and event sounds.
  {
    const unlock = () => JadeAudio.unlock();
    window.addEventListener("pointerdown", unlock, true);
    window.addEventListener("keydown", unlock, true);
    const damageV13 = damage;
    damage = function (e, n) {
      const live = e.alive && !e.dormant;
      damageV13(e, n);
      if (live) sfx(e.alive ? "hit" : "defeat", { heavy: e.boss });
    };
    const awardXPV13 = awardXP;
    awardXP = function (amount) {
      const before = level;
      awardXPV13(amount);
      if (level > before) sfx("levelup");
    };
    const dialogButtonV13 = dialogButton;
    dialogButton = function (text, fn) {
      const kind = /^Aceitar/.test(text) ? "accept" : /^Entregar/.test(text) ? "quest" : "ui";
      dialogButtonV13(text, (...args) => {
        sfx(kind);
        return fn(...args);
      });
    };
    const openDialogV13 = openDialog;
    openDialog = function (...args) {
      if (!dialogOpen) sfx("open");
      openDialogV13(...args);
    };
    // Which piece of music fits where the player stands.
    let lastZone = "sanctuary";
    function musicZone() {
      if (!started) return "title";
      if (bossMusic()) return "boss";
      const p = player.position;
      if (Math.hypot(p.x - CITY.x, p.z - CITY.z) < CITY.r + 2 || (Math.abs(p.x) < 3 && p.z > 33 && p.z < 50))
        return (lastZone = "city");
      const r = regionAt(p.x, p.z);
      if (r) return (lastZone = ["forest", "desert", "frost", "eclipse"][r.biome] || "forest");
      if (p.z < -35) return lastZone;
      return (lastZone = p.x > 39 ? "forest" : p.x < -39 ? "ruins" : "sanctuary");
    }
    function surface() {
      const z = musicZone();
      return z === "city" ? "stone" : z === "frost" ? "snow" : "grass";
    }
    let lastPos = null,
      stride = 0,
      coins = null,
      coinBag = null,
      tick = 0,
      last = performance.now();
    (function audioLoop() {
      requestAnimationFrame(audioLoop);
      const now = performance.now(),
        dt = Math.min(0.1, (now - last) / 1000);
      last = now;
      const playing = started && menuMode === "playing";
      if (playing && running) {
        const p = player.position;
        if (lastPos) {
          const d = Math.hypot(p.x - lastPos.x, p.z - lastPos.z);
          stride += d < 2 ? d : 0;
          if (stride > 1.35) {
            stride = 0;
            sfx("step", { surface: surface() });
          }
        }
        lastPos = { x: p.x, z: p.z };
      }
      if (bag !== coinBag) {
        coinBag = bag;
        coins = bag?.coins;
      } else if (bag && bag.coins !== coins) {
        if (started) sfx("coin");
        coins = bag.coins;
      }
      tick += dt;
      if (tick < 0.2) return;
      tick = 0;
      JadeAudio.update({
        zone: musicZone(),
        night: started ? environment.cycle?.night || 0 : 0,
        combat: playing && (combatTime > 0 || !!trial),
        paused: started && menuMode !== "playing",
      });
    })();
    // Volume sliders in the pause menu.
    for (const [id, key] of [
      ["musicVol", "music"],
      ["sfxVol", "sfx"],
    ]) {
      const input = $(id);
      if (!input) continue;
      input.value = JadeAudio.settings[key];
      input.oninput = () => {
        JadeAudio.set(key, input.value);
        if (key === "sfx") sfx("ui");
      };
    }
  }
  // v1.5: polish pass — story guidance, click-to-move pathfinding, touch, accessibility and graphics options.
  {
    // ---- Guidance follows the order of the story, including the first four sanctuary quests.
    const STORY = ["yun", "lin", "mei", "heart", "trail", "hunt", "lights", "trial", "crown", "dawn", "lanterns", "relics", "patrol", "song"];
    const npcOf = (id) => npcs.find((n) => n.id === QUESTS[id]?.npc);
    const storyActive = () =>
      journey.tracked && questStates[journey.tracked] === "active"
        ? journey.tracked
        : STORY.find((q) => questStates[q] === "active") || null;
    const storyNext = () =>
      STORY.find((q) => QUESTS[q] && questAvailable(q) && questStates[q] !== "done" && questStates[q] !== "active") || null;
    currentExpedition = storyActive;
    const nearestOf = (list) => list.sort((a, b) => distanceTo(a) - distanceTo(b))[0]?.g.position;
    const objectiveTargetV14b = objectiveTarget;
    objectiveTarget = function (id) {
      const q = QUESTS[id];
      if (q && questProgress(id) < q.goal) {
        if (id === "yun")
          return nearestOf(enemies.filter((e) => e.alive && !e.procedural && !e.event && e.id <= 5));
        if (id === "lin") return nearestOf(enemies.filter((e) => e.alive && e.id >= 10 && e.id <= 15));
        if (id === "heart") return nearestOf(enemies.filter((e) => e.alive && e.id === 30));
        if (id === "mei")
          return crystalNodes
            .filter((c) => !collected.includes(c.id))
            .sort((a, b) => a.g.position.distanceTo(player.position) - b.g.position.distanceTo(player.position))[0]?.g.position;
      }
      return objectiveTargetV14b(id);
    };
    const FIGHT_GOALS = ["yun", "lin", "heart", "hunt", "patrol", "crown", "dawn"];
    updateObjective = function () {
      updateQuest();
      updateJournalHint();
      const id = currentExpedition();
      if (!id) {
        const next = storyNext(),
          n = next && npcOf(next);
        $("objectiveGuide").textContent = n
          ? "Converse com " + n.name + " · " + Math.round(n.g.position.distanceTo(player.position)) + " m · J para detalhes"
          : "Campanha concluída · explore baús, melhore equipamentos e repita a prova.";
        return;
      }
      const target = objectiveTarget(id);
      if (!target) return;
      const dx = target.x - player.position.x,
        dz = target.z - player.position.z,
        d = Math.round(Math.hypot(dx, dz)),
        direction = Math.abs(dz) > Math.abs(dx) ? (dz < 0 ? "Norte" : "Sul") : dx < 0 ? "Oeste" : "Leste",
        ready = questProgress(id) >= QUESTS[id].goal,
        fight = !ready && FIGHT_GOALS.includes(id);
      $("objectiveGuide").textContent =
        (d < 5 ? (fight ? "Alvo por perto · ataque" : "Você chegou · pressione E") : direction + " · " + d + " m") +
        " · " +
        (ready ? "Entregar missão" : "Objetivo acompanhado");
    };
    guideTarget = function () {
      if (trial) return null;
      const id = currentExpedition();
      if (id) {
        const t = objectiveTarget(id);
        return t ? { pos: t, label: QUESTS[id].title } : null;
      }
      const next = storyNext(),
        n = next && npcOf(next);
      return n ? { pos: n.g.position, label: "Falar com " + n.name } : null;
    };
    const updateQuestV15 = updateQuest;
    updateQuest = function () {
      const id = currentExpedition();
      if (id && !JadeCampaign.quests[id]) {
        document.querySelector(".quest h2").textContent = "O despertar do vale";
        // The first quest keeps the original panel, which explains spirits and guardian step by step.
        if (id === "yun" && questProgress("yun") < QUESTS.yun.goal) updateQuestV5();
        else {
          const q = QUESTS[id],
            progress = Math.min(q.goal, questProgress(id));
          $("questText").textContent = q.title;
          $("questProgress").textContent =
            progress + " / " + q.goal + " · " + (progress >= q.goal ? "Volte ao NPC para entregar" : "Missão em andamento");
          $("questBar").style.width = (progress / q.goal) * 100 + "%";
          $("questHint").textContent = "J: diário · M: mapa · E: conversar";
        }
        return;
      }
      updateQuestV15();
      if (id) return;
      const next = storyNext(),
        n = next && npcOf(next);
      if (questStates.dawn === "done") {
        document.querySelector(".quest h2").textContent = "A aurora voltou";
        $("questText").textContent = "O Esquecimento adormeceu. O vale lembra de si.";
        $("questProgress").textContent = "Campanha concluída · " + STORY.filter((q) => questStates[q] === "done").length + " / " + STORY.length + " missões";
        $("questBar").style.width = "100%";
        $("questHint").textContent = "Explore, complete as missões que faltam e leia as crônicas (C).";
      } else if (n && (won || next !== "yun")) {
        document.querySelector(".quest h2").textContent = "Próximo passo";
        $("questText").textContent = "Converse com " + n.name + ".";
        $("questProgress").textContent = QUESTS[next].title;
        $("questBar").style.width = "0%";
        $("questHint").textContent = "Siga a luz dourada · clique no chão para andar · E: conversar";
      } else if (next === "yun" && !won && kills === 0) {
        $("questText").textContent = "Converse com Mestre Yun, junto ao templo.";
        $("questProgress").textContent = "Siga a luz dourada";
        $("questHint").textContent = "Clique no chão ou use WASD para andar · E: conversar";
      }
    };
    // ---- Loading: veterans skip the prologue; never wake up inside the boss arena.
    const loadAdventureV15 = loadAdventure;
    loadAdventure = function (st) {
      loadAdventureV15(st);
      const veteran = level > 1 || Object.values(questStates).some((v) => v === "done" || v === "active");
      if (!journey.lore.prologue && veteran) {
        journey.lore.prologue = true;
        unlockPage("prologo", true);
      }
      if (arenaDistance() < ARENA.r + 2) {
        player.position.set(0, 0, -326);
        pet.position.copy(player.position);
        for (const ally of summons) ally.g.position.copy(player.position);
      }
      updateObjective();
    };

    // ---- Regions: the Eclipse IV island is not the bridge.
    const regionNameV15 = regionName;
    regionName = function () {
      const name = regionNameV15();
      if (name === "Ponte de Cristal" && regionAt(player.position.x, player.position.z)) return regionNameV14();
      return name;
    };

    // ---- Atlas: travel to the Crystal Bridge once the final quest is open.
    const drawAtlasV15 = drawAtlas;
    drawAtlas = function () {
      drawAtlasV15();
      if (questStates.crown !== "done" || !discovered.includes(10)) return;
      const header = $("regionList").querySelector("h3");
      const b = document.createElement("button");
      b.className = "travelButton";
      b.textContent = "Viajar: Ponte de Cristal";
      b.onclick = () => travelTo(0, -326);
      header?.after(b);
    };
    // Messages raised while the atlas is open show inside it (the toast sits under the window).
    const toastV15 = toast;
    toast = function (s) {
      toastV15(s);
      if (atlasOpen) {
        const note = document.querySelector(".atlasPanel .note");
        if (note) note.textContent = s;
      }
    };

    // ---- Final arena at night: braziers on the rim and along the Crystal Bridge, softer darkness.
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2 + Math.PI / 10;
      cityTorches.push([ARENA.x + Math.sin(a) * 21, ARENA.z + Math.cos(a) * 21]);
    }
    for (const z of [-335, -345, -355, -365]) cityTorches.push([1.9, z]);
    const updateAdventureV15 = updateAdventure;
    updateAdventure = function (dt) {
      updateAdventureV15(dt);
      const night = environment.cycle.night || 0;
      if (night > 0.05 && arenaDistance() < ARENA.r + 12) ambient.intensity += 0.55 * night;
      document.body.classList.toggle("bossFight", !$("bossBar").hidden);
    };

    // ---- Click-to-move walks around ponds, houses and trees (grid A*, capped).
    function findPath(x0, z0, x1, z1) {
      const STEP = 0.5,
        pad = 12,
        minX = Math.min(x0, x1) - pad,
        minZ = Math.min(z0, z1) - pad,
        W = Math.ceil((Math.abs(x1 - x0) + pad * 2) / STEP) + 1,
        H = Math.ceil((Math.abs(z1 - z0) + pad * 2) / STEP) + 1;
      if (W * H > 80000) return null;
      const N = W * H,
        cost = new Float32Array(N).fill(Infinity),
        from = new Int32Array(N).fill(-1),
        walk = new Int8Array(N),
        closed = new Uint8Array(N),
        ix = (x) => Math.max(0, Math.min(W - 1, Math.round((x - minX) / STEP))),
        iz = (z) => Math.max(0, Math.min(H - 1, Math.round((z - minZ) / STEP))),
        start = iz(z0) * W + ix(x0),
        goal = iz(z1) * W + ix(x1),
        gx = goal % W,
        gz = (goal / W) | 0;
      const ok = (k) => {
        if (!walk[k]) walk[k] = legal(minX + (k % W) * STEP, minZ + ((k / W) | 0) * STEP) ? 1 : 2;
        return walk[k] === 1;
      };
      const heap = [];
      const push = (f, k) => {
        heap.push([f, k]);
        for (let i = heap.length - 1; i > 0; ) {
          const p = (i - 1) >> 1;
          if (heap[p][0] <= heap[i][0]) break;
          [heap[p], heap[i]] = [heap[i], heap[p]];
          i = p;
        }
      };
      const pop = () => {
        const top = heap[0],
          last = heap.pop();
        if (heap.length) {
          heap[0] = last;
          for (let i = 0; ; ) {
            const l = i * 2 + 1,
              r = l + 1;
            let m = i;
            if (l < heap.length && heap[l][0] < heap[m][0]) m = l;
            if (r < heap.length && heap[r][0] < heap[m][0]) m = r;
            if (m === i) break;
            [heap[m], heap[i]] = [heap[i], heap[m]];
            i = m;
          }
        }
        return top;
      };
      const h = (k) => Math.hypot((k % W) - gx, ((k / W) | 0) - gz);
      cost[start] = 0;
      push(h(start), start);
      let best = start,
        expanded = 0;
      while (heap.length && expanded++ < 40000) {
        const [, k] = pop();
        if (closed[k]) continue;
        closed[k] = 1;
        if (k === goal) {
          best = k;
          break;
        }
        if (h(k) < h(best)) best = k;
        const kx = k % W,
          kz = (k / W) | 0;
        for (let dx = -1; dx <= 1; dx++)
          for (let dz = -1; dz <= 1; dz++) {
            if (!dx && !dz) continue;
            const nx = kx + dx,
              nz = kz + dz;
            if (nx < 0 || nz < 0 || nx >= W || nz >= H) continue;
            const n = nz * W + nx;
            if (n !== goal && !ok(n)) continue;
            if (dx && dz && (!ok(kz * W + nx) || !ok(nz * W + kx))) continue;
            const c = cost[k] + (dx && dz ? 1.414 : 1);
            if (c >= cost[n]) continue;
            cost[n] = c;
            from[n] = k;
            push(c + h(n), n);
          }
      }
      const cells = [];
      for (let k = best; k >= 0; k = from[k]) cells.push(k);
      cells.reverse();
      const pt = (k) => new T.Vector3(minX + (k % W) * STEP, 0, minZ + ((k / W) | 0) * STEP);
      const clear = (a, b) => {
        const d = a.distanceTo(b);
        for (let t = 0.25; t < d; t += 0.25)
          if (!legal(a.x + ((b.x - a.x) * t) / d, a.z + ((b.z - a.z) * t) / d)) return false;
        return true;
      };
      const path = [];
      let anchor = new T.Vector3(x0, 0, z0);
      for (let i = 1; i < cells.length; i++) {
        const p = pt(cells[i]);
        if (!clear(anchor, p)) {
          anchor = pt(cells[i - 1]);
          path.push(anchor);
        }
      }
      path.push(best === goal ? new T.Vector3(x1, 0, z1) : pt(best));
      return path;
    }
    let route = null,
      routeNpc = null,
      stuckClock = 0,
      stuckFrom = new T.Vector3(),
      rerouted = false;
    function planRoute(goal) {
      route = null;
      rerouted = false;
      stuckClock = 0;
      stuckFrom.copy(player.position);
      const p = findPath(player.position.x, player.position.z, goal.x, goal.z);
      if (p && p.length > 1) {
        route = p;
        destination = route[0].clone();
      }
    }
    renderer.domElement.addEventListener("pointerdown", (e) => {
      if (!running || e.button !== 0) return;
      route = null;
      routeNpc = null;
      if (!destination || selected) return;
      routeNpc = npcs.find((n) => n.g.position.distanceToSquared(destination) < 0.01) || null;
      planRoute(destination.clone());
    });
    function stopWalking() {
      destination = null;
      route = null;
      routeNpc = null;
      marker.visible = false;
    }
    const updateExpansionV15 = updateExpansion;
    updateExpansion = function (dt) {
      updateExpansionV15(dt);
      if (selected) {
        route = null;
        routeNpc = null;
        return;
      }
      if (routeNpc && routeNpc.g.position.distanceTo(player.position) < 3.6) {
        const n = routeNpc;
        stopWalking();
        talk(n);
        return;
      }
      if (!destination) {
        route = null;
        return;
      }
      if (route && route.length > 1 && player.position.distanceTo(route[0]) < 0.45) {
        route.shift();
        destination = route[0].clone();
      }
      // Stuck against something the path did not foresee: plan once more, then give up quietly.
      stuckClock += dt;
      if (stuckClock > 0.6) {
        const moved = stuckFrom.distanceTo(player.position);
        stuckClock = 0;
        stuckFrom.copy(player.position);
        if (moved < 0.05) {
          const goal = route ? route[route.length - 1] : destination;
          if (!rerouted && goal) {
            planRoute(goal.clone());
            rerouted = true;
          } else stopWalking();
        }
      }
    };

    // ---- Mouse-only and touch play.
    $("interactHint").addEventListener("click", () => running && interact());
    $("map").addEventListener("click", () => running && openAtlas());
    $("map").title = "Abrir o mapa do mundo (M)";
    const pointers = new Map();
    let pinch = 0,
      touchDrag = false;
    renderer.domElement.addEventListener("pointerdown", (e) => {
      if (e.pointerType !== "touch") return;
      pointers.set(e.pointerId, { x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY });
      touchDrag = false;
      if (pointers.size === 2) {
        const [a, b] = [...pointers.values()];
        pinch = Math.hypot(a.x - b.x, a.y - b.y);
      }
    });
    renderer.domElement.addEventListener("pointermove", (e) => {
      const p = pointers.get(e.pointerId);
      if (!p || !running) return;
      const dx = e.clientX - p.x,
        dy = e.clientY - p.y;
      p.x = e.clientX;
      p.y = e.clientY;
      if (pointers.size === 2) {
        const [a, b] = [...pointers.values()],
          d = Math.hypot(a.x - b.x, a.y - b.y);
        if (pinch) setDistance(camDistance - (d - pinch) * 0.06);
        pinch = d;
        return;
      }
      if (!touchDrag && Math.hypot(e.clientX - p.x0, e.clientY - p.y0) > 12) {
        touchDrag = true;
        stopWalking();
      }
      if (touchDrag) {
        camYaw -= dx * 0.008;
        camPitch = T.MathUtils.clamp(camPitch + dy * 0.004, 0.06, 1.25);
      }
    });
    const endTouch = (e) => {
      pointers.delete(e.pointerId);
      if (pointers.size < 2) pinch = 0;
    };
    renderer.domElement.addEventListener("pointerup", endTouch);
    renderer.domElement.addEventListener("pointercancel", endTouch);
    renderer.domElement.style.touchAction = "none";

    // ---- Keyboard and focus.
    $("nameInput").addEventListener("keydown", (e) => {
      if (e.key === "Enter" && !$("start").disabled) $("start").click();
    });
    const pauseV15 = pause;
    const heading = document.querySelector(".creationHeader h2"),
      chapter = document.querySelector(".creationHeader small");
    pause = function () {
      pauseV15();
      heading.textContent = "Pausa";
      chapter.textContent = "REINO DAS NUVENS · GUIA E AJUSTES";
      $("start").focus({ preventScroll: true });
    };
    const showRosterV15 = showRoster;
    showRoster = function (...args) {
      heading.textContent = "Escolha sua jornada";
      chapter.textContent = "REINO DAS NUVENS · CAPÍTULO I";
      return showRosterV15(...args);
    };
    let dialogOpener = null;
    const openDialogV15 = openDialog;
    openDialog = function (...args) {
      if (!dialogOpen) dialogOpener = document.activeElement;
      openDialogV15(...args);
      document.querySelector("#dialog .dialogCard")?.scrollTo?.(0, 0);
    };
    const closeDialogV15 = closeDialog;
    closeDialog = function () {
      closeDialogV15();
      if (dialogOpener?.isConnected && dialogOpener !== document.body) dialogOpener.focus({ preventScroll: true });
      dialogOpener = null;
    };
    // While a window is open, the HUD behind it is out of the Tab order.
    const hudParts = ["header", "aside", "footer", "#cameraPanel", "#target"].map((q) => document.querySelector(q)).filter(Boolean);
    setInterval(() => {
      const blocked = dialogOpen || inventoryOpen || atlasOpen || (started && menuMode !== "playing") || !!document.getElementById("epilogue");
      for (const el of hudParts) el.inert = blocked;
    }, 150);

    // ---- Status bars for screen readers.
    for (const [bar, name] of [
      [$("hp").parentElement, "Vida"],
      [$("mp").parentElement, "Energia"],
    ]) {
      bar.setAttribute("role", "progressbar");
      bar.setAttribute("aria-label", name);
      bar.setAttribute("aria-valuemin", "0");
      bar.setAttribute("aria-valuemax", "100");
    }
    setInterval(() => {
      $("hp").parentElement.setAttribute("aria-valuenow", Math.round(hp));
      $("mp").parentElement.setAttribute("aria-valuenow", Math.round(mp));
      document.querySelector(".xp")?.setAttribute("aria-valuenow", Math.round((xp / nextXP()) * 100));
    }, 1000);

    // ---- The footer line shows rotating tips instead of repeating every toast.
    const TIPS = [
      "Clique no chão para andar · clique num habitante para conversar.",
      "TAB escolhe o inimigo mais próximo · segure 1 ou Espaço para atacar sem parar.",
      "Q esquiva por dentro das ondas · R bebe um elixir de vida.",
      "J abre o diário · C as crônicas · M o mapa · I o inventário.",
      "Botão direito e arraste para girar a câmera · roda do mouse para aproximar.",
      "Shift corre · V alterna a câmera · H pausa e mostra os controles.",
      "Bo, na forja, melhora a arma equipada · Tao compra e vende no santuário.",
    ];
    let tip = 0;
    $("message").textContent = TIPS[0];
    setInterval(() => {
      if (!started || menuMode !== "playing") return;
      tip = (tip + 1) % TIPS.length;
      $("message").textContent = TIPS[tip];
    }, 14000);

    // ---- Controls in the pause menu, so H really is a guide.
    {
      const guide = document.createElement("div");
      guide.id = "controlsGuide";
      guide.innerHTML =
        "<b>Controles</b>" +
        "<span><kbd>WASD</kbd> / setas ou clique no chão · andar</span>" +
        "<span><kbd>Shift</kbd> correr · <kbd>E</kbd> conversar e interagir (ou clique na dica)</span>" +
        "<span><kbd>1</kbd> / <kbd>Espaço</kbd> atacar · <kbd>2</kbd> <kbd>3</kbd> habilidades · <kbd>TAB</kbd> alvo</span>" +
        "<span><kbd>Q</kbd> esquiva · <kbd>R</kbd> elixir · <kbd>V</kbd> câmera · roda: zoom</span>" +
        "<span><kbd>J</kbd> diário · <kbd>C</kbd> crônicas · <kbd>M</kbd> mapa · <kbd>I</kbd> inventário</span>" +
        "<span>Toque: toque para andar, arraste para girar, pince para aproximar</span>";
      $("pauseActions").prepend(guide);
    }

    // ---- Graphics quality (saved per browser). High keeps the original look.
    const GFX_KEY = "valeDeJade.gfx";
    const GFX = {
      high: { ratio: 1.7, shadows: true, map: 2048 },
      medium: { ratio: 1.25, shadows: true, map: 1024 },
      low: { ratio: 1, shadows: false, map: 512 },
    };
    let gfx = "high";
    try {
      gfx = GFX[localStorage.getItem(GFX_KEY)] ? localStorage.getItem(GFX_KEY) : "high";
    } catch {}
    function applyGfx(level, refresh) {
      const g = GFX[level];
      renderer.setPixelRatio(Math.min(devicePixelRatio, g.ratio));
      renderer.setSize(innerWidth, innerHeight);
      const shadowChange = renderer.shadowMap.enabled !== g.shadows || sun.shadow.mapSize.x !== g.map;
      renderer.shadowMap.enabled = g.shadows;
      sun.castShadow = g.shadows;
      if (sun.shadow.mapSize.x !== g.map) {
        sun.shadow.mapSize.set(g.map, g.map);
        sun.shadow.map?.dispose();
        sun.shadow.map = null;
      }
      if (refresh && shadowChange)
        scene.traverse((o) => {
          if (o.material) for (const m of [].concat(o.material)) m.needsUpdate = true;
        });
    }
    if (gfx !== "high") applyGfx(gfx, false);
    {
      const label = document.createElement("label");
      label.innerHTML =
        '▣ Gráficos <select id="gfxQuality"><option value="high">Alta</option><option value="medium">Média</option><option value="low">Leve</option></select>';
      $("audioSettings").append(label);
      const select = $("gfxQuality");
      select.value = gfx;
      select.onchange = () => {
        gfx = select.value;
        try {
          localStorage.setItem(GFX_KEY, gfx);
        } catch {}
        applyGfx(gfx, true);
      };
    }

    // ---- Static batching: trees and bamboo clumps become one mesh each (same look, far fewer draw calls).
    {
      const batchMat = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.82, metalness: 0.02 });
      batchMat.userData.shared = true;
      const tmp = new T.Matrix4();
      const plain = (o) =>
        o.isMesh && !o.isInstancedMesh && !o.children.length && o.visible && o.material?.userData.shared && o.material.isMeshStandardMaterial;
      // Loose static scenery straight under the scene (tiles, rocks, lotus leaves, planks), grouped in 30 m cells.
      const cells = new Map();
      for (const o of scene.children) {
        if (!plain(o)) continue;
        const key = Math.floor(o.position.x / 30) + "," + Math.floor(o.position.z / 30) + "," + o.castShadow;
        if (!cells.has(key)) cells.set(key, []);
        cells.get(key).push(o);
      }
      const batches = [...cameraOccluders.filter((g) => g.isGroup).map((g) => [g, null]), ...[...cells.values()].map((l) => [scene, l])];
      for (const [group, loose] of batches) {
        const list = loose || [];
        if (!loose) group.traverse((o) => o !== group && plain(o) && list.push(o));
        if (list.length < 3) continue;
        group.updateMatrixWorld(true);
        const inv = group.matrixWorld.clone().invert();
        let total = 0,
          shadow = false;
        const parts = list.map((o) => {
          tmp.multiplyMatrices(inv, o.matrixWorld);
          const g = (o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone()).applyMatrix4(tmp);
          total += g.attributes.position.count;
          shadow ||= o.castShadow;
          return [g, o.material.color];
        });
        const pos = new Float32Array(total * 3),
          nor = new Float32Array(total * 3),
          col = new Float32Array(total * 3);
        let off = 0;
        for (const [g, c] of parts) {
          const n = g.attributes.position.count;
          pos.set(g.attributes.position.array, off * 3);
          if (g.attributes.normal) nor.set(g.attributes.normal.array, off * 3);
          for (let i = 0; i < n; i++) col.set([c.r, c.g, c.b], (off + i) * 3);
          off += n;
          g.dispose();
        }
        const merged = new T.BufferGeometry();
        merged.setAttribute("position", new T.BufferAttribute(pos, 3));
        merged.setAttribute("normal", new T.BufferAttribute(nor, 3));
        merged.setAttribute("color", new T.BufferAttribute(col, 3));
        merged.computeBoundingSphere();
        for (const o of list) {
          o.parent.remove(o);
          o.geometry.dispose();
        }
        const m = new T.Mesh(merged, batchMat);
        m.castShadow = shadow;
        m.receiveShadow = true;
        group.add(m);
      }
    }
  }
  // Read-only diagnostics for smoke checks and future iteration.
  window.valeDeJade = {
    getState: () => ({
      daylight: environment.inspect(),
      economy: JSON.parse(JSON.stringify(JadeEconomy.current(characterStore.data.economy))),
      journey: JSON.parse(JSON.stringify(journey)),
      trial: trial ? { wave: trial.wave, remaining: enemies.filter((e) => e.event && e.alive).length } : null,
      dodgeCD,
      potionCD,
      combatTime,
      activities: activities.map((a) => ({
        kind: a.kind,
        id: a.id,
        x: a.g.position.x,
        z: a.g.position.z,
        visible: a.g.visible,
      })),
      inventory: JSON.parse(JSON.stringify(bag)),
      gearBonus: { ...gearBonus },
      inventoryOpen,
      atlasOpen,
      worldSeed: worldData.seed,
      regions: worldData.regions.map((r) => ({ id: r.id, x: r.x, z: r.z, r: r.r, tier: r.tier, name: r.name })),
      discovered: [...discovered],
      summons: summons.map((n) => ({
        kind: n.kind,
        hp: n.hp,
        max: n.max,
        life: n.life,
        x: n.g.position.x,
        z: n.g.position.z,
      })),
      running,
      menuMode,
      activeSlot,
      selectedSlot,
      slots: characterStore.data.slots.map((s) =>
        s ? { name: s.name, classId: s.classId, level: s.state.level, xp: s.state.xp } : null,
      ),
      selectedEnemy: selected?.alive ? { id: selected.id, hp: selected.hp, max: selected.max } : null,
      hp,
      mp,
      kills,
      level,
      xp,
      xpNeeded: nextXP(),
      classId,
      profileName,
      profileSaved,
      camDistance,
      camYaw,
      camPitch,
      shieldTime,
      cooldowns: [...cds],
      won,
      position: { x: player.position.x, z: player.position.z },
      enemies: enemies
        .filter((e) => e.alive && !e.dormant)
        .map((e) => ({
          id: e.id,
          x: e.g.position.x,
          z: e.g.position.z,
          hp: e.hp,
          max: e.max,
          power: e.power,
          aggro: (e.aggro || 10) * environment.cycle.aggro,
          speed: (e.speed || 2) * environment.cycle.speed,
          attackRate: environment.cycle.attackRate,
          level: e.level,
          procedural: e.procedural,
          boss: e.boss,
          type: e.type,
          name: e.name,
          screen: (() => {
            const v = e.g.position.clone();
            v.y += 1.2;
            v.project(camera);
            return { x: ((v.x + 1) * innerWidth) / 2, y: ((1 - v.y) * innerHeight) / 2 };
          })(),
        })),
      quests: { ...questStates },
      crystals: [...collected],
      region: regionName(),
      npcs: npcs.map((n) => ({ id: n.id, name: n.name, x: n.g.position.x, z: n.g.position.z })),
      drawCalls: renderer.info.render.calls,
    }),
  };
})();
