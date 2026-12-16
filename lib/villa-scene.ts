import * as THREE from "three";

export type VillaSceneHandle = {
  setProgress: (progress: number, immediate?: boolean) => void;
  advance: (deltaSeconds: number) => void;
  resize: () => void;
  render: () => void;
  dispose: () => void;
};

type VillaSceneOptions = {
  reducedMotion?: boolean;
};

type PlantEntry = {
  group: THREE.Group;
  scale: number;
  start: number;
  min: number;
};

type PalmEntry = {
  group: THREE.Group;
  crown: THREE.Group;
  phase: number;
};

const clamp01 = (value: number) => Math.min(1, Math.max(0, value));

const smoothRange = (value: number, start: number, end: number) => {
  const t = clamp01((value - start) / (end - start));
  return t * t * (3 - 2 * t);
};

function seededRandom(seed: number) {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function makeStuccoTexture(
  renderer: THREE.WebGLRenderer,
  options: {
    base: string;
    blotches: string[];
    seed: number;
    repeat: number;
  },
) {
  const size = 256;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const context = canvas.getContext("2d");
  if (!context) {
    throw new Error("No se pudo crear la textura procedural");
  }

  context.fillStyle = options.base;
  context.fillRect(0, 0, size, size);

  const random = seededRandom(options.seed);

  for (let i = 0; i < 460; i += 1) {
    const radius = 4 + random() * 24;
    const x = random() * size;
    const y = random() * size;
    const color =
      options.blotches[Math.floor(random() * options.blotches.length)];
    context.globalAlpha = 0.04 + random() * 0.07;
    context.fillStyle = color;
    context.beginPath();
    context.arc(x, y, radius, 0, Math.PI * 2);
    context.fill();
  }

  context.lineWidth = 1;
  for (let i = 0; i < 34; i += 1) {
    const y = random() * size;
    const x = random() * size * 0.5;
    context.globalAlpha = 0.035 + random() * 0.04;
    context.strokeStyle = random() > 0.5 ? "#ffffff" : "#4a4034";
    context.beginPath();
    context.moveTo(x, y);
    context.lineTo(x + size * 0.42, y + (random() - 0.5) * 10);
    context.stroke();
  }

  context.globalAlpha = 1;

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(options.repeat, options.repeat);
  texture.anisotropy = Math.min(4, renderer.capabilities.getMaxAnisotropy());
  return texture;
}

export function createVillaScene(
  canvas: HTMLCanvasElement,
  options: VillaSceneOptions = {},
): VillaSceneHandle {
  const isCompact = window.innerWidth < 768;

  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: true,
    powerPreference: "high-performance",
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
  renderer.setClearColor(0x000000, 0);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.02;
  renderer.localClippingEnabled = true;

  const scene = new THREE.Scene();
  scene.fog = new THREE.Fog(0xecdfca, 34, 82);

  const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 240);
  const cameraPosition = new THREE.Vector3();
  const cameraTarget = new THREE.Vector3();
  const cameraOffset = new THREE.Vector3();

  const rawTexture = makeStuccoTexture(renderer, {
    base: "#b9ae9c",
    blotches: ["#8f8472", "#d0c4af", "#756b5b", "#a39784", "#6b6253"],
    seed: 7,
    repeat: 2,
  });
  const creamTexture = makeStuccoTexture(renderer, {
    base: "#f2eadc",
    blotches: ["#fffaf0", "#e4d8c4", "#d9ccb6", "#fcf6ea", "#eae0ce"],
    seed: 19,
    repeat: 2,
  });
  const groundTexture = makeStuccoTexture(renderer, {
    base: "#d3bf9c",
    blotches: ["#c0a982", "#e3d1b1", "#ab9470", "#dcc9a8"],
    seed: 31,
    repeat: 14,
  });

  const paintPlane = new THREE.Plane(new THREE.Vector3(0, -1, 0), 0.25);

  const standard = (params: THREE.MeshStandardMaterialParameters) =>
    new THREE.MeshStandardMaterial({
      roughness: 0.92,
      metalness: 0,
      ...params,
    });

  const rawWallMat = standard({
    map: rawTexture,
    color: 0xcfc4b1,
    roughness: 0.98,
  });
  const paintMat = standard({
    map: creamTexture,
    color: 0xffffff,
    roughness: 0.9,
    clippingPlanes: [paintPlane],
    clipShadows: true,
  });
  const stoneMat = standard({ color: 0xd6c6ab, roughness: 0.96 });
  const stepMat = standard({ color: 0xe7dac3, roughness: 0.92 });
  const terracottaMat = standard({ color: 0x977f69, roughness: 0.88 });
  const woodMat = standard({ color: 0xa07b50, roughness: 0.86 });
  const darkWoodMat = standard({ color: 0x5d4630, roughness: 0.86 });
  const tealMat = standard({ color: 0x3f5d56, roughness: 0.72 });
  const glassMat = standard({
    color: 0x2c4a47,
    roughness: 0.18,
    metalness: 0.2,
    emissive: new THREE.Color(0xffb35e),
    emissiveIntensity: 0.08,
  });
  const groundMat = standard({
    map: groundTexture,
    color: 0xffffff,
    roughness: 1,
  });
  const lawnMat = standard({ color: 0x99a277, roughness: 1 });
  const pathMat = standard({ color: 0xeadcc5, roughness: 0.95 });
  const trunkMat = standard({ color: 0x8c6f4e, roughness: 0.95 });
  const palmLeafMat = standard({ color: 0x5b7545, roughness: 0.9 });
  const leafMats = [
    standard({ color: 0x62754c, roughness: 0.95 }),
    standard({ color: 0x788a5c, roughness: 0.95 }),
    standard({ color: 0x536743, roughness: 0.95 }),
  ];
  const cypressMat = standard({ color: 0x4e6244, roughness: 0.95 });
  const hillMatA = standard({ color: 0xc5c2a8, roughness: 1 });
  const hillMatB = standard({ color: 0xb7bca4, roughness: 1 });
  const potMat = standard({ color: 0xb9653f, roughness: 0.9 });
  const brassMat = standard({
    color: 0xc79a52,
    roughness: 0.35,
    metalness: 0.6,
  });
  const lampMat = standard({
    color: 0xfff0d0,
    emissive: new THREE.Color(0xffb45e),
    emissiveIntensity: 0.15,
    roughness: 0.6,
  });
  const ladderMat = standard({
    color: 0xa67f4f,
    roughness: 0.88,
    transparent: true,
    opacity: 0,
  });
  ladderMat.depthWrite = true;

  const dryLeafColors = [
    new THREE.Color(0x9a937a),
    new THREE.Color(0xa39c82),
    new THREE.Color(0x8d876f),
  ];
  const freshLeafColors = [
    new THREE.Color(0x62754c),
    new THREE.Color(0x788a5c),
    new THREE.Color(0x536743),
  ];
  const dryPalmColor = new THREE.Color(0x9a9375);
  const freshPalmColor = new THREE.Color(0x5b7545);
  const rawAgedColor = new THREE.Color(0xcfc4b1);
  const rawCleanColor = new THREE.Color(0xffffff);
  const roofOldColor = new THREE.Color(0x8f7964);
  const roofNewColor = new THREE.Color(0xa95a3c);

  const BASE_Y = 0.42;
  const house = new THREE.Group();
  scene.add(house);

  const addBox = (
    parent: THREE.Object3D,
    width: number,
    height: number,
    depth: number,
    x: number,
    y: number,
    z: number,
    material: THREE.Material,
    castShadow = true,
  ) => {
    const mesh = new THREE.Mesh(
      new THREE.BoxGeometry(width, height, depth),
      material,
    );
    mesh.position.set(x, y, z);
    mesh.castShadow = castShadow;
    mesh.receiveShadow = true;
    parent.add(mesh);
    return mesh;
  };

  const addWall = (
    parent: THREE.Object3D,
    width: number,
    height: number,
    depth: number,
    x: number,
    y: number,
    z: number,
  ) => {
    addBox(parent, width, height, depth, x, y, z, rawWallMat);
    const painted = addBox(
      parent,
      width,
      height,
      depth,
      x,
      y,
      z,
      paintMat,
    );
    painted.scale.set(1.004, 1.004, 1.004);
    return painted;
  };

  const addHipRoof = (
    parent: THREE.Object3D,
    width: number,
    depth: number,
    height: number,
    x: number,
    baseY: number,
    z: number,
    material: THREE.Material,
  ) => {
    const geometry = new THREE.ConeGeometry(Math.SQRT1_2, 1, 4, 1);
    geometry.rotateY(Math.PI / 4);
    const mesh = new THREE.Mesh(geometry, material);
    mesh.scale.set(width, height, depth);
    mesh.position.set(x, baseY + height / 2, z);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    parent.add(mesh);
    return mesh;
  };

  const addArch = (
    parent: THREE.Object3D,
    width: number,
    rectHeight: number,
    depth: number,
    x: number,
    baseY: number,
    z: number,
    material: THREE.Material,
  ) => {
    const radius = width / 2;
    const shape = new THREE.Shape();
    shape.moveTo(-radius, 0);
    shape.lineTo(radius, 0);
    shape.lineTo(radius, rectHeight);
    shape.absarc(0, rectHeight, radius, 0, Math.PI, false);
    shape.lineTo(-radius, 0);
    const geometry = new THREE.ExtrudeGeometry(shape, {
      depth,
      bevelEnabled: false,
      curveSegments: 20,
    });
    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.set(x, baseY, z);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    parent.add(mesh);
    return mesh;
  };

  /* ----------------------------- Terreno ----------------------------- */

  const groundGeometry = new THREE.PlaneGeometry(220, 220);
  groundGeometry.rotateX(-Math.PI / 2);
  const ground = new THREE.Mesh(groundGeometry, groundMat);
  ground.position.y = 0;
  ground.receiveShadow = true;
  scene.add(ground);

  const lawnGeometry = new THREE.CircleGeometry(10, 48);
  lawnGeometry.rotateX(-Math.PI / 2);
  const lawn = new THREE.Mesh(lawnGeometry, lawnMat);
  lawn.scale.set(1.18, 1, 0.72);
  lawn.position.set(0, 0.012, 2);
  lawn.receiveShadow = true;
  scene.add(lawn);

  const pathOffsets = [0.12, -0.16, 0.15, -0.09, 0.14, 0.02, -0.08];
  pathOffsets.forEach((offsetX, index) => {
    const slab = addBox(
      scene,
      1.12 + (index % 2) * 0.12,
      0.05,
      0.6,
      offsetX,
      0.04,
      4.75 + index * 0.78,
      pathMat,
      false,
    );
    slab.rotation.y = index % 2 === 0 ? 0.07 : -0.08;
  });

  /* ------------------------------ Casa ------------------------------ */

  addBox(house, 12.6, BASE_Y, 6.7, 0, BASE_Y / 2, -0.25, stoneMat);

  addWall(house, 7.6, 4.0, 5.2, 0, BASE_Y + 2.0, 0);
  addWall(house, 3.0, 3.2, 4.4, -4.6, BASE_Y + 1.6, -0.35);
  addWall(house, 2.8, 3.5, 4.6, 4.7, BASE_Y + 1.75, -0.5);

  addWall(house, 7.86, 0.16, 5.46, 0, 4.36, 0);
  addWall(house, 3.26, 0.14, 4.66, -4.6, 3.58, -0.35);
  addWall(house, 3.06, 0.14, 4.86, 4.7, 3.88, -0.5);

  addHipRoof(house, 8.5, 6.1, 1.55, 0, 4.42, 0, terracottaMat);
  addHipRoof(house, 3.8, 5.2, 1.15, -4.6, 3.62, -0.35, terracottaMat);
  addHipRoof(house, 3.6, 5.4, 1.3, 4.7, 3.92, -0.5, terracottaMat);

  addWall(house, 0.6, 1.5, 0.6, 2.4, 5.35, -0.9);
  addBox(house, 0.8, 0.12, 0.8, 2.4, 6.12, -0.9, terracottaMat);

  /* ----------------------------- Porche ----------------------------- */

  addBox(house, 3.9, 0.34, 1.55, 0, 0.27, 3.38, stepMat);
  addBox(house, 2.7, 0.18, 0.55, 0, 0.09, 4.33, stepMat);

  for (const side of [-1, 1] as const) {
    addWall(house, 0.3, 2.86, 0.3, side * 1.4, 0.44 + 1.43, 3.62);
    addBox(house, 0.42, 0.12, 0.42, side * 1.4, 3.36, 3.62, stepMat);
    addBox(house, 0.4, 0.12, 0.4, side * 1.4, 0.5, 3.62, stepMat);
  }

  addWall(house, 3.5, 0.22, 1.75, 0, 3.53, 3.42);

  for (let i = 0; i < 5; i += 1) {
    addBox(
      house,
      3.6,
      0.1,
      0.13,
      0,
      3.69,
      2.72 + i * 0.35,
      woodMat,
    );
  }
  for (const side of [-1, 1] as const) {
    addBox(house, 0.12, 0.12, 1.9, side * 1.6, 3.7, 3.42, woodMat);
  }

  addArch(house, 1.64, 1.94, 0.09, 0, 0.44, 2.612, paintMat);
  addArch(house, 1.26, 1.79, 0.07, 0, 0.44, 2.662, tealMat);
  addBox(house, 0.028, 1.72, 0.02, 0, 1.32, 2.738, darkWoodMat);
  addBox(house, 1.24, 0.05, 0.02, 0, 2.2, 2.738, darkWoodMat);

  const knobGeometry = new THREE.SphereGeometry(0.045, 10, 8);
  for (const side of [-1, 1] as const) {
    const knob = new THREE.Mesh(knobGeometry, brassMat);
    knob.position.set(side * 0.12, 1.55, 2.74);
    knob.castShadow = true;
    house.add(knob);
  }

  for (const side of [-1, 1] as const) {
    addBox(house, 0.125, 0.18, 0.09, side * 1.12, 2.35, 2.665, lampMat, false);
    addBox(house, 0.18, 0.045, 0.12, side * 1.12, 2.46, 2.665, darkWoodMat);
    addBox(house, 0.16, 0.04, 0.1, side * 1.12, 2.24, 2.665, darkWoodMat);
  }

  /* ----------------------------- Ventanas ---------------------------- */

  const makeWindow = (width: number, height: number, shutters: boolean) => {
    const group = new THREE.Group();

    addBox(group, width + 0.22, height + 0.22, 0.09, 0, 0, 0.045, paintMat);
    addBox(group, width, height, 0.05, 0, 0, 0.1, glassMat);
    addBox(group, 0.05, height, 0.06, 0, 0, 0.13, paintMat);
    addBox(group, width, 0.05, 0.06, 0, height * 0.16, 0.13, paintMat);

    if (shutters) {
      const shutterWidth = width * 0.42;
      for (const side of [-1, 1] as const) {
        const sx = side * (width / 2 + shutterWidth / 2 + 0.15);
        addBox(group, shutterWidth, height + 0.06, 0.06, sx, 0, 0.06, tealMat);
        for (const slat of [-0.27, 0, 0.27]) {
          addBox(
            group,
            shutterWidth * 0.82,
            0.035,
            0.022,
            sx,
            height * slat,
            0.1,
            darkWoodMat,
          );
        }
      }
    }

    addBox(
      group,
      width + 0.3,
      0.08,
      0.16,
      0,
      -height / 2 - 0.11,
      0.08,
      stepMat,
    );

    return group;
  };

  const placeWindow = (
    windowGroup: THREE.Group,
    x: number,
    y: number,
    z: number,
    rotationY = 0,
  ) => {
    windowGroup.position.set(x, y, z);
    windowGroup.rotation.y = rotationY;
    house.add(windowGroup);
  };

  placeWindow(makeWindow(1.0, 1.85, true), -2.55, 2.62, 2.612);
  placeWindow(makeWindow(1.0, 1.85, true), 2.55, 2.62, 2.612);
  placeWindow(makeWindow(0.92, 1.45, true), -4.6, 2.22, 1.862);
  placeWindow(makeWindow(1.05, 1.65, true), 4.7, 2.4, 1.812);
  placeWindow(makeWindow(0.95, 1.45, false), 6.112, 2.5, -0.35, Math.PI / 2);
  placeWindow(makeWindow(0.9, 1.4, false), -6.112, 2.2, -0.4, -Math.PI / 2);

  /* ----------------------------- Ladrillo ---------------------------- */

  const ladder = new THREE.Group();
  const ladderRails = [-0.28, 0.28];
  for (const x of ladderRails) {
    addBox(ladder, 0.055, 3.9, 0.055, x, 1.95, 0, ladderMat);
  }
  for (let i = 0; i < 8; i += 1) {
    addBox(ladder, 0.56, 0.045, 0.05, 0, 0.35 + i * 0.45, 0, ladderMat);
  }
  ladder.position.set(2.9, 0.02, 4.05);
  ladder.rotation.x = -0.3;
  ladder.visible = false;
  scene.add(ladder);

  /* ------------------------------ Jardín ----------------------------- */

  const blobGeometry = new THREE.IcosahedronGeometry(1, 1);
  const plants: PlantEntry[] = [];
  const palms: PalmEntry[] = [];

  const addPlant = (
    group: THREE.Group,
    x: number,
    z: number,
    scale: number,
    start: number,
    min = 0.52,
  ) => {
    group.position.set(x, 0, z);
    scene.add(group);
    plants.push({ group, scale, start, min });
  };

  const makeBush = (seed: number, size: number) => {
    const random = seededRandom(seed);
    const group = new THREE.Group();
    for (let i = 0; i < 5; i += 1) {
      const mesh = new THREE.Mesh(blobGeometry, leafMats[i % leafMats.length]);
      const radius = size * (0.55 + random() * 0.4);
      mesh.scale.set(
        radius * (0.95 + random() * 0.3),
        radius * (0.7 + random() * 0.25),
        radius * (0.95 + random() * 0.3),
      );
      mesh.position.set(
        (random() - 0.5) * size * 1.6,
        radius * 0.65 + random() * size * 0.5,
        (random() - 0.5) * size * 1.6,
      );
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      group.add(mesh);
    }
    return group;
  };

  const makeOlive = (seed: number, size: number) => {
    const random = seededRandom(seed);
    const group = new THREE.Group();
    const trunkHeight = 1.5 * size;
    const trunkGeometry = new THREE.CylinderGeometry(
      0.09 * size,
      0.17 * size,
      trunkHeight,
      7,
    );
    const trunk = new THREE.Mesh(trunkGeometry, trunkMat);
    trunk.position.y = trunkHeight / 2;
    trunk.castShadow = true;
    trunk.receiveShadow = true;
    group.add(trunk);

    for (let i = 0; i < 6; i += 1) {
      const mesh = new THREE.Mesh(
        blobGeometry,
        leafMats[(i + seed) % leafMats.length],
      );
      const radius = size * (0.52 + random() * 0.32);
      mesh.scale.set(
        radius * (1 + random() * 0.25),
        radius * (0.72 + random() * 0.2),
        radius * (1 + random() * 0.25),
      );
      const angle = (i / 6) * Math.PI * 2;
      const spread = size * (0.35 + random() * 0.4);
      mesh.position.set(
        Math.cos(angle) * spread,
        trunkHeight + size * (0.15 + random() * 0.7),
        Math.sin(angle) * spread,
      );
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      group.add(mesh);
    }
    return group;
  };

  const makePalm = (seed: number, height: number) => {
    const group = new THREE.Group();
    const trunkGeometry = new THREE.CylinderGeometry(0.12, 0.22, height, 8);
    const trunk = new THREE.Mesh(trunkGeometry, trunkMat);
    trunk.position.y = height / 2;
    trunk.castShadow = true;
    trunk.receiveShadow = true;
    group.add(trunk);

    const crown = new THREE.Group();
    crown.position.y = height;
    const ring = new THREE.Mesh(
      new THREE.SphereGeometry(0.25, 8, 6),
      trunkMat,
    );
    ring.position.y = 0.05;
    ring.castShadow = true;
    crown.add(ring);

    const frondGeometry = new THREE.SphereGeometry(0.5, 6, 4);
    for (let i = 0; i < 9; i += 1) {
      const pivot = new THREE.Group();
      pivot.rotation.y = (i / 9) * Math.PI * 2 + (i % 2) * 0.2;
      pivot.rotation.x = 0.16 + (i % 3) * 0.13;
      const leaf = new THREE.Mesh(frondGeometry, palmLeafMat);
      leaf.scale.set(0.3, 0.065, 1.9);
      leaf.position.set(0, 0, 1.5);
      leaf.castShadow = true;
      pivot.add(leaf);
      crown.add(pivot);
    }
    for (let i = 0; i < 4; i += 1) {
      const pivot = new THREE.Group();
      pivot.rotation.y = (i / 4) * Math.PI * 2 + 0.35;
      pivot.rotation.x = -0.5;
      const leaf = new THREE.Mesh(frondGeometry, palmLeafMat);
      leaf.scale.set(0.26, 0.055, 1.45);
      leaf.position.set(0, 0, 1.15);
      leaf.castShadow = true;
      pivot.add(leaf);
      crown.add(pivot);
    }

    group.add(crown);
    palms.push({ group, crown, phase: seed * 0.7 });
    return group;
  };

  const makePot = (seed: number) => {
    const group = new THREE.Group();
    const pot = new THREE.Mesh(
      new THREE.CylinderGeometry(0.3, 0.21, 0.5, 12),
      potMat,
    );
    pot.position.y = 0.25;
    pot.castShadow = true;
    pot.receiveShadow = true;
    group.add(pot);
    const rim = new THREE.Mesh(
      new THREE.CylinderGeometry(0.33, 0.33, 0.08, 12),
      potMat,
    );
    rim.position.y = 0.5;
    rim.castShadow = true;
    group.add(rim);

    const random = seededRandom(seed);
    for (let i = 0; i < 3; i += 1) {
      const blob = new THREE.Mesh(blobGeometry, leafMats[i % leafMats.length]);
      const radius = 0.22 + random() * 0.1;
      blob.scale.setScalar(radius);
      blob.position.set(
        (random() - 0.5) * 0.3,
        0.68 + random() * 0.18,
        (random() - 0.5) * 0.3,
      );
      blob.castShadow = true;
      group.add(blob);
    }
    return group;
  };

  addPlant(makeBush(11, 0.82), -3.0, 5.65, 1, 0.42);
  addPlant(makeBush(23, 0.76), 3.05, 5.85, 1, 0.48);
  addPlant(makeBush(37, 0.64), -1.85, 4.9, 1, 0.5);
  addPlant(makeBush(53, 1.25), -7.8, -4.2, 1, 0.4, 0.62);
  addPlant(makeBush(61, 1.2), 8.3, -3.9, 1, 0.44, 0.62);
  addPlant(makeOlive(3, 1.02), -5.55, 4.75, 1.02, 0.5);
  addPlant(makeOlive(9, 0.9), 6.75, 4.95, 1, 0.56);
  addPlant(makePalm(2, 5.4), 7.9, 2.85, 1, 0.48, 0.56);
  addPlant(makePalm(5, 6.1), -8.5, -1.55, 1, 0.56, 0.56);

  const potLeft = makePot(4);
  potLeft.position.set(-1.02, 0.45, 3.85);
  scene.add(potLeft);
  const potRight = makePot(8);
  potRight.position.set(1.02, 0.45, 3.85);
  scene.add(potRight);

  for (const [x, z, height] of [
    [-9.1, -3.1, 4.2],
    [9.4, -3.4, 4.6],
    [-3.6, -6.6, 3.9],
  ] as const) {
    const cypress = new THREE.Mesh(
      new THREE.ConeGeometry(0.6, height, 7),
      cypressMat,
    );
    cypress.position.set(x, height / 2, z);
    cypress.castShadow = true;
    cypress.receiveShadow = true;
    scene.add(cypress);
  }

  /* --------------------------- Colinas lejanas ----------------------- */

  const hillGeometry = new THREE.SphereGeometry(
    1,
    28,
    10,
    0,
    Math.PI * 2,
    0,
    Math.PI / 2,
  );
  const addHill = (
    x: number,
    z: number,
    scaleX: number,
    scaleY: number,
    scaleZ: number,
    material: THREE.Material,
  ) => {
    const hill = new THREE.Mesh(hillGeometry, material);
    hill.scale.set(scaleX, scaleY, scaleZ);
    hill.position.set(x, -0.25, z);
    hill.receiveShadow = false;
    hill.castShadow = false;
    scene.add(hill);
  };
  addHill(-27, -38, 27, 7, 18, hillMatA);
  addHill(18, -44, 31, 8.5, 20, hillMatB);
  addHill(44, -35, 21, 5.5, 16, hillMatA);
  addHill(-52, -30, 20, 4.5, 15, hillMatB);

  /* ----------------------------- Luces ------------------------------- */

  const hemisphere = new THREE.HemisphereLight(0xfff1dc, 0xa8916f, 1.15);
  scene.add(hemisphere);

  const sun = new THREE.DirectionalLight(0xffe7c4, 2.6);
  sun.position.set(9, 13, 10);
  sun.castShadow = true;
  sun.shadow.mapSize.set(
    isCompact ? 1024 : 2048,
    isCompact ? 1024 : 2048,
  );
  sun.shadow.camera.left = -14;
  sun.shadow.camera.right = 14;
  sun.shadow.camera.top = 14;
  sun.shadow.camera.bottom = -8;
  sun.shadow.camera.near = 1;
  sun.shadow.camera.far = 48;
  sun.shadow.bias = -0.0004;
  sun.shadow.normalBias = 0.03;
  scene.add(sun);

  const fillLight = new THREE.DirectionalLight(0xbfd8e8, 0.45);
  fillLight.position.set(-8, 6, -6);
  scene.add(fillLight);

  /* ---------------------------- Cámara ------------------------------- */

  const positionCurve = new THREE.CatmullRomCurve3(
    [
      new THREE.Vector3(-8.6, 4.4, 15.2),
      new THREE.Vector3(-5.8, 3.3, 12.2),
      new THREE.Vector3(-2.2, 2.7, 9.6),
      new THREE.Vector3(2.9, 2.6, 9.9),
      new THREE.Vector3(3.4, 3.8, 15.6),
    ],
    false,
    "centripetal",
  );
  const targetCurve = new THREE.CatmullRomCurve3(
    [
      new THREE.Vector3(-0.2, 2.25, 0.2),
      new THREE.Vector3(-0.6, 2.35, 0.6),
      new THREE.Vector3(-0.2, 2.45, 1.2),
      new THREE.Vector3(0.4, 2.5, 0.8),
      new THREE.Vector3(0.1, 2.3, 0.3),
    ],
    false,
    "centripetal",
  );

  let currentProgress = 0;
  let targetProgress = 0;
  let elapsed = 0;

  const updateScene = (progress: number, time: number) => {
    const p = clamp01(progress);

    positionCurve.getPoint(p, cameraPosition);
    targetCurve.getPoint(p, cameraTarget);

    const aspect = camera.aspect;
    const portrait = aspect < 0.85;
    const medium = !portrait && aspect < 1.25;

    const baseFov =
      p < 0.5
        ? THREE.MathUtils.lerp(35, 37, smoothRange(p, 0, 0.5))
        : THREE.MathUtils.lerp(37, 35, smoothRange(p, 0.5, 1));

    const distanceFactor = portrait ? 1.25 + (0.85 - aspect) * 1.0 : 1;
    cameraOffset
      .copy(cameraPosition)
      .sub(cameraTarget)
      .multiplyScalar(distanceFactor);

    camera.position.copy(cameraTarget).add(cameraOffset);
    if (portrait) {
      camera.position.y -= 0.35;
      cameraTarget.y -= 0.75;
    }
    camera.lookAt(cameraTarget);

    const responsiveFov = baseFov + (portrait ? 12 : medium ? 5 : 0);
    if (Math.abs(camera.fov - responsiveFov) > 0.01) {
      camera.fov = responsiveFov;
      camera.updateProjectionMatrix();
    }

    const paint = smoothRange(p, 0.36, 0.8);
    paintPlane.constant = 0.25 + paint * 6.05;

    rawWallMat.color.lerpColors(
      rawAgedColor,
      rawCleanColor,
      smoothRange(p, 0.16, 0.46),
    );
    terracottaMat.color.lerpColors(
      roofOldColor,
      roofNewColor,
      smoothRange(p, 0.3, 0.9),
    );

    const green = smoothRange(p, 0.42, 0.92);
    leafMats.forEach((material, index) => {
      material.color.lerpColors(
        dryLeafColors[index],
        freshLeafColors[index],
        green,
      );
    });
    palmLeafMat.color.lerpColors(dryPalmColor, freshPalmColor, green);

    glassMat.emissiveIntensity = 0.08 + smoothRange(p, 0.7, 0.98) * 0.5;
    lampMat.emissiveIntensity = 0.12 + smoothRange(p, 0.7, 0.98) * 2.1;

    plants.forEach((plant) => {
      const growth = smoothRange(p, plant.start, plant.start + 0.24);
      const scale = plant.scale * (plant.min + (1 - plant.min) * growth);
      plant.group.scale.setScalar(scale);
    });
    potLeft.scale.setScalar(0.94 + 0.06 * smoothRange(p, 0.35, 0.85));
    potRight.scale.setScalar(0.94 + 0.06 * smoothRange(p, 0.35, 0.85));

    const ladderOpacity =
      smoothRange(p, 0.16, 0.28) * (1 - smoothRange(p, 0.84, 0.94));
    ladderMat.opacity = ladderOpacity;
    ladder.visible = ladderOpacity > 0.04;
    ladder.traverse((child) => {
      if ((child as THREE.Mesh).isMesh) {
        (child as THREE.Mesh).castShadow = ladderOpacity > 0.85;
      }
    });

    sun.intensity = 2.45 + 0.55 * smoothRange(p, 0.3, 0.9);
    hemisphere.intensity = 1.05 + 0.22 * smoothRange(p, 0.2, 0.9);
    renderer.toneMappingExposure =
      0.98 + 0.08 * smoothRange(p, 0.2, 0.9);

    palms.forEach((palm) => {
      palm.crown.rotation.z = Math.sin(time * 0.6 + palm.phase) * 0.028;
      palm.crown.rotation.x = Math.cos(time * 0.45 + palm.phase) * 0.018;
    });
  };

  const render = () => {
    updateScene(currentProgress, elapsed);
    renderer.render(scene, camera);
  };

  const resize = () => {
    const width = canvas.clientWidth || 1;
    const height = canvas.clientHeight || 1;
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
  };

  const setProgress = (progress: number, immediate = false) => {
    targetProgress = clamp01(progress);
    if (immediate) {
      currentProgress = targetProgress;
    }
  };

  const advance = (deltaSeconds: number) => {
    if (options.reducedMotion) return;
    elapsed += deltaSeconds;
    const smoothing = 1 - Math.exp(-deltaSeconds * 5.5);
    currentProgress += (targetProgress - currentProgress) * smoothing;
    if (Math.abs(targetProgress - currentProgress) < 0.0005) {
      currentProgress = targetProgress;
    }
    render();
  };

  const dispose = () => {
    const geometries = new Set<THREE.BufferGeometry>();
    const materials = new Set<THREE.Material>();
    scene.traverse((object) => {
      const mesh = object as THREE.Mesh;
      if (mesh.geometry) geometries.add(mesh.geometry);
      const material = mesh.material;
      if (Array.isArray(material)) {
        material.forEach((entry) => materials.add(entry));
      } else if (material) {
        materials.add(material);
      }
    });
    geometries.forEach((geometry) => geometry.dispose());
    materials.forEach((material) => {
      const standardMaterial = material as THREE.MeshStandardMaterial;
      standardMaterial.map?.dispose();
      material.dispose();
    });
    renderer.dispose();
  };

  return { setProgress, advance, resize, render, dispose };
}
