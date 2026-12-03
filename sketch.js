// 宣告 Three.js 相關的全域變數
let threeScene, threeCamera, threeRenderer; // 場景、透視攝影機、渲染器
let dirLight; // 產生柔和陰影的平行光
let waterMesh; // 柔和粉藍湖水水面網格

// 遊樂設施動態物件變數（於動畫迴圈中持續運作）
let dokinWheelGroup = null; // 北側園區：主題摩天輪轉輪
let dropTowerCarGroup = null; // 中央園區：麵包超人自由落體座艙群組（含搭乘遊客）
let carouselGroup = null; // 西側園區：吐司超人旋轉木馬轉盤
let carouselHorses = []; // 旋轉木馬上的小馬與搭乘遊客陣列
let pirateShipPivot = null; // 南側園區：咖哩海盜船擺盪樞紐群組（含船身與搭乘遊客）
let teacupBaseGroup = null; // 南側園區：旋轉咖啡杯大轉盤
let teacupPods = []; // 個別自轉的咖啡杯陣列
let miniTrainGroup = null; // 東側園區：細菌人遊園小火車
let trainAngle = 0; // 遊園小火車行駛角度

let npcs = []; // 存放所有走路與騎腳踏車的路人陣列
let heroCharacters = []; // 存放 5 位麵包超人系列主要角色（麵包超人、吐司超人、咖哩麵包超人、細菌人、紅精靈）

// 玩家角色與寵物（起司狗狗）相關變數
let playerMesh = null; // 玩家 3D 角色模型
let playerRig = null; // 儲存玩家角色的肢體關節參考（左/右手臂、左/右腿）
let petMesh = null; // 寵物「名犬起司」3D 模型
let petRig = null; // 寵物的四肢與尾巴關節參考
let playerPos = { x: 0, z: 3.5 }; // 玩家目前在板塊上的座標
let playerTargetPos = null; // 滑鼠點擊後玩家要前往的目標座標 { x, z }
let targetMarkerMesh = null; // 滑鼠點擊地面時顯示的可愛目標光圈
let playerWalkPhase = 0; // 玩家走路時手腳擺動的相位計數器

// 建築物與障礙物碰撞箱清單（支援圓柱形與矩形碰撞體）
let buildingColliders = [];

// 滑鼠射線偵測器（用來將滑鼠點擊螢幕座標轉換成 3D 地面座標）
let raycaster = null;
let pointerNDC = null;
let walkableMeshes = []; // 存放 5 座島嶼與 4 座橋樑的可點擊網格

// 攝影機控制參數（預設從右上方 45 度往下看）
let camAngleH = Math.PI / 4; // 水平旋轉角度（45度，位於右上方）
let camPitchDeg = 35; // 俯視仰角（由滑鼠游標上下移動控制，範圍 20~50 度）
let viewSize = 24; // 縮放距離參數（由滑鼠滾輪控制）
let isDragging = false; // 記錄滑鼠左鍵是否正在拖曳旋轉視角
let dragMoved = false; // 區分是「單純點擊移動角色」還是「按住拖曳旋轉視角」
let prevMouseX = 0; // 記錄上一次滑鼠 X 座標以計算旋轉量

// 定義 5 座麵包超人系列超人主題樂園浮島板塊的中心座標與尺寸
const ISLANDS = [
  { name: "中央島：麵包超人主題樂園", x: 0,   z: 0,   w: 18, d: 18 },
  { name: "西側島：吐司超人主題樂園", x: -24, z: 0,   w: 16, d: 16 },
  { name: "東側島：細菌人主題樂園",   x: 24,  z: 0,   w: 16, d: 16 },
  { name: "北側島：咖哩超人主題樂園", x: 0,   z: -24, w: 16, d: 16 },
  { name: "南側島：海盜船超人樂園",   x: 0,   z: 24,  w: 16, d: 16 }
];

// 定義 4 座完全接通各島嶼的柔和黃色欄杆橋樑（長度 8.8 穩穩銜接兩島）
const BRIDGES = [
  { x: -12.5, z: 0,     length: 8.8, width: 3.6, horizontal: true  }, // 中央 <-> 西側
  { x: 12.5,  z: 0,     length: 8.8, width: 3.6, horizontal: true  }, // 中央 <-> 東側
  { x: 0,     z: -12.5, length: 8.8, width: 3.6, horizontal: false }, // 中央 <-> 北側
  { x: 0,     z: 12.5,  length: 8.8, width: 3.6, horizontal: false }  // 中央 <-> 南側
];

// 註冊矩形碰撞體
function addBoxCollider(x, z, w, d, rotY = 0) {
  buildingColliders.push({
    type: "box",
    x,
    z,
    w,
    d,
    rotY
  });
}

// 註冊圓形碰撞體
function addCircleCollider(x, z, radius) {
  buildingColliders.push({
    type: "circle",
    x,
    z,
    radius
  });
}

// 檢查點 (px, pz) 是否與任一建築物／超人角色／障礙物發生碰撞
function collidesWithBuilding(px, pz, playerRadius = 0.52) {
  for (let i = 0; i < buildingColliders.length; i++) {
    const c = buildingColliders[i];

    if (c.type === "circle") {
      const dist = Math.hypot(px - c.x, pz - c.z);
      if (dist < c.radius + playerRadius) {
        return true;
      }
    } else if (c.type === "box") {
      const dx = px - c.x;
      const dz = pz - c.z;
      const cosA = Math.cos(-c.rotY);
      const sinA = Math.sin(-c.rotY);
      const localX = dx * cosA - dz * sinA;
      const localZ = dx * sinA + dz * cosA;

      const halfW = c.w / 2;
      const halfD = c.d / 2;
      const closestX = Math.max(-halfW, Math.min(halfW, localX));
      const closestZ = Math.max(-halfD, Math.min(halfD, localZ));

      const distX = localX - closestX;
      const distZ = localZ - closestZ;
      if (distX * distX + distZ * distZ < playerRadius * playerRadius) {
        return true;
      }
    }
  }
  return false;
}

// 若滑鼠點擊的位置剛好在建築物內，將目標點推到建築物外緣安全處
function clampTargetOutsideBuildings(tx, tz, playerRadius = 0.58) {
  let safeX = tx;
  let safeZ = tz;

  for (let step = 0; step < 12; step++) {
    if (!collidesWithBuilding(safeX, safeZ, playerRadius)) {
      return { x: safeX, z: safeZ };
    }
    const toCenterX = -safeX;
    const toCenterZ = -safeZ;
    const len = Math.hypot(toCenterX, toCenterZ) || 1;
    safeX += (toCenterX / len) * 0.25;
    safeZ += (toCenterZ / len) * 0.25;
  }

  return { x: safeX, z: safeZ };
}

// 初始化 Three.js 3D 場景的主函式
function initThreeScene() {
  buildingColliders = [];
  walkableMeshes = [];
  heroCharacters = [];

  threeScene = new THREE.Scene();
  const softCreamBg = 0xfff6d6;
  threeScene.background = new THREE.Color(softCreamBg);
  threeScene.fog = new THREE.FogExp2(softCreamBg, 0.0024);

  threeCamera = new THREE.PerspectiveCamera(45, window.innerWidth / window.innerHeight, 0.1, 1000);
  updateCameraTransform();

  threeRenderer = new THREE.WebGLRenderer({ antialias: true });
  threeRenderer.setSize(window.innerWidth, window.innerHeight);
  threeRenderer.shadowMap.enabled = true;
  threeRenderer.shadowMap.type = THREE.PCFSoftShadowMap;
  threeRenderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  threeRenderer.domElement.style.zIndex = "1";
  threeRenderer.domElement.style.position = "absolute";
  threeRenderer.domElement.style.top = "0px";
  threeRenderer.domElement.style.left = "0px";
  document.body.appendChild(threeRenderer.domElement);

  raycaster = new THREE.Raycaster();
  pointerNDC = new THREE.Vector2();

  const hemiLight = new THREE.HemisphereLight(0xfffdf2, 0xffdfa0, 0.62);
  hemiLight.position.set(0, 60, 0);
  threeScene.add(hemiLight);

  dirLight = new THREE.DirectionalLight(0xfff9e6, 0.65);
  dirLight.position.set(40, 65, 35);
  dirLight.castShadow = true;
  dirLight.shadow.mapSize.width = 2048;
  dirLight.shadow.mapSize.height = 2048;
  const d = 55;
  dirLight.shadow.camera.left = -d;
  dirLight.shadow.camera.right = d;
  dirLight.shadow.camera.top = d;
  dirLight.shadow.camera.bottom = -d;
  dirLight.shadow.camera.near = 2;
  dirLight.shadow.camera.far = 180;
  dirLight.shadow.bias = -0.0005;
  threeScene.add(dirLight);

  createWater();
  createPlatforms();
  createBridges();
  createAllIslandThemeParks();
  createAllFiveSuperheroes();
  populateProps();
  createNPCs();
  createClickTargetMarker();
}

// 建立滑鼠點擊地面時顯示的可愛目標指示光圈
function createClickTargetMarker() {
  const ringGeo = new THREE.RingGeometry(0.28, 0.48, 24);
  const ringMat = new THREE.MeshBasicMaterial({
    color: 0xff7043,
    side: THREE.DoubleSide,
    transparent: true,
    opacity: 0.85
  });
  targetMarkerMesh = new THREE.Mesh(ringGeo, ringMat);
  targetMarkerMesh.rotation.x = -Math.PI / 2;
  targetMarkerMesh.position.y = 0.03;
  targetMarkerMesh.visible = false;
  threeScene.add(targetMarkerMesh);
}

// 透過滑鼠螢幕座標偵測點擊到的 3D 地面位置，設定玩家移動目標
function setPlayerTargetFromScreenClick(screenX, screenY) {
  if (!threeCamera || !raycaster || walkableMeshes.length === 0) return;

  pointerNDC.x = (screenX / window.innerWidth) * 2 - 1;
  pointerNDC.y = -(screenY / window.innerHeight) * 2 + 1;

  raycaster.setFromCamera(pointerNDC, threeCamera);
  const intersects = raycaster.intersectObjects(walkableMeshes, false);

  if (intersects.length > 0) {
    const hitPoint = intersects[0].point;
    const adjusted = clampTargetOutsideBuildings(hitPoint.x, hitPoint.z, 0.58);
    if (isInsideWalkableBounds(adjusted.x, adjusted.z)) {
      playerTargetPos = { x: adjusted.x, z: adjusted.z };
      if (targetMarkerMesh) {
        targetMarkerMesh.position.set(adjusted.x, 0.04, adjusted.z);
        targetMarkerMesh.visible = true;
      }
    }
  }
}

// 建立柔和粉藍湖水水面
function createWater() {
  const waterGeo = new THREE.PlaneGeometry(360, 360, 32, 32);
  const waterMat = new THREE.MeshPhongMaterial({
    color: 0x7fd1ff,
    shininess: 55,
    transparent: true,
    opacity: 0.9
  });
  waterMesh = new THREE.Mesh(waterGeo, waterMat);
  waterMesh.rotation.x = -Math.PI / 2;
  waterMesh.position.y = -0.85;
  waterMesh.receiveShadow = true;
  threeScene.add(waterMesh);
}

// 動態繪製柔和「黃黑斜條紋」貼圖
function createHazardTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 64;
  const ctx = canvas.getContext("2d");

  ctx.fillStyle = "#FFE066";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.fillStyle = "#3B3B3B";
  const stripeWidth = 32;
  for (let i = -64; i < canvas.width + 64; i += stripeWidth * 2) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i + stripeWidth, 0);
    ctx.lineTo(i + stripeWidth - 32, canvas.height);
    ctx.lineTo(i - 32, canvas.height);
    ctx.closePath();
    ctx.fill();
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.ClampToEdgeWrapping;
  texture.repeat.set(4, 1);
  return texture;
}

// 建立 5 座柔和可愛馬卡龍色系浮島板塊
function createPlatforms() {
  const hazardTex = createHazardTexture();
  const sideMat = new THREE.MeshLambertMaterial({ map: hazardTex });
  const centerMat = new THREE.MeshLambertMaterial({ color: 0xffe5b4 });
  const westMat   = new THREE.MeshLambertMaterial({ color: 0xffd6e0 });
  const eastMat   = new THREE.MeshLambertMaterial({ color: 0xe3d5f7 });
  const northMat  = new THREE.MeshLambertMaterial({ color: 0xffdac1 });
  const southMat  = new THREE.MeshLambertMaterial({ color: 0xd4f0d8 });
  const bottomMat = new THREE.MeshLambertMaterial({ color: 0x5c6f7b });

  const islandTopMats = [centerMat, westMat, eastMat, northMat, southMat];

  ISLANDS.forEach((isl, index) => {
    const geo = new THREE.BoxGeometry(isl.w, 1.6, isl.d);
    const topMat = islandTopMats[index] || centerMat;
    const materials = [sideMat, sideMat, topMat, bottomMat, sideMat, sideMat];
    const mesh = new THREE.Mesh(geo, materials);
    mesh.position.set(isl.x, -0.8, isl.z);
    mesh.receiveShadow = true;
    mesh.castShadow = true;
    threeScene.add(mesh);
    walkableMeshes.push(mesh);
  });
}

// 建立連接 5 座島嶼的黃色欄杆橋樑
function createBridges() {
  const deckMat = new THREE.MeshLambertMaterial({ color: 0xe2d7cc });
  const yellowRailMat = new THREE.MeshLambertMaterial({ color: 0xffd54f });

  BRIDGES.forEach((b) => {
    const bridgeGroup = new THREE.Group();

    const deckW = b.horizontal ? b.length : b.width;
    const deckD = b.horizontal ? b.width : b.length;
    const deck = new THREE.Mesh(new THREE.BoxGeometry(deckW, 0.32, deckD), deckMat);
    deck.position.set(0, -0.04, 0);
    deck.receiveShadow = true;
    deck.castShadow = true;
    bridgeGroup.add(deck);

    const hitDeck = new THREE.Mesh(
      new THREE.BoxGeometry(deckW, 0.32, deckD),
      new THREE.MeshBasicMaterial({ visible: false })
    );
    hitDeck.position.set(b.x, -0.04, b.z);
    threeScene.add(hitDeck);
    walkableMeshes.push(hitDeck);

    const halfSpan = b.length / 2;
    const halfWidth = b.width / 2 - 0.15;
    const steps = 5;

    [-halfWidth, halfWidth].forEach((offset) => {
      const topRailGeo = b.horizontal
        ? new THREE.BoxGeometry(b.length, 0.14, 0.14)
        : new THREE.BoxGeometry(0.14, 0.14, b.length);
      const topRail = new THREE.Mesh(topRailGeo, yellowRailMat);
      topRail.position.set(b.horizontal ? 0 : offset, 0.88, b.horizontal ? offset : 0);
      topRail.castShadow = true;
      bridgeGroup.add(topRail);

      const midRailGeo = b.horizontal
        ? new THREE.BoxGeometry(b.length, 0.11, 0.11)
        : new THREE.BoxGeometry(0.11, 0.11, b.length);
      const midRail = new THREE.Mesh(midRailGeo, yellowRailMat);
      midRail.position.set(b.horizontal ? 0 : offset, 0.45, b.horizontal ? offset : 0);
      midRail.castShadow = true;
      bridgeGroup.add(midRail);

      for (let i = 0; i <= steps; i++) {
        const t = -halfSpan + 0.35 + ((b.length - 0.7) * i) / steps;
        const post = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.96, 8), yellowRailMat);
        post.position.set(b.horizontal ? t : offset, 0.45, b.horizontal ? offset : t);
        post.castShadow = true;
        bridgeGroup.add(post);
      }
    });

    bridgeGroup.position.set(b.x, 0, b.z);
    threeScene.add(bridgeGroup);
  });
}

// 輔助函式：建立麵包超人主題樂園入口拱門（含兩側拱門柱碰撞體）
function createThemeParkArch(x, y, z, pillarColor, beamColor, emblemColor, rotY = 0) {
  const arch = new THREE.Group();
  const pMat = new THREE.MeshLambertMaterial({ color: pillarColor });
  const bMat = new THREE.MeshLambertMaterial({ color: beamColor });
  const eMat = new THREE.MeshLambertMaterial({ color: emblemColor });

  [-1.7, 1.7].forEach((px) => {
    const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.24, 2.7, 12), pMat);
    pillar.position.set(px, 1.35, 0);
    pillar.castShadow = true;
    arch.add(pillar);

    const wx = x + px * Math.cos(rotY);
    const wz = z - px * Math.sin(rotY);
    addCircleCollider(wx, wz, 0.28);
  });

  const beam = new THREE.Mesh(new THREE.BoxGeometry(4.1, 0.5, 0.45), bMat);
  beam.position.set(0, 2.8, 0);
  beam.castShadow = true;
  arch.add(beam);

  const emblem = new THREE.Mesh(new THREE.SphereGeometry(0.45, 14, 14), eMat);
  emblem.position.set(0, 3.35, 0);
  emblem.castShadow = true;
  arch.add(emblem);

  arch.position.set(x, y, z);
  arch.rotation.y = rotY;
  threeScene.add(arch);
}

// 輔助函式：建立坐在遊樂設施上的迷你遊客
function createSeatedRider(shirtColor, skinColor = 0xffd2b3, scale = 0.65) {
  const rider = new THREE.Group();
  rider.scale.setScalar(scale);

  const skinMat = new THREE.MeshLambertMaterial({ color: skinColor });
  const shirtMat = new THREE.MeshLambertMaterial({ color: shirtColor });

  const body = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.21, 0.48, 10), shirtMat);
  body.position.y = 0.24;
  body.castShadow = true;
  rider.add(body);

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.2, 12, 12), skinMat);
  head.position.y = 0.65;
  head.castShadow = true;
  rider.add(head);

  [-1, 1].forEach((s) => {
    const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.05, 0.34, 8), shirtMat);
    arm.position.set(s * 0.24, 0.32, 0.08);
    arm.rotation.x = -0.6;
    arm.castShadow = true;
    rider.add(arm);
  });

  return rider;
}

// 更新 5 個集章點在 3D 場景中的外觀（未集章：空心橘色圓圈；已集章：實心橘色圓圈）
function updateStampMarkersVisual(stampedMap) {
  heroCharacters.forEach((hero) => {
    const isStamped = Boolean(stampedMap && stampedMap[hero.id]);
    if (hero.hollowRing && hero.solidCircle) {
      hero.hollowRing.visible = !isStamped;
      hero.solidCircle.visible = isStamped;
    }
  });
}

// 建立 5 位麵包超人系列主要角色（麵包超人、吐司超人、咖哩麵包超人、細菌人、紅精靈）與 5 個集章點
function createAllFiveSuperheroes() {
  const configs = [
    { id: "anpanman",    name: "麵包超人",     x: 0,     z: -1.6,  rotY: 0 },
    { id: "shokupanman", name: "吐司超人",     x: -21.5, z: -1.8,  rotY: Math.PI / 4 },
    { id: "currypanman", name: "咖哩麵包超人", x: 0,     z: -23.5, rotY: 0 },
    { id: "baikinman",   name: "細菌人",       x: 21.5,  z: -1.8,  rotY: -Math.PI / 4 },
    { id: "dokinchan",   name: "紅精靈",       x: 0,     z: 21.2,  rotY: Math.PI }
  ];

  const orangeColor = 0xff8a3d;

  configs.forEach((cfg) => {
    const heroGroup = buildSuperhero3DMesh(cfg.id);
    heroGroup.position.set(cfg.x, 0, cfg.z);
    heroGroup.rotation.y = cfg.rotY;
    threeScene.add(heroGroup);

    // 集章點 1：尚未集章時的「空心橘色圓圈」
    const hollowRing = new THREE.Mesh(
      new THREE.RingGeometry(0.68, 0.88, 28),
      new THREE.MeshBasicMaterial({
        color: orangeColor,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.9
      })
    );
    hollowRing.rotation.x = -Math.PI / 2;
    hollowRing.position.set(cfg.x, 0.03, cfg.z);
    threeScene.add(hollowRing);

    // 集章點 2：完成 3 題集章後的「實心橘色圓圈」
    const solidCircle = new THREE.Mesh(
      new THREE.CircleGeometry(0.86, 28),
      new THREE.MeshBasicMaterial({
        color: orangeColor,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.88
      })
    );
    solidCircle.rotation.x = -Math.PI / 2;
    solidCircle.position.set(cfg.x, 0.032, cfg.z);
    solidCircle.visible = false;
    threeScene.add(solidCircle);

    addCircleCollider(cfg.x, cfg.z, 0.55);

    heroCharacters.push({
      id: cfg.id,
      name: cfg.name,
      x: cfg.x,
      z: cfg.z,
      mesh: heroGroup,
      hollowRing: hollowRing,
      solidCircle: solidCircle,
      phase: Math.random() * Math.PI * 2
    });
  });
}

// 依據超人角色 ID 組裝專屬造型 3D 模型
function buildSuperhero3DMesh(heroId) {
  const root = new THREE.Group();
  root.scale.setScalar(1.18);

  const eyeMat = new THREE.MeshBasicMaterial({ color: 0x222222 });
  const redMat = new THREE.MeshLambertMaterial({ color: 0xf07b7e });
  const goldMat = new THREE.MeshLambertMaterial({ color: 0xffe066 });
  const whiteMat = new THREE.MeshLambertMaterial({ color: 0xffffff });

  let suitColor = 0xf07b7e;
  let capeColor = 0xd4944a;
  let gloveColor = 0xffe066;
  let bootColor = 0xffe066;

  if (heroId === "shokupanman") {
    suitColor = 0xf8f9fa;
    capeColor = 0xffca28;
    gloveColor = 0xffffff;
    bootColor = 0xffca28;
  } else if (heroId === "currypanman") {
    suitColor = 0xff8a3d;
    capeColor = 0xffe066;
    gloveColor = 0xffe066;
    bootColor = 0xf07b7e;
  } else if (heroId === "baikinman") {
    suitColor = 0x373447;
    capeColor = 0x8e6ec8;
    gloveColor = 0x8e6ec8;
    bootColor = 0x8e6ec8;
  } else if (heroId === "dokinchan") {
    suitColor = 0xf48fb1;
    capeColor = 0xff8a80;
    gloveColor = 0xffffff;
    bootColor = 0xff8a80;
  }

  const suitMat = new THREE.MeshLambertMaterial({ color: suitColor });
  const capeMat = new THREE.MeshLambertMaterial({ color: capeColor, side: THREE.DoubleSide });
  const gloveMat = new THREE.MeshLambertMaterial({ color: gloveColor });
  const bootMat = new THREE.MeshLambertMaterial({ color: bootColor });

  const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.25, 0.62, 12), suitMat);
  torso.position.y = 0.88;
  torso.castShadow = true;
  root.add(torso);

  const belt = new THREE.Mesh(new THREE.CylinderGeometry(0.255, 0.255, 0.09, 12), goldMat);
  belt.position.y = 0.64;
  root.add(belt);

  if (heroId !== "baikinman" && heroId !== "dokinchan") {
    const cape = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.68, 0.05), capeMat);
    cape.position.set(0, 0.86, -0.25);
    cape.rotation.x = 0.22;
    cape.castShadow = true;
    root.add(cape);
  } else if (heroId === "baikinman") {
    [-0.22, 0.22].forEach((wx) => {
      const wing = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.26, 0.04), capeMat);
      wing.position.set(wx, 0.96, -0.24);
      wing.rotation.y = wx > 0 ? -0.35 : 0.35;
      root.add(wing);
    });
  }

  [-0.31, 0.31].forEach((ax) => {
    const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.055, 0.44, 8), suitMat);
    arm.position.set(ax, 0.92, 0.04);
    arm.rotation.z = ax > 0 ? -0.25 : 0.25;
    arm.castShadow = true;
    root.add(arm);

    const glove = new THREE.Mesh(new THREE.SphereGeometry(0.08, 10, 10), gloveMat);
    glove.position.set(ax * 1.15, 0.68, 0.06);
    root.add(glove);
  });

  [-0.12, 0.12].forEach((lx) => {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.065, 0.45, 8), suitMat);
    leg.position.set(lx, 0.36, 0);
    leg.castShadow = true;
    root.add(leg);

    const boot = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.12, 0.25), bootMat);
    boot.position.set(lx, 0.08, 0.04);
    boot.castShadow = true;
    root.add(boot);
  });

  const headGroup = new THREE.Group();
  headGroup.position.set(0, 1.48, 0);

  if (heroId === "anpanman") {
    const breadMat = new THREE.MeshLambertMaterial({ color: 0xf0b286 });
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.32, 16, 16), breadMat);
    head.castShadow = true;
    headGroup.add(head);

    const nose = new THREE.Mesh(new THREE.SphereGeometry(0.085, 12, 12), redMat);
    nose.position.set(0, -0.01, 0.31);
    headGroup.add(nose);

    [-0.14, 0.14].forEach((cx) => {
      const cheek = new THREE.Mesh(new THREE.SphereGeometry(0.075, 12, 12), redMat);
      cheek.position.set(cx, -0.04, 0.27);
      headGroup.add(cheek);
    });

    [-0.09, 0.09].forEach((ex) => {
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.032, 8, 8), eyeMat);
      eye.position.set(ex, 0.09, 0.29);
      headGroup.add(eye);
    });
  } else if (heroId === "shokupanman") {
    const crustMat = new THREE.MeshLambertMaterial({ color: 0xd4944a });
    const crumbMat = new THREE.MeshLambertMaterial({ color: 0xfffdf7 });

    const crust = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.56, 0.32), crustMat);
    crust.castShadow = true;
    headGroup.add(crust);

    const face = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.46, 0.35), crumbMat);
    headGroup.add(face);

    const nose = new THREE.Mesh(new THREE.SphereGeometry(0.055, 10, 10), crustMat);
    nose.position.set(0, 0, 0.19);
    headGroup.add(nose);

    [-0.11, 0.11].forEach((ex) => {
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.03, 8, 8), eyeMat);
      eye.position.set(ex, 0.08, 0.18);
      headGroup.add(eye);
    });
  } else if (heroId === "currypanman") {
    const curryMat = new THREE.MeshLambertMaterial({ color: 0xe6a145 });
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.32, 16, 16), curryMat);
    head.scale.set(1.28, 0.92, 0.92);
    head.castShadow = true;
    headGroup.add(head);

    const nose = new THREE.Mesh(new THREE.SphereGeometry(0.065, 10, 10), new THREE.MeshLambertMaterial({ color: 0xd97724 }));
    nose.position.set(0, 0.01, 0.29);
    headGroup.add(nose);

    const mouth = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.06, 0.06), redMat);
    mouth.position.set(0, -0.1, 0.27);
    headGroup.add(mouth);

    [-0.12, 0.12].forEach((ex) => {
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.032, 8, 8), eyeMat);
      eye.position.set(ex, 0.09, 0.26);
      headGroup.add(eye);
    });
  } else if (heroId === "baikinman") {
    const purpleMat = new THREE.MeshLambertMaterial({ color: 0x7b52ab });
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.31, 16, 16), purpleMat);
    head.castShadow = true;
    headGroup.add(head);

    [-0.14, 0.14].forEach((hx) => {
      const horn = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.035, 0.25, 8), purpleMat);
      horn.position.set(hx, 0.34, 0);
      horn.rotation.z = hx > 0 ? -0.35 : 0.35;
      headGroup.add(horn);

      const ball = new THREE.Mesh(new THREE.SphereGeometry(0.055, 8, 8), purpleMat);
      ball.position.set(hx * 1.4, 0.45, 0);
      headGroup.add(ball);
    });

    const nose = new THREE.Mesh(new THREE.SphereGeometry(0.065, 10, 10), new THREE.MeshLambertMaterial({ color: 0xa589d6 }));
    nose.position.set(0, 0.02, 0.3);
    headGroup.add(nose);

    const grin = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.09, 0.06), whiteMat);
    grin.position.set(0, -0.1, 0.27);
    headGroup.add(grin);

    [-0.1, 0.1].forEach((ex) => {
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.045, 8, 8), whiteMat);
      eye.position.set(ex, 0.11, 0.27);
      headGroup.add(eye);
    });
  } else if (heroId === "dokinchan") {
    const dokinSkinMat = new THREE.MeshLambertMaterial({ color: 0xffd2b3 });
    const dokinHairMat = new THREE.MeshLambertMaterial({ color: 0xff7043 });

    const head = new THREE.Mesh(new THREE.SphereGeometry(0.29, 16, 16), dokinSkinMat);
    head.castShadow = true;
    headGroup.add(head);

    const cap = new THREE.Mesh(
      new THREE.SphereGeometry(0.3, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.48),
      dokinHairMat
    );
    cap.position.y = 0.03;
    headGroup.add(cap);

    const horn = new THREE.Mesh(new THREE.ConeGeometry(0.065, 0.28, 10), dokinHairMat);
    horn.position.set(0, 0.38, 0);
    headGroup.add(horn);

    [-0.11, 0.11].forEach((cx) => {
      const cheek = new THREE.Mesh(new THREE.SphereGeometry(0.048, 8, 8), redMat);
      cheek.position.set(cx, -0.04, 0.25);
      headGroup.add(cheek);
    });

    [-0.085, 0.085].forEach((ex) => {
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.034, 8, 8), eyeMat);
      eye.position.set(ex, 0.05, 0.27);
      headGroup.add(eye);
    });
  }

  root.add(headGroup);
  return root;
}

// 檢查玩家目前是否靠近任一位超人（回傳該超人物件，若無則回傳 null）
function getNearbySuperhero(px, pz, triggerDistance = 2.35) {
  for (let i = 0; i < heroCharacters.length; i++) {
    const hero = heroCharacters[i];
    const dist = Math.hypot(px - hero.x, pz - hero.z);
    if (dist <= triggerDistance) {
      return hero;
    }
  }
  return null;
}

// 在每一座島嶼建立麵包超人系列主題樂園設施、主題拱門與搭乘遊客
function createAllIslandThemeParks() {
  const goldTrimMat = new THREE.MeshLambertMaterial({ color: 0xffd54f });
  const heroRedMat  = new THREE.MeshLambertMaterial({ color: 0xf07b7e });
  const heroYellowMat = new THREE.MeshLambertMaterial({ color: 0xffe066 });

  createThemeParkArch(0, 0, 6.2, 0xf07b7e, 0xffe066, 0xf4ae78, 0);

  const anpanTower = new THREE.Group();
  const towerBodyMat = new THREE.MeshLambertMaterial({ color: 0xffe699 });

  const towerBase = new THREE.Mesh(new THREE.BoxGeometry(2.6, 1.4, 2.6), heroRedMat);
  towerBase.position.y = 0.7;
  towerBase.castShadow = true;
  towerBase.receiveShadow = true;
  anpanTower.add(towerBase);

  for (let i = 0; i < 6; i++) {
    const segMat = i % 2 === 0 ? towerBodyMat : heroRedMat;
    const seg = new THREE.Mesh(new THREE.CylinderGeometry(0.85, 0.9, 1.15, 16), segMat);
    seg.position.y = 1.9 + i * 1.15;
    seg.castShadow = true;
    anpanTower.add(seg);
  }

  const topBreadHead = new THREE.Mesh(
    new THREE.SphereGeometry(1.15, 16, 16),
    new THREE.MeshLambertMaterial({ color: 0xf0b286 })
  );
  topBreadHead.position.y = 9.3;
  topBreadHead.castShadow = true;
  anpanTower.add(topBreadHead);

  const topNose = new THREE.Mesh(new THREE.SphereGeometry(0.28, 12, 12), heroRedMat);
  topNose.position.set(0, 9.3, 1.12);
  anpanTower.add(topNose);
  [-0.45, 0.45].forEach((cx) => {
    const cheek = new THREE.Mesh(new THREE.SphereGeometry(0.24, 12, 12), heroRedMat);
    cheek.position.set(cx, 9.18, 0.98);
    anpanTower.add(cheek);
  });

  dropTowerCarGroup = new THREE.Group();
  const carRing = new THREE.Mesh(new THREE.CylinderGeometry(1.48, 1.48, 0.42, 16), heroYellowMat);
  carRing.castShadow = true;
  dropTowerCarGroup.add(carRing);

  const riderShirts = [0xff8a80, 0x80d8ff, 0xa5d6a7, 0xce93d8];
  for (let r = 0; r < 4; r++) {
    const ang = (r / 4) * Math.PI * 2 + Math.PI / 4;
    const rider = createSeatedRider(riderShirts[r], 0xffd2b3, 0.55);
    rider.position.set(Math.cos(ang) * 1.25, 0.2, Math.sin(ang) * 1.25);
    rider.rotation.y = -ang + Math.PI / 2;
    dropTowerCarGroup.add(rider);
  }
  dropTowerCarGroup.position.y = 5.5;
  anpanTower.add(dropTowerCarGroup);

  anpanTower.position.set(2.2, 0, -5.2);
  threeScene.add(anpanTower);
  addBoxCollider(2.2, -5.2, 2.7, 2.7, 0);

  const bakeryFactory = new THREE.Group();
  const wallMat = new THREE.MeshLambertMaterial({ color: 0xffe8c2 });
  const factoryBody = new THREE.Mesh(new THREE.BoxGeometry(2.8, 2.0, 2.4), wallMat);
  factoryBody.position.y = 1.0;
  factoryBody.castShadow = true;
  factoryBody.receiveShadow = true;
  bakeryFactory.add(factoryBody);

  const factoryRoof = new THREE.Mesh(new THREE.ConeGeometry(2.2, 1.2, 4), heroRedMat);
  factoryRoof.position.y = 2.6;
  factoryRoof.rotation.y = Math.PI / 4;
  factoryRoof.castShadow = true;
  bakeryFactory.add(factoryRoof);

  const bakeryChimney = new THREE.Mesh(
    new THREE.CylinderGeometry(0.25, 0.3, 1.5, 10),
    new THREE.MeshLambertMaterial({ color: 0x9c7a65 })
  );
  bakeryChimney.position.set(0.8, 2.8, -0.4);
  bakeryChimney.castShadow = true;
  bakeryFactory.add(bakeryChimney);

  bakeryFactory.position.set(-4.2, 0, -4.8);
  threeScene.add(bakeryFactory);
  addBoxCollider(-4.2, -4.8, 2.9, 2.5, 0);

  createThemeParkArch(-18.6, 0, 0, 0xd99b52, 0xffe082, 0xfff8e1, Math.PI / 2);

  const toastCastle = new THREE.Group();
  const toastCrustMat = new THREE.MeshLambertMaterial({ color: 0xd4944a });
  const toastCrumbMat = new THREE.MeshLambertMaterial({ color: 0xfff6e0 });

  const castleBase = new THREE.Mesh(new THREE.BoxGeometry(4.0, 2.4, 2.6), toastCrumbMat);
  castleBase.position.y = 1.2;
  castleBase.castShadow = true;
  castleBase.receiveShadow = true;
  toastCastle.add(castleBase);

  const castleCrustTop = new THREE.Mesh(new THREE.CylinderGeometry(2.05, 2.05, 2.65, 16), toastCrustMat);
  castleCrustTop.rotation.x = Math.PI / 2;
  castleCrustTop.position.y = 2.4;
  castleCrustTop.castShadow = true;
  toastCastle.add(castleCrustTop);

  [-2.3, 2.3].forEach((tx) => {
    const tower = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.5, 3.2, 12), toastCrustMat);
    tower.position.set(tx, 1.6, 0.3);
    tower.castShadow = true;
    toastCastle.add(tower);

    const roof = new THREE.Mesh(new THREE.ConeGeometry(0.65, 0.9, 12), heroRedMat);
    roof.position.set(tx, 3.6, 0.3);
    roof.castShadow = true;
    toastCastle.add(roof);
  });

  toastCastle.position.set(-24, 0, -4.8);
  threeScene.add(toastCastle);
  addBoxCollider(-24, -4.8, 5.2, 2.8, 0);

  carouselGroup = new THREE.Group();
  const carouselBaseMat = new THREE.MeshLambertMaterial({ color: 0xf48fb1 });
  const carouselRoofMat = new THREE.MeshLambertMaterial({ color: 0xffd54f });

  const cBase = new THREE.Mesh(new THREE.CylinderGeometry(2.1, 2.3, 0.35, 16), carouselBaseMat);
  cBase.position.y = 0.18;
  cBase.castShadow = true;
  cBase.receiveShadow = true;
  carouselGroup.add(cBase);

  const centerPole = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.35, 2.6, 12), goldTrimMat);
  centerPole.position.y = 1.5;
  centerPole.castShadow = true;
  carouselGroup.add(centerPole);

  const cRoof = new THREE.Mesh(new THREE.ConeGeometry(2.35, 1.1, 16), carouselRoofMat);
  cRoof.position.y = 3.25;
  cRoof.castShadow = true;
  carouselGroup.add(cRoof);

  const horseColors = [0xffffff, 0xffccbc, 0xb3e5fc, 0xe1bee7, 0xc8e6c9, 0xfff9c4];
  const carouselRiderShirts = [0xff8a80, 0x81d4fa, 0xffe082, 0xce93d8, 0xa5d6a7, 0xffab91];

  for (let i = 0; i < 6; i++) {
    const ang = (i / 6) * Math.PI * 2;
    const hx = Math.cos(ang) * 1.45;
    const hz = Math.sin(ang) * 1.45;

    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 2.5, 8), goldTrimMat);
    pole.position.set(hx, 1.5, hz);
    carouselGroup.add(pole);

    const horseUnit = new THREE.Group();
    horseUnit.position.set(hx, 1.15, hz);
    horseUnit.rotation.y = -ang;

    const horse = new THREE.Mesh(
      new THREE.BoxGeometry(0.32, 0.36, 0.62),
      new THREE.MeshLambertMaterial({ color: horseColors[i] })
    );
    horse.castShadow = true;
    horseUnit.add(horse);

    const rider = createSeatedRider(carouselRiderShirts[i], 0xffd2b3, 0.52);
    rider.position.set(0, 0.18, 0);
    horseUnit.add(rider);

    carouselGroup.add(horseUnit);
    carouselHorses.push({ mesh: horseUnit, baseY: 1.15, phase: i * 1.05 });
  }

  carouselGroup.position.set(-24, 0, 3.4);
  threeScene.add(carouselGroup);
  addCircleCollider(-24, 3.4, 2.25);

  createThemeParkArch(18.6, 0, 0, 0x8e6ec8, 0xc5b3e6, 0xa589d6, -Math.PI / 2);

  const baikinBase = new THREE.Group();
  const baikinPurpleMat = new THREE.MeshLambertMaterial({ color: 0x7b52ab });
  const baikinSoftPurple = new THREE.MeshLambertMaterial({ color: 0xa589d6 });

  const ufoBase = new THREE.Mesh(new THREE.CylinderGeometry(2.6, 3.0, 0.8, 16), baikinPurpleMat);
  ufoBase.position.y = 0.4;
  ufoBase.castShadow = true;
  ufoBase.receiveShadow = true;
  baikinBase.add(ufoBase);

  const ufoDome = new THREE.Mesh(
    new THREE.SphereGeometry(2.1, 16, 12, 0, Math.PI * 2, 0, Math.PI / 2),
    baikinSoftPurple
  );
  ufoDome.position.y = 0.8;
  ufoDome.castShadow = true;
  baikinBase.add(ufoDome);

  [-0.85, 0.85].forEach((hx) => {
    const horn = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.16, 1.3, 8), baikinPurpleMat);
    horn.position.set(hx, 2.9, 0);
    horn.rotation.z = hx > 0 ? -0.35 : 0.35;
    horn.castShadow = true;
    baikinBase.add(horn);

    const tip = new THREE.Mesh(new THREE.SphereGeometry(0.22, 10, 10), baikinSoftPurple);
    tip.position.set(hx * 1.25, 3.5, 0);
    baikinBase.add(tip);
  });

  baikinBase.position.set(24, 0, -4.6);
  threeScene.add(baikinBase);
  addCircleCollider(24, -4.6, 2.85);

  const trackRing = new THREE.Mesh(
    new THREE.RingGeometry(2.3, 2.75, 28),
    new THREE.MeshLambertMaterial({ color: 0x8e6ec8, side: THREE.DoubleSide })
  );
  trackRing.rotation.x = -Math.PI / 2;
  trackRing.position.set(24, 0.02, 3.0);
  trackRing.receiveShadow = true;
  threeScene.add(trackRing);

  miniTrainGroup = new THREE.Group();
  const engineBody = new THREE.Mesh(
    new THREE.BoxGeometry(0.65, 0.55, 0.95),
    new THREE.MeshLambertMaterial({ color: 0x9575cd })
  );
  engineBody.position.set(0, 0.35, 0);
  engineBody.castShadow = true;
  miniTrainGroup.add(engineBody);

  const trainChimney = new THREE.Mesh(
    new THREE.CylinderGeometry(0.1, 0.12, 0.35, 10),
    new THREE.MeshLambertMaterial({ color: 0x455a64 })
  );
  trainChimney.position.set(0, 0.72, 0.28);
  trainChimney.castShadow = true;
  miniTrainGroup.add(trainChimney);

  const coachBody = new THREE.Mesh(
    new THREE.BoxGeometry(0.6, 0.45, 0.85),
    new THREE.MeshLambertMaterial({ color: 0x80deea })
  );
  coachBody.position.set(0, 0.3, -1.05);
  coachBody.castShadow = true;
  miniTrainGroup.add(coachBody);

  miniTrainGroup.position.set(24, 0, 3.0);
  threeScene.add(miniTrainGroup);

  createThemeParkArch(0, 0, -18.6, 0xff9e80, 0xffe082, 0xf5c26b, 0);

  const dokinPark = new THREE.Group();
  const dokinPinkMat = new THREE.MeshLambertMaterial({ color: 0xf48fb1 });
  const dokinOrangeMat = new THREE.MeshLambertMaterial({ color: 0xff9e80 });
  const wheelRimMat = new THREE.MeshLambertMaterial({ color: 0xf06292 });
  const wheelSpokeMat = new THREE.MeshLambertMaterial({ color: 0x90a4ae });
  const cabinMat = new THREE.MeshLambertMaterial({ color: 0xffe082 });

  const mallBuilding = new THREE.Mesh(new THREE.BoxGeometry(4.8, 2.1, 2.8), dokinPinkMat);
  mallBuilding.position.set(0, 1.05, 0);
  mallBuilding.castShadow = true;
  mallBuilding.receiveShadow = true;
  dokinPark.add(mallBuilding);

  const mallBanner = new THREE.Mesh(new THREE.BoxGeometry(4.9, 0.35, 2.9), dokinOrangeMat);
  mallBanner.position.set(0, 2.15, 0);
  mallBanner.castShadow = true;
  dokinPark.add(mallBanner);

  const wheelCenterY = 4.3;
  [-0.85, 0.85].forEach((sx) => {
    const legA = new THREE.Mesh(new THREE.BoxGeometry(0.14, 2.5, 0.14), wheelSpokeMat);
    legA.position.set(sx, 3.15, 0.65);
    legA.rotation.x = -0.35;
    legA.castShadow = true;
    dokinPark.add(legA);

    const legB = new THREE.Mesh(new THREE.BoxGeometry(0.14, 2.5, 0.14), wheelSpokeMat);
    legB.position.set(sx, 3.15, -0.65);
    legB.rotation.x = 0.35;
    legB.castShadow = true;
    dokinPark.add(legB);
  });

  dokinWheelGroup = new THREE.Group();
  dokinWheelGroup.position.set(0, wheelCenterY, 0);

  const outerRing = new THREE.Mesh(new THREE.TorusGeometry(2.05, 0.08, 10, 28), wheelRimMat);
  outerRing.rotation.y = Math.PI / 2;
  outerRing.castShadow = true;
  dokinWheelGroup.add(outerRing);

  const innerRing = new THREE.Mesh(new THREE.TorusGeometry(1.15, 0.05, 8, 24), wheelSpokeMat);
  innerRing.rotation.y = Math.PI / 2;
  dokinWheelGroup.add(innerRing);

  const numCabins = 8;
  for (let i = 0; i < numCabins; i++) {
    const angle = (i / numCabins) * Math.PI * 2;
    const cy = Math.cos(angle) * 2.05;
    const cz = Math.sin(angle) * 2.05;

    const spoke = new THREE.Mesh(new THREE.BoxGeometry(0.06, 4.1, 0.06), wheelSpokeMat);
    spoke.rotation.x = angle;
    dokinWheelGroup.add(spoke);

    const cabin = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.42, 0.45), cabinMat);
    cabin.position.set(0, cy, cz);
    cabin.castShadow = true;
    dokinWheelGroup.add(cabin);
  }

  dokinPark.add(dokinWheelGroup);
  dokinPark.position.set(0, 0, -28.4);
  threeScene.add(dokinPark);
  addBoxCollider(0, -28.4, 5.0, 3.0, 0);

  createThemeParkArch(0, 0, 18.6, 0xff9e80, 0xa5d6a7, 0xffe082, 0);

  const pirateShipStand = new THREE.Group();
  const standMat = new THREE.MeshLambertMaterial({ color: 0x795548 });
  const curryHullMat = new THREE.MeshLambertMaterial({ color: 0xff9843 });
  const sailMat = new THREE.MeshLambertMaterial({ color: 0xfff9e6 });

  [-1.35, 1.35].forEach((sx) => {
    const postA = new THREE.Mesh(new THREE.BoxGeometry(0.16, 2.8, 0.16), standMat);
    postA.position.set(sx, 1.4, 0.45);
    postA.rotation.x = -0.25;
    postA.castShadow = true;
    pirateShipStand.add(postA);

    const postB = new THREE.Mesh(new THREE.BoxGeometry(0.16, 2.8, 0.16), standMat);
    postB.position.set(sx, 1.4, -0.45);
    postB.rotation.x = 0.25;
    postB.castShadow = true;
    pirateShipStand.add(postB);
  });

  const topAxle = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 2.9, 12), standMat);
  topAxle.position.set(0, 2.65, 0);
  topAxle.rotation.z = Math.PI / 2;
  topAxle.castShadow = true;
  pirateShipStand.add(topAxle);

  pirateShipPivot = new THREE.Group();
  pirateShipPivot.position.set(0, 2.65, 0);

  const armBar = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 1.55, 10), standMat);
  armBar.position.set(0, -0.78, 0);
  armBar.castShadow = true;
  pirateShipPivot.add(armBar);

  const shipHull = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.65, 2.5), curryHullMat);
  shipHull.position.set(0, -1.65, 0);
  shipHull.castShadow = true;
  shipHull.receiveShadow = true;
  pirateShipPivot.add(shipHull);

  const bow = new THREE.Mesh(new THREE.ConeGeometry(0.65, 0.85, 4), curryHullMat);
  bow.position.set(0, -1.65, 1.55);
  bow.rotation.x = Math.PI / 2;
  bow.rotation.y = Math.PI / 4;
  bow.castShadow = true;
  pirateShipPivot.add(bow);

  const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 1.2, 8), standMat);
  mast.position.set(0, -0.8, 0);
  pirateShipPivot.add(mast);

  const sail = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.75, 1.0), sailMat);
  sail.position.set(0, -0.85, 0);
  sail.castShadow = true;
  pirateShipPivot.add(sail);

  const shipRiderShirts = [0xff8a80, 0x80d8ff, 0xffe082];
  [-0.7, 0, 0.7].forEach((rz, idx) => {
    const rider = createSeatedRider(shipRiderShirts[idx], 0xffd2b3, 0.55);
    rider.position.set(0, -1.32, rz);
    pirateShipPivot.add(rider);
  });

  pirateShipStand.add(pirateShipPivot);
  pirateShipStand.position.set(-3.8, 0, 23.6);
  threeScene.add(pirateShipStand);
  addBoxCollider(-3.8, 23.6, 2.9, 2.2, 0);

  teacupBaseGroup = new THREE.Group();
  const platterMat = new THREE.MeshLambertMaterial({ color: 0x8ce2f0 });
  const platter = new THREE.Mesh(new THREE.CylinderGeometry(2.4, 2.55, 0.22, 24), platterMat);
  platter.position.y = 0.11;
  platter.receiveShadow = true;
  platter.castShadow = true;
  teacupBaseGroup.add(platter);

  const teapotBody = new THREE.Mesh(
    new THREE.SphereGeometry(0.58, 16, 16),
    new THREE.MeshLambertMaterial({ color: 0xff9e80 })
  );
  teapotBody.position.y = 0.72;
  teapotBody.castShadow = true;
  teacupBaseGroup.add(teapotBody);

  const cupColors = [0xff8a80, 0xffe082, 0xa5d6a7, 0xce93d8];
  for (let i = 0; i < 4; i++) {
    const ang = (i / 4) * Math.PI * 2;
    const cupGroup = new THREE.Group();
    cupGroup.position.set(Math.cos(ang) * 1.45, 0.22, Math.sin(ang) * 1.45);

    const cup = new THREE.Mesh(
      new THREE.CylinderGeometry(0.55, 0.36, 0.55, 16),
      new THREE.MeshLambertMaterial({ color: cupColors[i] })
    );
    cup.position.y = 0.28;
    cup.castShadow = true;
    cupGroup.add(cup);

    teacupBaseGroup.add(cupGroup);
    teacupPods.push(cupGroup);
  }

  teacupBaseGroup.position.set(3.4, 0, 24.8);
  threeScene.add(teacupBaseGroup);
  addCircleCollider(3.4, 24.8, 2.45);
}

// 建立一棵柔和可愛的多邊形樹（含樹幹碰撞體）
function createPolyTree(x, z, isPurple = false) {
  const treeGroup = new THREE.Group();

  const trunkMat = new THREE.MeshLambertMaterial({ color: 0x8d6e63 });
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.3, 1.7, 8), trunkMat);
  trunk.position.y = 0.85;
  trunk.castShadow = true;
  trunk.receiveShadow = true;
  treeGroup.add(trunk);

  const leafColors = isPurple
    ? [0xc59be0, 0xd8b8ed, 0xb384d4]
    : [0x7cc97e, 0x99db9b, 0x66ba68];

  const crownSpecs = [
    { r: 1.1,  x: 0,     y: 2.2, z: 0,    color: leafColors[0] },
    { r: 0.82, x: 0.62,  y: 1.9, z: 0.32, color: leafColors[1] },
    { r: 0.66, x: -0.58, y: 2.0, z: -0.3, color: leafColors[2] }
  ];

  crownSpecs.forEach((c) => {
    const geo = new THREE.IcosahedronGeometry(c.r, 0);
    const mat = new THREE.MeshLambertMaterial({ color: c.color, flatShading: true });
    const polySphere = new THREE.Mesh(geo, mat);
    polySphere.position.set(c.x, c.y, c.z);
    polySphere.rotation.set(Math.random(), Math.random(), 0);
    polySphere.castShadow = true;
    polySphere.receiveShadow = true;
    treeGroup.add(polySphere);
  });

  treeGroup.position.set(x, 0, z);
  threeScene.add(treeGroup);
  addCircleCollider(x, z, 0.38);
}

// 建立可愛小花叢裝飾
function createFlowerPatch(x, z) {
  const patch = new THREE.Group();
  const petalColors = [0xff8a80, 0xffe082, 0xf48fb1, 0x80d8ff];
  const offsets = [
    { x: 0, z: 0 },
    { x: 0.28, z: 0.15 },
    { x: -0.24, z: 0.22 },
    { x: 0.12, z: -0.26 }
  ];

  offsets.forEach((o, idx) => {
    const flower = new THREE.Mesh(
      new THREE.SphereGeometry(0.14, 10, 10),
      new THREE.MeshLambertMaterial({ color: petalColors[idx % petalColors.length] })
    );
    flower.scale.set(1, 0.65, 1);
    flower.position.set(o.x, 0.08, o.z);
    flower.castShadow = true;
    patch.add(flower);
  });

  patch.position.set(x, 0, z);
  threeScene.add(patch);
}

// 建立彩色氣球束裝飾（含底座碰撞體）
function createBalloonCluster(x, z) {
  const cluster = new THREE.Group();
  const poleMat = new THREE.MeshLambertMaterial({ color: 0xffffff });
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 2.2, 8), poleMat);
  pole.position.y = 1.1;
  cluster.add(pole);

  const colors = [0xff8a80, 0xffe082, 0x80d8ff];
  const offsets = [
    { x: 0, y: 2.45, z: 0 },
    { x: 0.25, y: 2.25, z: 0.15 },
    { x: -0.25, y: 2.28, z: -0.15 }
  ];
  offsets.forEach((o, idx) => {
    const balloon = new THREE.Mesh(
      new THREE.SphereGeometry(0.28, 12, 12),
      new THREE.MeshPhongMaterial({ color: colors[idx], shininess: 70 })
    );
    balloon.position.set(o.x, o.y, o.z);
    balloon.castShadow = true;
    cluster.add(balloon);
  });

  cluster.position.set(x, 0, z);
  threeScene.add(cluster);
  addCircleCollider(x, z, 0.22);
}

// 建立公園長椅（含矩形碰撞體）
function createBench(x, z, rotY = 0) {
  const benchGroup = new THREE.Group();
  const woodMat = new THREE.MeshLambertMaterial({ color: 0xe29d67 });
  const ironMat = new THREE.MeshLambertMaterial({ color: 0x455a64 });

  const seat = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.14, 0.62), woodMat);
  seat.position.set(0, 0.48, 0);
  seat.castShadow = true;
  seat.receiveShadow = true;
  benchGroup.add(seat);

  const back = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.52, 0.12), woodMat);
  back.position.set(0, 0.82, -0.26);
  back.rotation.x = -0.15;
  back.castShadow = true;
  benchGroup.add(back);

  [-0.76, 0.76].forEach((lx) => {
    [-0.22, 0.22].forEach((lz) => {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.48, 8), ironMat);
      leg.position.set(lx, 0.24, lz);
      leg.castShadow = true;
      benchGroup.add(leg);
    });
  });

  benchGroup.position.set(x, 0, z);
  benchGroup.rotation.y = rotY;
  threeScene.add(benchGroup);
  addBoxCollider(x, z, 1.95, 0.68, rotY);
}

// 建立路燈（含燈柱碰撞體）
function createStreetLamp(x, z) {
  const lampGroup = new THREE.Group();
  const poleMat = new THREE.MeshLambertMaterial({ color: 0x455a64 });
  const bulbMat = new THREE.MeshBasicMaterial({ color: 0xfff59d });

  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.24, 0.38, 12), poleMat);
  base.position.y = 0.19;
  base.castShadow = true;
  lampGroup.add(base);

  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.085, 3.1, 12), poleMat);
  pole.position.y = 1.75;
  pole.castShadow = true;
  lampGroup.add(pole);

  const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.3, 16, 16), bulbMat);
  bulb.position.y = 3.4;
  lampGroup.add(bulb);

  lampGroup.position.set(x, 0, z);
  threeScene.add(lampGroup);
  addCircleCollider(x, z, 0.24);
}

// 在 5 座島嶼上配置豐富的多邊形樹、花叢、長椅、路燈與氣球束
function populateProps() {
  createPolyTree(-7.2, -6.8, true);
  createPolyTree(7.2, -6.8, false);
  createPolyTree(-7.2, 6.8, false);
  createPolyTree(7.2, 6.8, true);
  createBalloonCluster(-3.2, 6.2);
  createBalloonCluster(3.2, 6.2);
  createBench(5.2, -2.5, -Math.PI / 2);
  createBench(-5.4, 2.5, Math.PI / 2);
  createStreetLamp(-7.6, 2.8);
  createStreetLamp(7.6, -2.8);
  createFlowerPatch(-2.2, 4.6);
  createFlowerPatch(2.6, 4.8);
  createFlowerPatch(-6.4, -2.4);

  createPolyTree(-29.8, -5.8, false);
  createPolyTree(-18.2, -5.8, true);
  createPolyTree(-29.8, 5.8, true);
  createBalloonCluster(-19.5, 4.5);
  createStreetLamp(-18.5, 2.6);
  createFlowerPatch(-21.2, -2.4);
  createFlowerPatch(-27.8, 3.8);

  createPolyTree(18.2, -5.8, true);
  createPolyTree(29.8, -5.8, false);
  createPolyTree(29.8, 5.8, true);
  createBalloonCluster(19.5, 4.5);
  createStreetLamp(18.5, -2.6);
  createFlowerPatch(21.4, -2.2);
  createFlowerPatch(27.6, 5.4);

  createPolyTree(-5.8, -29.8, true);
  createPolyTree(5.8, -29.8, false);
  createPolyTree(-5.8, -18.5, false);
  createBalloonCluster(4.8, -22.5);
  createBench(4.5, -19.2, Math.PI);
  createStreetLamp(5.8, -24);
  createFlowerPatch(-3.4, -20.5);
  createFlowerPatch(3.2, -28.5);

  createPolyTree(-6.8, 18.8, false);
  createPolyTree(6.8, 18.8, true);
  createPolyTree(6.8, 29.8, true);
  createBalloonCluster(-6.5, 28.5);
  createStreetLamp(-6.8, 24);
  createFlowerPatch(-2.4, 19.6);
  createFlowerPatch(5.5, 21.5);
}

// 建立「有完整手腳與關節」的擬真玩家角色骨架模型
function createArticulatedHumanRig(options) {
  const {
    shirtColor = 0xf07b7e,
    pantsColor = 0x5c6bc0,
    hairColor = 0x6d4c41,
    skinColor = 0xffd2b3,
    shoeColor = 0xffca28,
    hasHat = false,
    hasBackpack = false,
    scale = 1.0,
    isCyclist = false,
    bikeColor = 0xffab91
  } = options;

  const root = new THREE.Group();
  root.scale.setScalar(scale);

  const skinMat = new THREE.MeshLambertMaterial({ color: skinColor });
  const shirtMat = new THREE.MeshLambertMaterial({ color: shirtColor });
  const pantsMat = new THREE.MeshLambertMaterial({ color: pantsColor });
  const hairMat = new THREE.MeshLambertMaterial({ color: hairColor });
  const shoeMat = new THREE.MeshLambertMaterial({ color: shoeColor });
  const goldMat = new THREE.MeshLambertMaterial({ color: 0xffe066 });

  const hipY = isCyclist ? 0.72 : 0.68;

  const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.21, 0.24, 0.6, 12), shirtMat);
  torso.position.y = hipY + 0.3;
  torso.castShadow = true;
  root.add(torso);

  const belt = new THREE.Mesh(new THREE.CylinderGeometry(0.245, 0.245, 0.09, 12), goldMat);
  belt.position.y = hipY + 0.06;
  root.add(belt);

  const badge = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, 0.04, 12), goldMat);
  badge.rotation.x = Math.PI / 2;
  badge.position.set(0, hipY + 0.4, 0.21);
  root.add(badge);

  const headGroup = new THREE.Group();
  headGroup.position.set(0, hipY + 0.85, 0);

  const headMesh = new THREE.Mesh(new THREE.SphereGeometry(0.23, 14, 14), skinMat);
  headMesh.castShadow = true;
  headGroup.add(headMesh);

  const hair = new THREE.Mesh(new THREE.SphereGeometry(0.242, 14, 12, 0, Math.PI * 2, 0, Math.PI * 0.56), hairMat);
  hair.position.y = 0.02;
  hair.rotation.x = -0.15;
  hair.castShadow = true;
  headGroup.add(hair);

  const eyeMat = new THREE.MeshBasicMaterial({ color: 0x2c2c2c });
  const leftEye = new THREE.Mesh(new THREE.SphereGeometry(0.034, 8, 8), eyeMat);
  leftEye.position.set(-0.078, 0.02, 0.21);
  const rightEye = new THREE.Mesh(new THREE.SphereGeometry(0.034, 8, 8), eyeMat);
  rightEye.position.set(0.078, 0.02, 0.21);
  headGroup.add(leftEye, rightEye);

  const cheekMat = new THREE.MeshLambertMaterial({ color: 0xff8a80 });
  const leftCheek = new THREE.Mesh(new THREE.SphereGeometry(0.04, 8, 8), cheekMat);
  leftCheek.position.set(-0.13, -0.03, 0.18);
  const rightCheek = new THREE.Mesh(new THREE.SphereGeometry(0.04, 8, 8), cheekMat);
  rightCheek.position.set(0.13, -0.03, 0.18);
  headGroup.add(leftCheek, rightCheek);

  if (hasHat) {
    const hatGroup = new THREE.Group();
    const hatCapMat = new THREE.MeshLambertMaterial({ color: 0xf0b286 });
    const hatBrimMat = new THREE.MeshLambertMaterial({ color: 0xf07b7e });

    const cap = new THREE.Mesh(
      new THREE.SphereGeometry(0.265, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.45),
      hatCapMat
    );
    cap.position.y = 0.12;
    cap.castShadow = true;
    hatGroup.add(cap);

    const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.045, 16), hatBrimMat);
    brim.position.set(0, 0.13, 0.04);
    brim.rotation.x = 0.1;
    brim.castShadow = true;
    hatGroup.add(brim);

    const hatNose = new THREE.Mesh(new THREE.SphereGeometry(0.045, 8, 8), hatBrimMat);
    hatNose.position.set(0, 0.2, 0.24);
    hatGroup.add(hatNose);

    headGroup.add(hatGroup);
  }

  root.add(headGroup);

  if (hasBackpack) {
    const packGroup = new THREE.Group();
    const breadPackMat = new THREE.MeshLambertMaterial({ color: 0xe6a16c });
    const redBadgeMat = new THREE.MeshLambertMaterial({ color: 0xf07b7e });

    const pack = new THREE.Mesh(new THREE.SphereGeometry(0.2, 12, 12), breadPackMat);
    pack.scale.set(1.05, 1.15, 0.68);
    pack.position.set(0, hipY + 0.34, -0.26);
    pack.castShadow = true;
    packGroup.add(pack);

    const packNose = new THREE.Mesh(new THREE.SphereGeometry(0.045, 8, 8), redBadgeMat);
    packNose.position.set(0, hipY + 0.35, -0.39);
    const packCheekL = new THREE.Mesh(new THREE.SphereGeometry(0.04, 8, 8), redBadgeMat);
    packCheekL.position.set(-0.07, hipY + 0.33, -0.37);
    const packCheekR = new THREE.Mesh(new THREE.SphereGeometry(0.04, 8, 8), redBadgeMat);
    packCheekR.position.set(0.07, hipY + 0.33, -0.37);
    packGroup.add(packNose, packCheekL, packCheekR);

    root.add(packGroup);
  }

  function createArm(sideSign) {
    const pivot = new THREE.Group();
    pivot.position.set(sideSign * 0.28, hipY + 0.54, 0);

    const armMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.055, 0.46, 8), shirtMat);
    armMesh.position.y = -0.22;
    armMesh.castShadow = true;
    pivot.add(armMesh);

    const handMesh = new THREE.Mesh(new THREE.SphereGeometry(0.075, 10, 10), skinMat);
    handMesh.position.y = -0.47;
    handMesh.castShadow = true;
    pivot.add(handMesh);

    root.add(pivot);
    return pivot;
  }

  const leftArm = createArm(-1);
  const rightArm = createArm(1);

  function createLeg(sideSign) {
    const pivot = new THREE.Group();
    pivot.position.set(sideSign * 0.11, hipY, 0);

    const legMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.065, 0.54, 8), pantsMat);
    legMesh.position.y = -0.27;
    legMesh.castShadow = true;
    pivot.add(legMesh);

    const shoeMesh = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.1, 0.24), shoeMat);
    shoeMesh.position.set(0, -0.56, 0.04);
    shoeMesh.castShadow = true;
    pivot.add(shoeMesh);

    root.add(pivot);
    return pivot;
  }

  const leftLeg = createLeg(-1);
  const rightLeg = createLeg(1);

  if (isCyclist) {
    const bikeGroup = new THREE.Group();
    const wheelMat = new THREE.MeshLambertMaterial({ color: 0x455a64 });
    const frameMat = new THREE.MeshLambertMaterial({ color: bikeColor });

    const frontWheel = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.07, 14), wheelMat);
    frontWheel.rotation.z = Math.PI / 2;
    frontWheel.position.set(0, 0.3, 0.52);
    frontWheel.castShadow = true;
    bikeGroup.add(frontWheel);

    const backWheel = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.07, 14), wheelMat);
    backWheel.rotation.z = Math.PI / 2;
    backWheel.position.set(0, 0.3, -0.52);
    backWheel.castShadow = true;
    bikeGroup.add(backWheel);

    const frame = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.09, 1.05), frameMat);
    frame.position.set(0, 0.45, 0);
    frame.castShadow = true;
    bikeGroup.add(frame);

    const handleBar = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.52, 8), wheelMat);
    handleBar.rotation.z = Math.PI / 2;
    handleBar.position.set(0, 0.92, 0.42);
    handleBar.castShadow = true;
    bikeGroup.add(handleBar);

    root.add(bikeGroup);

    leftArm.rotation.x = -0.85;
    rightArm.rotation.x = -0.85;
  }

  return {
    mesh: root,
    rig: { leftArm, rightArm, leftLeg, rightLeg, isCyclist }
  };
}

// 建立可愛寵物「名犬起司（起司狗狗）」3D 模型
function createCheeseDogPet() {
  const dog = new THREE.Group();
  const furMat = new THREE.MeshLambertMaterial({ color: 0xb97a57 });
  const muzzleMat = new THREE.MeshLambertMaterial({ color: 0xf5d6ba });
  const collarMat = new THREE.MeshLambertMaterial({ color: 0xf07b7e });
  const bellMat = new THREE.MeshLambertMaterial({ color: 0xffe066 });
  const eyeMat = new THREE.MeshBasicMaterial({ color: 0x222222 });

  const body = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.28, 0.52), furMat);
  body.position.set(0, 0.3, 0);
  body.castShadow = true;
  dog.add(body);

  const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.17, 0.08, 12), collarMat);
  collar.position.set(0, 0.42, 0.22);
  collar.rotation.x = 0.35;
  dog.add(collar);

  const bell = new THREE.Mesh(new THREE.SphereGeometry(0.045, 8, 8), bellMat);
  bell.position.set(0, 0.38, 0.34);
  dog.add(bell);

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.21, 14, 14), furMat);
  head.position.set(0, 0.56, 0.28);
  head.castShadow = true;
  dog.add(head);

  const muzzle = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 10), muzzleMat);
  muzzle.position.set(0, 0.51, 0.45);
  dog.add(muzzle);

  const nose = new THREE.Mesh(new THREE.SphereGeometry(0.035, 8, 8), eyeMat);
  nose.position.set(0, 0.54, 0.54);
  dog.add(nose);

  [-0.075, 0.075].forEach((ex) => {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.028, 8, 8), eyeMat);
    eye.position.set(ex, 0.61, 0.46);
    dog.add(eye);
  });

  const ears = [];
  [-0.19, 0.19].forEach((earX) => {
    const ear = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.22, 0.12), furMat);
    ear.position.set(earX, 0.54, 0.26);
    ear.rotation.z = earX > 0 ? -0.25 : 0.25;
    ear.castShadow = true;
    dog.add(ear);
    ears.push(ear);
  });

  const legs = [];
  [
    { x: -0.11, z: 0.16 },
    { x: 0.11,  z: 0.16 },
    { x: -0.11, z: -0.16 },
    { x: 0.11,  z: -0.16 }
  ].forEach((pos) => {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.04, 0.2, 8), furMat);
    leg.position.set(pos.x, 0.1, pos.z);
    leg.castShadow = true;
    dog.add(leg);
    legs.push(leg);
  });

  const tailPivot = new THREE.Group();
  tailPivot.position.set(0, 0.38, -0.26);
  const tail = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.045, 0.22, 8), furMat);
  tail.position.set(0, 0.08, -0.06);
  tail.rotation.x = -0.6;
  tailPivot.add(tail);
  dog.add(tailPivot);

  return {
    mesh: dog,
    rig: { legs, tailPivot, ears }
  };
}

// 依據擺動相位更新角色的手腳動畫
function animateLimbs(rig, phase) {
  if (!rig) return;
  if (rig.isCyclist) {
    rig.leftLeg.rotation.x = Math.sin(phase) * 0.55 - 0.3;
    rig.rightLeg.rotation.x = Math.sin(phase + Math.PI) * 0.55 - 0.3;
    rig.leftArm.rotation.x = -0.85 + Math.sin(phase) * 0.08;
    rig.rightArm.rotation.x = -0.85 - Math.sin(phase) * 0.08;
  } else {
    rig.leftArm.rotation.x = Math.sin(phase) * 0.65;
    rig.rightArm.rotation.x = -Math.sin(phase) * 0.65;
    rig.leftLeg.rotation.x = -Math.sin(phase) * 0.6;
    rig.rightLeg.rotation.x = Math.sin(phase) * 0.6;
  }
}

// 建立多個可從起點（pointA）移動到終點（pointB）的遊樂園遊客與單車騎士
function createNPCs() {
  npcs = [];
  const npcConfigs = [
    {
      pointA: new THREE.Vector3(-29, 0, 0.7),
      pointB: new THREE.Vector3(29, 0, 0.7),
      isCyclist: true,
      speed: 0.08,
      shirtColor: 0x81d4fa,
      pantsColor: 0x7986cb,
      hairColor: 0x5d4037,
      bikeColor: 0xffab91
    },
    {
      pointA: new THREE.Vector3(0.7, 0, -29),
      pointB: new THREE.Vector3(0.7, 0, 29),
      isCyclist: true,
      speed: 0.075,
      shirtColor: 0xffe082,
      pantsColor: 0x90a4ae,
      hairColor: 0x4e342e,
      bikeColor: 0x80cbc4
    },
    {
      pointA: new THREE.Vector3(-6.2, 0, 3.2),
      pointB: new THREE.Vector3(6.2, 0, 3.2),
      isCyclist: false,
      speed: 0.032,
      shirtColor: 0xf48fb1,
      pantsColor: 0x9fa8da,
      hairColor: 0x6d4c41
    },
    {
      pointA: new THREE.Vector3(-27.5, 0, -1.2),
      pointB: new THREE.Vector3(-19.5, 0, -1.2),
      isCyclist: false,
      speed: 0.028,
      shirtColor: 0xce93d8,
      pantsColor: 0x90a4ae,
      hairColor: 0x5d4037
    },
    {
      pointA: new THREE.Vector3(19.5, 0, -1.2),
      pointB: new THREE.Vector3(27.5, 0, -1.2),
      isCyclist: false,
      speed: 0.028,
      shirtColor: 0xa5d6a7,
      pantsColor: 0x81c784,
      hairColor: 0x4e342e
    },
    {
      pointA: new THREE.Vector3(-4.5, 0, -20.5),
      pointB: new THREE.Vector3(4.5, 0, -20.5),
      isCyclist: false,
      speed: 0.026,
      shirtColor: 0xffcc80,
      pantsColor: 0xb08968,
      hairColor: 0x6d4c41
    },
    {
      pointA: new THREE.Vector3(4.8, 0, 19.5),
      pointB: new THREE.Vector3(-4.8, 0, 19.5),
      isCyclist: false,
      speed: 0.026,
      shirtColor: 0x80deea,
      pantsColor: 0x80cbc4,
      hairColor: 0x5d4037
    }
  ];

  npcConfigs.forEach((cfg) => {
    const built = createArticulatedHumanRig({
      shirtColor: cfg.shirtColor,
      pantsColor: cfg.pantsColor,
      hairColor: cfg.hairColor,
      isCyclist: cfg.isCyclist,
      bikeColor: cfg.bikeColor,
      scale: 0.95
    });
    built.mesh.position.copy(cfg.pointA);
    threeScene.add(built.mesh);

    npcs.push({
      mesh: built.mesh,
      rig: built.rig,
      pointA: cfg.pointA,
      pointB: cfg.pointB,
      target: cfg.pointB.clone(),
      speed: cfg.speed,
      isCyclist: cfg.isCyclist,
      animPhase: Math.random() * Math.PI * 2
    });
  });
}

// 根據玩家在開局面板的自訂選項建立 3D 玩家角色與寵物「起司狗狗」
function spawnCustomPlayer(customConfig) {
  if (playerMesh) {
    threeScene.remove(playerMesh);
  }
  if (petMesh) {
    threeScene.remove(petMesh);
    petMesh = null;
    petRig = null;
  }

  const built = createArticulatedHumanRig({
    shirtColor: customConfig.shirtColor,
    pantsColor: 0x5c6bc0,
    hairColor: customConfig.hairColor,
    hasHat: customConfig.hasHat,
    hasBackpack: customConfig.hasBackpack,
    shoeColor: 0xffe066,
    scale: 1.05
  });

  playerMesh = built.mesh;
  playerRig = built.rig;
  playerPos = { x: 0, z: 3.5 };
  playerTargetPos = null;
  playerMesh.position.set(playerPos.x, 0, playerPos.z);
  threeScene.add(playerMesh);

  if (customConfig.hasPet) {
    const builtPet = createCheeseDogPet();
    petMesh = builtPet.mesh;
    petRig = builtPet.rig;
    petMesh.position.set(playerPos.x + 0.85, 0, playerPos.z + 0.45);
    threeScene.add(petMesh);
  }
}

// 根據 camAngleH、camPitchDeg（20~50度）與 viewSize 更新攝影機位置
function updateCameraTransform() {
  if (!threeCamera) return;
  const pitchRad = THREE.MathUtils.degToRad(camPitchDeg);
  const radius = viewSize * 1.75;
  const camX = radius * Math.cos(pitchRad) * Math.sin(camAngleH);
  const camY = radius * Math.sin(pitchRad);
  const camZ = radius * Math.cos(pitchRad) * Math.cos(camAngleH);

  threeCamera.position.set(camX, camY, camZ);
  threeCamera.lookAt(0, 0, 0);
}

// 更新 3D 場景動畫
function updateThreeScene() {
  const now = Date.now();

  if (waterMesh) {
    waterMesh.position.y = -0.85 + Math.sin(now * 0.002) * 0.05;
  }

  if (targetMarkerMesh && targetMarkerMesh.visible) {
    const pulse = 1 + Math.sin(now * 0.008) * 0.15;
    targetMarkerMesh.scale.set(pulse, pulse, 1);
  }

  heroCharacters.forEach((hero) => {
    hero.mesh.position.y = Math.abs(Math.sin(now * 0.003 + hero.phase)) * 0.06;
    const pulse = 1 + Math.sin(now * 0.006 + hero.phase) * 0.07;
    if (hero.hollowRing && hero.hollowRing.visible) {
      hero.hollowRing.scale.set(pulse, pulse, 1);
    }
    if (hero.solidCircle && hero.solidCircle.visible) {
      hero.solidCircle.scale.set(pulse, pulse, 1);
    }
  });

  if (dokinWheelGroup) {
    dokinWheelGroup.rotation.x += 0.007;
  }

  if (dropTowerCarGroup) {
    dropTowerCarGroup.position.y = 4.8 + Math.sin(now * 0.0024) * 2.3;
  }

  if (carouselGroup) {
    carouselGroup.rotation.y += 0.015;
    carouselHorses.forEach((h) => {
      h.mesh.position.y = h.baseY + Math.sin(now * 0.005 + h.phase) * 0.24;
    });
  }

  if (pirateShipPivot) {
    pirateShipPivot.rotation.x = Math.sin(now * 0.0028) * 0.78;
  }

  if (teacupBaseGroup) {
    teacupBaseGroup.rotation.y += 0.012;
    teacupPods.forEach((pod, idx) => {
      pod.rotation.y -= 0.03 + idx * 0.005;
    });
  }

  if (miniTrainGroup) {
    trainAngle += 0.015;
    const radius = 2.52;
    const tx = 24 + Math.cos(trainAngle) * radius;
    const tz = 3.0 + Math.sin(trainAngle) * radius;
    miniTrainGroup.position.set(tx, 0, tz);
    miniTrainGroup.rotation.y = -trainAngle;
  }

  npcs.forEach((npc) => {
    const dir = new THREE.Vector3().subVectors(npc.target, npc.mesh.position);
    const dist = dir.length();

    if (dist < 0.25) {
      if (npc.target.distanceTo(npc.pointB) < 0.1) {
        npc.target.copy(npc.pointA);
      } else {
        npc.target.copy(npc.pointB);
      }
    } else {
      dir.normalize();
      npc.mesh.position.addScaledVector(dir, npc.speed);
      npc.mesh.rotation.y = Math.atan2(dir.x, dir.z);

      npc.animPhase += npc.isCyclist ? 0.25 : 0.16;
      animateLimbs(npc.rig, npc.animPhase);

      if (!npc.isCyclist) {
        npc.mesh.position.y = Math.abs(Math.sin(npc.animPhase)) * 0.05;
      }
    }
  });

  if (petMesh && petRig && playerMesh) {
    const desiredX = playerPos.x - Math.sin(playerMesh.rotation.y) * 0.85 + Math.cos(playerMesh.rotation.y) * 0.45;
    const desiredZ = playerPos.z - Math.cos(playerMesh.rotation.y) * 0.85 - Math.sin(playerMesh.rotation.y) * 0.45;

    const dx = desiredX - petMesh.position.x;
    const dz = desiredZ - petMesh.position.z;
    const distToSpot = Math.hypot(dx, dz);

    petRig.tailPivot.rotation.z = Math.sin(now * 0.014) * 0.45;

    if (distToSpot > 0.12) {
      petMesh.position.x += dx * 0.09;
      petMesh.position.z += dz * 0.09;
      petMesh.rotation.y = Math.atan2(dx, dz);

      const trotPhase = now * 0.018;
      petRig.legs[0].rotation.x = Math.sin(trotPhase) * 0.5;
      petRig.legs[1].rotation.x = -Math.sin(trotPhase) * 0.5;
      petRig.legs[2].rotation.x = -Math.sin(trotPhase) * 0.5;
      petRig.legs[3].rotation.x = Math.sin(trotPhase) * 0.5;
      petMesh.position.y = Math.abs(Math.sin(trotPhase)) * 0.06;
    } else {
      petRig.legs.forEach((l) => (l.rotation.x = 0));
      petMesh.position.y = 0;
    }
  }

  if (threeRenderer && threeScene && threeCamera) {
    threeRenderer.render(threeScene, threeCamera);
  }
}

// 視窗尺寸改變時同步調整 Three.js 攝影機與畫布大小
function resizeThreeScene(w, h) {
  if (!threeCamera || !threeRenderer) return;
  threeCamera.aspect = w / h;
  threeCamera.updateProjectionMatrix();
  threeRenderer.setSize(w, h);
}