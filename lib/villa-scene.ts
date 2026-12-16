import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";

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

type Part = {
  geometry: THREE.BufferGeometry;
  matrix?: THREE.Matrix4;
};

type Vec3Tuple = [number, number, number];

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

const clampByte = (value: number) => Math.max(0, Math.min(255, Math.round(value)));

/* ------------------------- Texturas procedurales ------------------------ */

type TextureOptions = {
  srgb?: boolean;
  repeatX?: number;
  repeatY?: number;
};

function createCanvasTexture(
  renderer: THREE.WebGLRenderer,
  size: number,
  draw: (context: CanvasRenderingContext2D, size: number) => void,
  options: TextureOptions = {},
) {
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const context = canvas.getContext("2d");
  if (!context) {
    throw new Error("No se pudo crear la textura procedural");
  }
  draw(context, size);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace =
    options.srgb === false ? THREE.NoColorSpace : THREE.SRGBColorSpace;
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(options.repeatX ?? 1, options.repeatY ?? 1);
  texture.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  return texture;
}

function addPixelGrain(
  context: CanvasRenderingContext2D,
  size: number,
  random: () => number,
  strength: number,
) {
  const image = context.getImageData(0, 0, size, size);
  const data = image.data;
  for (let i = 0; i < data.length; i += 4) {
    const noise = (random() - 0.5) * strength;
    data[i] = clampByte(data[i] + noise);
    data[i + 1] = clampByte(data[i + 1] + noise);
    data[i + 2] = clampByte(data[i + 2] + noise);
  }
  context.putImageData(image, 0, 0);
}

function makeStuccoTextures(
  renderer: THREE.WebGLRenderer,
  options: {
    base: string;
    blotches: string[];
    seed: number;
    repeat: number;
    size: number;
  },
) {
  const { size, base, blotches, seed, repeat } = options;

  const map = createCanvasTexture(
    renderer,
    size,
    (context, s) => {
      context.fillStyle = base;
      context.fillRect(0, 0, s, s);
      const random = seededRandom(seed);

      for (let i = 0; i < 520; i += 1) {
        const radius = s * (0.012 + random() * 0.085);
        const x = random() * s;
        const y = random() * s;
        const color = blotches[Math.floor(random() * blotches.length)];
        context.globalAlpha = 0.035 + random() * 0.07;
        context.fillStyle = color;
        context.beginPath();
        context.arc(x, y, radius, 0, Math.PI * 2);
        context.fill();
      }

      context.lineCap = "round";
      for (let i = 0; i < 64; i += 1) {
        const y = random() * s;
        const x = random() * s * 0.6;
        const length = s * (0.18 + random() * 0.34);
        context.globalAlpha = 0.03 + random() * 0.045;
        context.strokeStyle = random() > 0.5 ? "#ffffff" : "#3d3427";
        context.lineWidth = 1 + random() * 2.4;
        context.beginPath();
        context.moveTo(x, y);
        context.quadraticCurveTo(
          x + length * 0.5,
          y + (random() - 0.5) * s * 0.03,
          x + length,
          y + (random() - 0.5) * s * 0.025,
        );
        context.stroke();
      }

      for (let i = 0; i < 900; i += 1) {
        context.globalAlpha = 0.04 + random() * 0.07;
        context.fillStyle = random() > 0.5 ? "#ffffff" : "#5a4f40";
        const radius = 0.5 + random() * 1.7;
        context.beginPath();
        context.arc(random() * s, random() * s, radius, 0, Math.PI * 2);
        context.fill();
      }
      context.globalAlpha = 1;
      addPixelGrain(context, s, seededRandom(seed + 7), 12);
    },
    { srgb: true, repeatX: repeat, repeatY: repeat },
  );

  const bumpRandomSeed = seed + 211;
  const bumpMap = createCanvasTexture(
    renderer,
    size,
    (context, s) => {
      context.fillStyle = "#808080";
      context.fillRect(0, 0, s, s);
      const random = seededRandom(bumpRandomSeed);

      for (let i = 0; i < 420; i += 1) {
        const radius = s * (0.01 + random() * 0.06);
        const shade = clampByte(108 + random() * 62);
        context.globalAlpha = 0.08 + random() * 0.13;
        context.fillStyle = `rgb(${shade}, ${shade}, ${shade})`;
        context.beginPath();
        context.arc(random() * s, random() * s, radius, 0, Math.PI * 2);
        context.fill();
      }

      context.lineCap = "round";
      for (let i = 0; i < 58; i += 1) {
        const y = random() * s;
        const x = random() * s * 0.6;
        const length = s * (0.18 + random() * 0.32);
        const shade = clampByte(random() > 0.5 ? 178 : 78);
        context.globalAlpha = 0.1 + random() * 0.14;
        context.strokeStyle = `rgb(${shade}, ${shade}, ${shade})`;
        context.lineWidth = 1 + random() * 3;
        context.beginPath();
        context.moveTo(x, y);
        context.quadraticCurveTo(
          x + length * 0.5,
          y + (random() - 0.5) * s * 0.03,
          x + length,
          y + (random() - 0.5) * s * 0.025,
        );
        context.stroke();
      }
      context.globalAlpha = 1;
      addPixelGrain(context, s, seededRandom(bumpRandomSeed + 9), 26);
    },
    { srgb: false, repeatX: repeat, repeatY: repeat },
  );

  return { map, bumpMap };
}

function makeGroundTextures(renderer: THREE.WebGLRenderer, size: number) {
  const repeat = 26;
  const map = createCanvasTexture(
    renderer,
    size,
    (context, s) => {
      context.fillStyle = "#7b9957";
      context.fillRect(0, 0, s, s);
      const random = seededRandom(31);
      const greens = [
        "#6a884b",
        "#8aa662",
        "#5e7b43",
        "#94ad6c",
        "#7f9d5c",
        "#738f52",
      ];
      const earths = ["#8e875f", "#7a7650", "#9c9068"];

      for (let i = 0; i < 170; i += 1) {
        const radius = s * (0.03 + random() * 0.13);
        context.globalAlpha = 0.08 + random() * 0.12;
        context.fillStyle = greens[Math.floor(random() * greens.length)];
        context.beginPath();
        context.arc(random() * s, random() * s, radius, 0, Math.PI * 2);
        context.fill();
      }

      for (let i = 0; i < 26; i += 1) {
        const radius = s * (0.02 + random() * 0.055);
        context.globalAlpha = 0.1 + random() * 0.1;
        context.fillStyle = earths[Math.floor(random() * earths.length)];
        context.beginPath();
        context.ellipse(
          random() * s,
          random() * s,
          radius * 1.4,
          radius,
          random() * Math.PI,
          0,
          Math.PI * 2,
        );
        context.fill();
      }

      for (let i = 0; i < 900; i += 1) {
        const x = random() * s;
        const y = random() * s;
        const length = s * (0.008 + random() * 0.024);
        const angle = Math.PI / 2 + (random() - 0.5) * 1.5;
        context.globalAlpha = 0.18 + random() * 0.3;
        context.strokeStyle =
          random() > 0.18
            ? random() > 0.5
              ? "#9ab573"
              : "#4f6e3b"
            : "#a79a6d";
        context.lineWidth = 1 + (random() > 0.7 ? 1 : 0);
        context.beginPath();
        context.moveTo(x, y);
        context.lineTo(x + Math.cos(angle) * length, y + Math.sin(angle) * length);
        context.stroke();
      }

      context.globalAlpha = 1;
      addPixelGrain(context, s, seededRandom(47), 22);
    },
    { srgb: true, repeatX: repeat, repeatY: repeat },
  );

  const bumpRandomSeed = 133;
  const bumpMap = createCanvasTexture(
    renderer,
    size,
    (context, s) => {
      context.fillStyle = "#808080";
      context.fillRect(0, 0, s, s);
      const random = seededRandom(bumpRandomSeed);
      for (let i = 0; i < 140; i += 1) {
        const radius = s * (0.025 + random() * 0.11);
        const shade = clampByte(104 + random() * 72);
        context.globalAlpha = 0.12 + random() * 0.16;
        context.fillStyle = `rgb(${shade}, ${shade}, ${shade})`;
        context.beginPath();
        context.arc(random() * s, random() * s, radius, 0, Math.PI * 2);
        context.fill();
      }
      for (let i = 0; i < 1300; i += 1) {
        const x = random() * s;
        const y = random() * s;
        const length = s * (0.008 + random() * 0.026);
        const angle = Math.PI / 2 + (random() - 0.5) * 1.5;
        const shade = clampByte(random() > 0.5 ? 196 : 66);
        context.globalAlpha = 0.22 + random() * 0.3;
        context.strokeStyle = `rgb(${shade}, ${shade}, ${shade})`;
        context.lineWidth = 1;
        context.beginPath();
        context.moveTo(x, y);
        context.lineTo(x + Math.cos(angle) * length, y + Math.sin(angle) * length);
        context.stroke();
      }
      context.globalAlpha = 1;
      addPixelGrain(context, s, seededRandom(bumpRandomSeed + 3), 30);
    },
    { srgb: false, repeatX: repeat, repeatY: repeat },
  );

  return { map, bumpMap };
}

function makeMountainTextures(renderer: THREE.WebGLRenderer, size: number) {
  const map = createCanvasTexture(
    renderer,
    size,
    (context, s) => {
      context.fillStyle = "#d9dcd2";
      context.fillRect(0, 0, s, s);
      const random = seededRandom(401);
      const speckles = ["#b8c0ac", "#eef1e4", "#9fa995", "#cdd3c2", "#c4ccb6"];
      for (let i = 0; i < 260; i += 1) {
        const radius = s * (0.025 + random() * 0.1);
        context.globalAlpha = 0.12 + random() * 0.22;
        context.fillStyle = speckles[Math.floor(random() * speckles.length)];
        context.beginPath();
        context.arc(random() * s, random() * s, radius, 0, Math.PI * 2);
        context.fill();
      }
      for (let i = 0; i < 1700; i += 1) {
        const x = random() * s;
        const y = random() * s;
        const r = s * (0.002 + random() * 0.006);
        const shade = random() > 0.5 ? "#eef3e6" : "#98a48f";
        context.globalAlpha = 0.2 + random() * 0.35;
        context.fillStyle = shade;
        context.beginPath();
        context.arc(x, y, r, 0, Math.PI * 2);
        context.fill();
      }
      context.globalAlpha = 1;
    },
    { srgb: true, repeatX: 14, repeatY: 3 },
  );

  const bumpMap = createCanvasTexture(
    renderer,
    size,
    (context, s) => {
      context.fillStyle = "#808080";
      context.fillRect(0, 0, s, s);
      const random = seededRandom(409);
      for (let i = 0; i < 280; i += 1) {
        const radius = s * (0.012 + random() * 0.07);
        const shade = clampByte(88 + random() * 88);
        context.globalAlpha = 0.18 + random() * 0.24;
        context.fillStyle = `rgb(${shade}, ${shade}, ${shade})`;
        context.beginPath();
        context.arc(random() * s, random() * s, radius, 0, Math.PI * 2);
        context.fill();
      }
      context.globalAlpha = 1;
      addPixelGrain(context, s, seededRandom(419), 34);
    },
    { srgb: false, repeatX: 14, repeatY: 3 },
  );

  return { map, bumpMap };
}

function makeSeaTexture(renderer: THREE.WebGLRenderer, size: number) {
  return createCanvasTexture(
    renderer,
    size,
    (context, s) => {
      const gradient = context.createLinearGradient(0, 0, 0, s);
      gradient.addColorStop(0, "#5aa7bd");
      gradient.addColorStop(0.55, "#3f8ea9");
      gradient.addColorStop(1, "#2f7b97");
      context.fillStyle = gradient;
      context.fillRect(0, 0, s, s);
      const random = seededRandom(431);
      for (let i = 0; i < 220; i += 1) {
        const y = random() * s;
        const x = random() * s;
        const width = s * (0.03 + random() * 0.2);
        context.globalAlpha = 0.06 + random() * 0.22;
        context.fillStyle = random() > 0.4 ? "#9ed7e2" : "#2a708c";
        context.fillRect(x, y, width, 1 + random() * 2.2);
      }
      context.globalAlpha = 1;
    },
    { srgb: true, repeatX: 4, repeatY: 2 },
  );
}

function makeGrassTextures(renderer: THREE.WebGLRenderer, size: number) {
  const repeatX = 14;
  const repeatY = 9;
  const strokes = 2600;
  const map = createCanvasTexture(
    renderer,
    size,
    (context, s) => {
      context.fillStyle = "#84a15b";
      context.fillRect(0, 0, s, s);
      const random = seededRandom(59);
      const tones = ["#789650", "#93ad68", "#6d8a48", "#a1b876", "#809b56", "#98b16c"];

      for (let i = 0; i < 180; i += 1) {
        const radius = s * (0.03 + random() * 0.11);
        context.globalAlpha = 0.08 + random() * 0.1;
        context.fillStyle = tones[Math.floor(random() * tones.length)];
        context.beginPath();
        context.arc(random() * s, random() * s, radius, 0, Math.PI * 2);
        context.fill();
      }

      context.lineWidth = 1;
      for (let i = 0; i < strokes; i += 1) {
        const x = random() * s;
        const y = random() * s;
        const length = s * (0.008 + random() * 0.022);
        const angle = Math.PI / 2 + (random() - 0.5) * 0.95;
        context.globalAlpha = 0.16 + random() * 0.28;
        context.strokeStyle = tones[Math.floor(random() * tones.length)];
        context.beginPath();
        context.moveTo(x, y);
        context.lineTo(x + Math.cos(angle) * length, y + Math.sin(angle) * length);
        context.stroke();
      }

      context.globalAlpha = 1;
      addPixelGrain(context, s, seededRandom(71), 14);
    },
    { srgb: true, repeatX, repeatY },
  );

  const bumpMap = createCanvasTexture(
    renderer,
    size,
    (context, s) => {
      context.fillStyle = "#808080";
      context.fillRect(0, 0, s, s);
      const random = seededRandom(89);
      for (let i = 0; i < 900; i += 1) {
        const x = random() * s;
        const y = random() * s;
        const length = s * (0.01 + random() * 0.03);
        const angle = Math.PI / 2 + (random() - 0.5) * 0.9;
        const shade = clampByte(random() > 0.5 ? 190 : 76);
        context.globalAlpha = 0.2 + random() * 0.28;
        context.strokeStyle = `rgb(${shade}, ${shade}, ${shade})`;
        context.beginPath();
        context.moveTo(x, y);
        context.lineTo(x + Math.cos(angle) * length, y + Math.sin(angle) * length);
        context.stroke();
      }
      context.globalAlpha = 1;
      addPixelGrain(context, s, seededRandom(97), 26);
    },
    { srgb: false, repeatX, repeatY },
  );

  return { map, bumpMap };
}

function makeRoofTileTextures(renderer: THREE.WebGLRenderer, size: number) {
  const columns = 4;
  const rows = 4;
  const map = createCanvasTexture(
    renderer,
    size,
    (context, s) => {
      context.fillStyle = "#f2ede6";
      context.fillRect(0, 0, s, s);
      const random = seededRandom(103);
      const cellW = s / columns;
      const cellH = s / rows;

      for (let row = 0; row < rows; row += 1) {
        for (let col = 0; col < columns; col += 1) {
          const x = col * cellW;
          const y = row * cellH;
          const brightness = clampByte(232 + random() * 20);
          context.fillStyle = `rgb(${brightness}, ${brightness - 3}, ${brightness - 8})`;
          context.fillRect(x, y, cellW, cellH);

          const barrel = context.createLinearGradient(x, 0, x + cellW, 0);
          barrel.addColorStop(0, "rgba(62, 52, 42, 0.32)");
          barrel.addColorStop(0.16, "rgba(255, 250, 240, 0.16)");
          barrel.addColorStop(0.5, "rgba(255, 252, 244, 0.36)");
          barrel.addColorStop(0.84, "rgba(255, 250, 240, 0.16)");
          barrel.addColorStop(1, "rgba(62, 52, 42, 0.32)");
          context.fillStyle = barrel;
          context.fillRect(x, y, cellW, cellH);

          const overlap = context.createLinearGradient(0, y + cellH * 0.78, 0, y + cellH);
          overlap.addColorStop(0, "rgba(48, 38, 28, 0)");
          overlap.addColorStop(1, "rgba(48, 38, 28, 0.42)");
          context.fillStyle = overlap;
          context.fillRect(x, y + cellH * 0.78, cellW, cellH * 0.22);

          context.strokeStyle = "rgba(52, 42, 32, 0.5)";
          context.lineWidth = 2;
          context.beginPath();
          context.moveTo(x, y + cellH - 1);
          context.lineTo(x + cellW, y + cellH - 1);
          context.stroke();

          for (let i = 0; i < 12; i += 1) {
            context.globalAlpha = 0.12 + random() * 0.18;
            context.fillStyle = random() > 0.5 ? "#ffffff" : "#4a3e31";
            context.beginPath();
            context.arc(
              x + random() * cellW,
              y + random() * cellH,
              0.6 + random() * 1.4,
              0,
              Math.PI * 2,
            );
            context.fill();
          }
          context.globalAlpha = 1;
        }
      }
      addPixelGrain(context, s, seededRandom(107), 10);
    },
    { srgb: true },
  );

  const bumpMap = createCanvasTexture(
    renderer,
    size,
    (context, s) => {
      context.fillStyle = "#6e6e6e";
      context.fillRect(0, 0, s, s);
      const cellW = s / columns;
      const cellH = s / rows;
      for (let row = 0; row < rows; row += 1) {
        for (let col = 0; col < columns; col += 1) {
          const x = col * cellW;
          const y = row * cellH;
          const barrel = context.createLinearGradient(x, 0, x + cellW, 0);
          barrel.addColorStop(0, "#1c1c1c");
          barrel.addColorStop(0.18, "#9a9a9a");
          barrel.addColorStop(0.5, "#f4f4f4");
          barrel.addColorStop(0.82, "#9a9a9a");
          barrel.addColorStop(1, "#1c1c1c");
          context.fillStyle = barrel;
          context.fillRect(x, y, cellW, cellH);

          const overlap = context.createLinearGradient(0, y + cellH * 0.76, 0, y + cellH);
          overlap.addColorStop(0, "rgba(20, 20, 20, 0)");
          overlap.addColorStop(1, "rgba(20, 20, 20, 0.85)");
          context.fillStyle = overlap;
          context.fillRect(x, y + cellH * 0.76, cellW, cellH * 0.24);
        }
      }
      addPixelGrain(context, s, seededRandom(109), 18);
    },
    { srgb: false },
  );

  return { map, bumpMap };
}

function makeStoneTextures(renderer: THREE.WebGLRenderer, size: number) {
  const map = createCanvasTexture(
    renderer,
    size,
    (context, s) => {
      context.fillStyle = "#eadcc5";
      context.fillRect(0, 0, s, s);
      const random = seededRandom(127);
      const tones = ["#d8c7ac", "#f3e8d4", "#cdbb9f", "#e2d3b9", "#bfae93"];

      for (let i = 0; i < 120; i += 1) {
        const radius = s * (0.03 + random() * 0.12);
        context.globalAlpha = 0.08 + random() * 0.12;
        context.fillStyle = tones[Math.floor(random() * tones.length)];
        context.beginPath();
        context.arc(random() * s, random() * s, radius, 0, Math.PI * 2);
        context.fill();
      }

      context.lineCap = "round";
      for (let i = 0; i < 26; i += 1) {
        let x = random() * s;
        let y = random() * s;
        context.globalAlpha = 0.12 + random() * 0.12;
        context.strokeStyle = random() > 0.5 ? "#a8957a" : "#f7efe1";
        context.lineWidth = 0.8 + random() * 1.6;
        context.beginPath();
        context.moveTo(x, y);
        for (let step = 0; step < 4; step += 1) {
          x += (random() - 0.5) * s * 0.14;
          y += (random() - 0.5) * s * 0.1 + s * 0.03;
          context.lineTo(x, y);
        }
        context.stroke();
      }

      for (let i = 0; i < 320; i += 1) {
        context.globalAlpha = 0.15 + random() * 0.2;
        context.fillStyle = random() > 0.5 ? "#fbf4e8" : "#9d8a6f";
        const radius = 0.5 + random() * 1.5;
        context.beginPath();
        context.arc(random() * s, random() * s, radius, 0, Math.PI * 2);
        context.fill();
      }
      context.globalAlpha = 1;
      addPixelGrain(context, s, seededRandom(131), 16);
    },
    { srgb: true },
  );

  const bumpMap = createCanvasTexture(
    renderer,
    size,
    (context, s) => {
      context.fillStyle = "#808080";
      context.fillRect(0, 0, s, s);
      const random = seededRandom(137);
      for (let i = 0; i < 90; i += 1) {
        const radius = s * (0.025 + random() * 0.1);
        const shade = clampByte(96 + random() * 82);
        context.globalAlpha = 0.14 + random() * 0.14;
        context.fillStyle = `rgb(${shade}, ${shade}, ${shade})`;
        context.beginPath();
        context.arc(random() * s, random() * s, radius, 0, Math.PI * 2);
        context.fill();
      }
      context.lineCap = "round";
      for (let i = 0; i < 22; i += 1) {
        let x = random() * s;
        let y = random() * s;
        const shade = clampByte(random() > 0.5 ? 176 : 58);
        context.globalAlpha = 0.3 + random() * 0.25;
        context.strokeStyle = `rgb(${shade}, ${shade}, ${shade})`;
        context.lineWidth = 1 + random() * 2;
        context.beginPath();
        context.moveTo(x, y);
        for (let step = 0; step < 4; step += 1) {
          x += (random() - 0.5) * s * 0.14;
          y += (random() - 0.5) * s * 0.1 + s * 0.03;
          context.lineTo(x, y);
        }
        context.stroke();
      }
      context.globalAlpha = 1;
      addPixelGrain(context, s, seededRandom(139), 26);
    },
    { srgb: false },
  );

  return { map, bumpMap };
}

function makePorchTileTextures(renderer: THREE.WebGLRenderer, size: number) {
  const repeatX = 4;
  const repeatY = 1.6;
  const cells = 2;
  const map = createCanvasTexture(
    renderer,
    size,
    (context, s) => {
      context.fillStyle = "#b7a589";
      context.fillRect(0, 0, s, s);
      const random = seededRandom(149);
      const tones = ["#e7dac3", "#efe4d0", "#dfd0b7", "#e9ddc8", "#d9c9af"];
      const cellW = s / cells;
      const cellH = s / cells;
      const inset = s * 0.018;

      for (let row = 0; row < cells; row += 1) {
        for (let col = 0; col < cells; col += 1) {
          const x = col * cellW + inset;
          const y = row * cellH + inset;
          const w = cellW - inset * 2;
          const h = cellH - inset * 2;
          const base = tones[Math.floor(random() * tones.length)];
          const gradient = context.createLinearGradient(x, y, x + w, y + h);
          gradient.addColorStop(0, base);
          gradient.addColorStop(1, "#d4c2a7");
          context.fillStyle = gradient;
          context.fillRect(x, y, w, h);

          context.strokeStyle = "rgba(255, 250, 240, 0.35)";
          context.lineWidth = 2;
          context.strokeRect(x + 1, y + 1, w - 2, h - 2);

          for (let i = 0; i < 26; i += 1) {
            context.globalAlpha = 0.1 + random() * 0.16;
            context.fillStyle = random() > 0.5 ? "#fff8ec" : "#8e7a5f";
            context.beginPath();
            context.arc(
              x + random() * w,
              y + random() * h,
              0.7 + random() * 2,
              0,
              Math.PI * 2,
            );
            context.fill();
          }
          context.globalAlpha = 1;
        }
      }
      addPixelGrain(context, s, seededRandom(151), 14);
    },
    { srgb: true, repeatX, repeatY },
  );

  const bumpMap = createCanvasTexture(
    renderer,
    size,
    (context, s) => {
      context.fillStyle = "#4a4a4a";
      context.fillRect(0, 0, s, s);
      const cellW = s / cells;
      const cellH = s / cells;
      const inset = s * 0.018;
      const random = seededRandom(157);
      for (let row = 0; row < cells; row += 1) {
        for (let col = 0; col < cells; col += 1) {
          const x = col * cellW + inset;
          const y = row * cellH + inset;
          const w = cellW - inset * 2;
          const h = cellH - inset * 2;
          const shade = clampByte(168 + random() * 40);
          context.fillStyle = `rgb(${shade}, ${shade}, ${shade})`;
          context.fillRect(x, y, w, h);
          for (let i = 0; i < 18; i += 1) {
            context.globalAlpha = 0.2 + random() * 0.2;
            context.fillStyle = random() > 0.5 ? "#e0e0e0" : "#8c8c8c";
            context.beginPath();
            context.arc(x + random() * w, y + random() * h, 0.8 + random() * 2, 0, Math.PI * 2);
            context.fill();
          }
          context.globalAlpha = 1;
        }
      }
      addPixelGrain(context, s, seededRandom(163), 16);
    },
    { srgb: false, repeatX, repeatY },
  );

  return { map, bumpMap };
}

function makeGlassTexture(renderer: THREE.WebGLRenderer, size: number) {
  return createCanvasTexture(renderer, size, (context, s) => {
    const base = context.createLinearGradient(0, 0, 0, s);
    base.addColorStop(0, "#243f3e");
    base.addColorStop(0.55, "#2c4a47");
    base.addColorStop(1, "#355650");
    context.fillStyle = base;
    context.fillRect(0, 0, s, s);

    const warm = context.createLinearGradient(0, s * 0.5, 0, s);
    warm.addColorStop(0, "rgba(255, 190, 120, 0)");
    warm.addColorStop(1, "rgba(255, 190, 120, 0.16)");
    context.fillStyle = warm;
    context.fillRect(0, 0, s, s);

    context.save();
    context.translate(s * 0.5, s * 0.5);
    context.rotate(-0.6);
    const streak = context.createLinearGradient(-s * 0.5, 0, s * 0.5, 0);
    streak.addColorStop(0, "rgba(255, 250, 235, 0)");
    streak.addColorStop(0.42, "rgba(255, 250, 235, 0)");
    streak.addColorStop(0.5, "rgba(255, 250, 235, 0.2)");
    streak.addColorStop(0.58, "rgba(255, 250, 235, 0)");
    streak.addColorStop(1, "rgba(255, 250, 235, 0)");
    context.fillStyle = streak;
    context.fillRect(-s, -s * 0.45, s * 2, s * 0.9);
    context.restore();
  });
}

function makeLeafBumpTexture(renderer: THREE.WebGLRenderer, size: number) {
  const random = seededRandom(173);
  return createCanvasTexture(
    renderer,
    size,
    (context, s) => {
      context.fillStyle = "#808080";
      context.fillRect(0, 0, s, s);
      for (let i = 0; i < 1400; i += 1) {
        const shade = clampByte(random() > 0.5 ? 196 : 58);
        context.globalAlpha = 0.2 + random() * 0.3;
        context.fillStyle = `rgb(${shade}, ${shade}, ${shade})`;
        const x = random() * s;
        const y = random() * s;
        const rx = 1 + random() * 3;
        context.beginPath();
        context.ellipse(x, y, rx, rx * 0.45, random() * Math.PI, 0, Math.PI * 2);
        context.fill();
      }
      context.globalAlpha = 1;
      addPixelGrain(context, s, seededRandom(179), 20);
    },
    { srgb: false, repeatX: 2, repeatY: 2 },
  );
}

function makeBarkBumpTexture(renderer: THREE.WebGLRenderer, size: number) {
  const random = seededRandom(191);
  return createCanvasTexture(
    renderer,
    size,
    (context, s) => {
      context.fillStyle = "#808080";
      context.fillRect(0, 0, s, s);
      context.lineCap = "round";
      for (let i = 0; i < 420; i += 1) {
        const x = random() * s;
        const y = random() * s;
        const length = s * (0.08 + random() * 0.3);
        const shade = clampByte(random() > 0.5 ? 196 : 56);
        context.globalAlpha = 0.16 + random() * 0.22;
        context.strokeStyle = `rgb(${shade}, ${shade}, ${shade})`;
        context.lineWidth = 0.8 + random() * 2;
        context.beginPath();
        context.moveTo(x, y);
        context.quadraticCurveTo(
          x + (random() - 0.5) * s * 0.04,
          y + length * 0.5,
          x + (random() - 0.5) * s * 0.05,
          y + length,
        );
        context.stroke();
      }
      context.globalAlpha = 1;
      addPixelGrain(context, s, seededRandom(193), 22);
    },
    { srgb: false, repeatX: 2, repeatY: 1 },
  );
}

/* ------------------------- Geometría reutilizable ----------------------- */

function makeMatrix(
  x = 0,
  y = 0,
  z = 0,
  rx = 0,
  ry = 0,
  rz = 0,
  sx = 1,
  sy = sx,
  sz = sx,
) {
  return new THREE.Matrix4().compose(
    new THREE.Vector3(x, y, z),
    new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)),
    new THREE.Vector3(sx, sy, sz),
  );
}

function mergeParts(parts: Part[]) {
  if (parts.length === 0) {
    throw new Error("No hay geometrías para fusionar");
  }
  const prepared = parts.map(({ geometry, matrix }) => {
    const clone = geometry.index ? geometry.toNonIndexed() : geometry.clone();
    if (matrix) clone.applyMatrix4(matrix);
    return clone;
  });
  const merged = mergeGeometries(prepared, false);
  prepared.forEach((geometry) => geometry.dispose());
  if (!merged) {
    throw new Error("No se pudo fusionar la geometría");
  }
  return merged;
}

function limbPart(
  parts: Part[],
  start: THREE.Vector3,
  end: THREE.Vector3,
  radiusStart: number,
  radiusEnd: number,
  radialSegments = 7,
) {
  const direction = new THREE.Vector3().subVectors(end, start);
  const length = direction.length();
  if (length < 0.0001) return;
  const geometry = new THREE.CylinderGeometry(
    radiusEnd,
    radiusStart,
    length,
    radialSegments,
    1,
  );
  const quaternion = new THREE.Quaternion().setFromUnitVectors(
    new THREE.Vector3(0, 1, 0),
    direction.normalize(),
  );
  const matrix = new THREE.Matrix4().compose(
    new THREE.Vector3().addVectors(start, end).multiplyScalar(0.5),
    quaternion,
    new THREE.Vector3(1, 1, 1),
  );
  parts.push({ geometry, matrix });
}

function makeBlobGeometry(seed: number, detail: number) {
  const geometry = new THREE.IcosahedronGeometry(1, detail);
  const position = geometry.attributes.position as THREE.BufferAttribute;
  const phase = seed * 1.37 + 0.6;
  const vertex = new THREE.Vector3();
  for (let i = 0; i < position.count; i += 1) {
    vertex.fromBufferAttribute(position, i);
    const noise =
      1 +
      0.14 * Math.sin(vertex.x * 2.6 + phase) * Math.cos(vertex.y * 2.2 + phase * 1.7) +
      0.11 * Math.sin(vertex.z * 3.1 + phase * 0.6) +
      0.06 * Math.cos(vertex.x * 4.3 - vertex.z * 3.9 + phase);
    vertex.multiplyScalar(noise);
    position.setXYZ(i, vertex.x, vertex.y, vertex.z);
  }
  position.needsUpdate = true;
  return geometry;
}

class GeometryBatcher {
  private buckets = new Map<THREE.Material, THREE.BufferGeometry[]>();

  add(material: THREE.Material, geometry: THREE.BufferGeometry) {
    const list = this.buckets.get(material);
    if (list) list.push(geometry);
    else this.buckets.set(material, [geometry]);
  }

  box(
    material: THREE.Material,
    width: number,
    height: number,
    depth: number,
    x: number,
    y: number,
    z: number,
    rotation?: Vec3Tuple,
  ) {
    const geometry = new THREE.BoxGeometry(width, height, depth);
    geometry.applyMatrix4(
      makeMatrix(
        x,
        y,
        z,
        rotation?.[0] ?? 0,
        rotation?.[1] ?? 0,
        rotation?.[2] ?? 0,
      ),
    );
    this.add(material, geometry);
  }

  roundedBox(
    material: THREE.Material,
    width: number,
    height: number,
    depth: number,
    x: number,
    y: number,
    z: number,
    radius = 0.03,
    rotation?: Vec3Tuple,
  ) {
    const safeRadius = Math.min(radius, Math.min(width, height, depth) * 0.45);
    const geometry = new RoundedBoxGeometry(width, height, depth, 2, safeRadius);
    geometry.applyMatrix4(
      makeMatrix(
        x,
        y,
        z,
        rotation?.[0] ?? 0,
        rotation?.[1] ?? 0,
        rotation?.[2] ?? 0,
      ),
    );
    this.add(material, geometry);
  }

  cylinder(
    material: THREE.Material,
    radiusTop: number,
    radiusBottom: number,
    height: number,
    radialSegments: number,
    x: number,
    y: number,
    z: number,
    rotation?: Vec3Tuple,
  ) {
    const geometry = new THREE.CylinderGeometry(
      radiusTop,
      radiusBottom,
      height,
      radialSegments,
    );
    geometry.applyMatrix4(
      makeMatrix(
        x,
        y,
        z,
        rotation?.[0] ?? 0,
        rotation?.[1] ?? 0,
        rotation?.[2] ?? 0,
      ),
    );
    this.add(material, geometry);
  }

  build(parent: THREE.Object3D, castShadow = true, receiveShadow = true) {
    this.buckets.forEach((geometries, material) => {
      const prepared = geometries.map((geometry) => {
        const nonIndexed = geometry.index ? geometry.toNonIndexed() : geometry;
        if (nonIndexed !== geometry) geometry.dispose();
        return nonIndexed;
      });
      const merged = mergeGeometries(prepared, false);
      prepared.forEach((geometry) => geometry.dispose());
      if (!merged) {
        throw new Error("No se pudo fusionar la geometría de la escena");
      }
      const mesh = new THREE.Mesh(merged, material);
      mesh.castShadow = castShadow;
      mesh.receiveShadow = receiveShadow;
      parent.add(mesh);
    });
    this.buckets.clear();
  }
}

export function createVillaScene(
  canvas: HTMLCanvasElement,
  options: VillaSceneOptions = {},
): VillaSceneHandle {
  const isCompact = window.innerWidth < 768;
  const textureSize = isCompact ? 256 : 512;

  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: true,
    powerPreference: "high-performance",
  });
  renderer.setPixelRatio(
    Math.min(window.devicePixelRatio || 1, isCompact ? 1.75 : 2),
  );
  renderer.setClearColor(0x000000, 0);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.02;
  renderer.localClippingEnabled = true;

  const scene = new THREE.Scene();
  scene.fog = new THREE.Fog(0xd2e4e2, 46, 175);

  const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 240);
  const cameraPosition = new THREE.Vector3();
  const cameraTarget = new THREE.Vector3();
  const cameraOffset = new THREE.Vector3();

  /* ------------------------------ Texturas ------------------------------ */

  const rawStucco = makeStuccoTextures(renderer, {
    base: "#b9ae9c",
    blotches: ["#8f8472", "#d0c4af", "#756b5b", "#a39784", "#6b6253"],
    seed: 7,
    repeat: 2,
    size: textureSize,
  });
  const creamStucco = makeStuccoTextures(renderer, {
    base: "#f2eadc",
    blotches: ["#fffaf0", "#e4d8c4", "#d9ccb6", "#fcf6ea", "#eae0ce"],
    seed: 19,
    repeat: 2,
    size: textureSize,
  });
  const groundTextures = makeGroundTextures(renderer, textureSize);
  const grassTextures = makeGrassTextures(renderer, textureSize);
  const roofTextures = makeRoofTileTextures(renderer, textureSize);
  const stoneTextures = makeStoneTextures(
    renderer,
    Math.min(textureSize, 256),
  );
  const porchTextures = makePorchTileTextures(renderer, 256);
  const glassTexture = makeGlassTexture(renderer, 256);
  const leafBump = makeLeafBumpTexture(renderer, 256);
  const barkBump = makeBarkBumpTexture(renderer, 256);
  const mountainTextures = makeMountainTextures(renderer, 256);
  const seaTexture = makeSeaTexture(renderer, 256);

  const paintPlane = new THREE.Plane(new THREE.Vector3(0, -1, 0), 0.25);

  const standard = (params: THREE.MeshStandardMaterialParameters) =>
    new THREE.MeshStandardMaterial({
      roughness: 0.92,
      metalness: 0,
      ...params,
    });

  const rawWallMat = standard({
    map: rawStucco.map,
    bumpMap: rawStucco.bumpMap,
    bumpScale: 0.05,
    color: 0xcfc4b1,
    roughness: 0.98,
  });
  const paintMat = standard({
    map: creamStucco.map,
    bumpMap: creamStucco.bumpMap,
    bumpScale: 0.035,
    color: 0xffffff,
    roughness: 0.9,
    clippingPlanes: [paintPlane],
    clipShadows: true,
  });
  const stoneMat = standard({
    color: 0xd6c6ab,
    roughness: 0.96,
    bumpMap: stoneTextures.bumpMap,
    bumpScale: 0.025,
  });
  const stepMat = standard({
    color: 0xe7dac3,
    roughness: 0.92,
    bumpMap: stoneTextures.bumpMap,
    bumpScale: 0.02,
  });
  const trimMat = standard({
    color: 0xf0e5d2,
    roughness: 0.88,
    bumpMap: creamStucco.bumpMap,
    bumpScale: 0.02,
  });
  const terracottaMat = standard({ color: 0x977f69, roughness: 0.88 });
  const roofMat = standard({
    map: roofTextures.map,
    bumpMap: roofTextures.bumpMap,
    bumpScale: 0.07,
    color: 0xa95a3c,
    roughness: 0.86,
  });
  const woodMat = standard({
    color: 0xa07b50,
    roughness: 0.86,
    bumpMap: barkBump,
    bumpScale: 0.025,
  });
  const darkWoodMat = standard({ color: 0x5d4630, roughness: 0.86 });
  const tealMat = standard({ color: 0x3f5d56, roughness: 0.72 });
  const tealPanelMat = standard({ color: 0x38534c, roughness: 0.68 });
  const glassMat = standard({
    map: glassTexture,
    color: 0xffffff,
    roughness: 0.16,
    metalness: 0.25,
    emissive: new THREE.Color(0xffb35e),
    emissiveIntensity: 0.08,
  });
  const groundMat = standard({
    map: groundTextures.map,
    bumpMap: groundTextures.bumpMap,
    bumpScale: 0.09,
    color: 0xffffff,
    roughness: 1,
  });
  const lawnMat = standard({
    map: grassTextures.map,
    bumpMap: grassTextures.bumpMap,
    bumpScale: 0.06,
    color: 0xffffff,
    roughness: 1,
  });
  const pathMat = standard({
    map: stoneTextures.map,
    bumpMap: stoneTextures.bumpMap,
    bumpScale: 0.035,
    color: 0xffffff,
    roughness: 0.95,
  });
  const porchTileMat = standard({
    map: porchTextures.map,
    bumpMap: porchTextures.bumpMap,
    bumpScale: 0.025,
    color: 0xffffff,
    roughness: 0.82,
  });
  const trunkMat = standard({
    color: 0x8c6f4e,
    roughness: 0.95,
    bumpMap: barkBump,
    bumpScale: 0.03,
  });
  const palmLeafMat = standard({
    color: 0x4f7f3f,
    roughness: 0.9,
    bumpMap: leafBump,
    bumpScale: 0.02,
    side: THREE.DoubleSide,
  });
  const leafMats = [
    standard({
      color: 0x4f7a43,
      roughness: 0.95,
      bumpMap: leafBump,
      bumpScale: 0.03,
    }),
    standard({
      color: 0x6d9855,
      roughness: 0.95,
      bumpMap: leafBump,
      bumpScale: 0.03,
    }),
    standard({
      color: 0x3f6a3c,
      roughness: 0.95,
      bumpMap: leafBump,
      bumpScale: 0.03,
    }),
  ];
  const cypressMat = standard({
    color: 0x3f6a3d,
    roughness: 0.95,
    bumpMap: leafBump,
    bumpScale: 0.03,
  });
  const potMat = standard({
    color: 0xb9653f,
    roughness: 0.9,
    bumpMap: stoneTextures.bumpMap,
    bumpScale: 0.02,
  });
  const soilMat = standard({ color: 0x4f3b2b, roughness: 1 });
  const brassMat = standard({
    color: 0xc79a52,
    roughness: 0.35,
    metalness: 0.6,
  });
  const ironMat = standard({
    color: 0x3b3229,
    roughness: 0.55,
    metalness: 0.45,
  });
  const lampMat = standard({
    color: 0xfff0d0,
    emissive: new THREE.Color(0xffb45e),
    emissiveIntensity: 0.15,
    roughness: 0.6,
  });
  const pebbleMat = standard({
    color: 0x9d998c,
    roughness: 0.95,
    bumpMap: stoneTextures.bumpMap,
    bumpScale: 0.02,
  });
  const grassBladeMat = standard({
    vertexColors: true,
    roughness: 0.95,
    side: THREE.DoubleSide,
  });
  const ladderMat = standard({
    color: 0xa67f4f,
    roughness: 0.88,
    transparent: true,
    opacity: 0,
  });
  ladderMat.depthWrite = true;

  const dryLeafColors = [
    new THREE.Color(0x8f936d),
    new THREE.Color(0x9a9f78),
    new THREE.Color(0x848963),
  ];
  const freshLeafColors = [
    new THREE.Color(0x4f7a43),
    new THREE.Color(0x6d9855),
    new THREE.Color(0x3f6a3c),
  ];
  const dryPalmColor = new THREE.Color(0x8e906c);
  const freshPalmColor = new THREE.Color(0x4f7f3f);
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

  const addCylinderBetween = (
    parent: THREE.Object3D,
    start: THREE.Vector3,
    end: THREE.Vector3,
    radius: number,
    material: THREE.Material,
    radialSegments = 8,
  ) => {
    const direction = new THREE.Vector3().subVectors(end, start);
    const length = direction.length();
    const mesh = new THREE.Mesh(
      new THREE.CylinderGeometry(radius, radius, length, radialSegments),
      material,
    );
    mesh.position
      .copy(start)
      .add(end)
      .multiplyScalar(0.5);
    mesh.quaternion.setFromUnitVectors(
      new THREE.Vector3(0, 1, 0),
      direction.normalize(),
    );
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    parent.add(mesh);
    return mesh;
  };

  const addHipRoof = (
    parent: THREE.Object3D,
    width: number,
    depth: number,
    height: number,
    x: number,
    baseY: number,
    z: number,
  ) => {
    const hw = width / 2;
    const hd = depth / 2;
    const alongX = width >= depth;
    const ridgeLen = Math.max(Math.abs(width - depth), 0.2);
    const halfRidge = ridgeLen / 2;
    const slope = Math.hypot(Math.min(hw, hd), height);
    const tileAcross = 1.68;
    const tileSlope = 1.55;

    const positions: number[] = [];
    const uvs: number[] = [];

    const addTriangle = (
      a: Vec3Tuple,
      b: Vec3Tuple,
      c: Vec3Tuple,
      face: "front" | "back" | "side",
    ) => {
      const verts = [a, b, c];
      verts.forEach((point) => {
        positions.push(point[0], point[1], point[2]);
      });
      verts.forEach((point) => {
        let u: number;
        let v: number;
        if (alongX) {
          u =
            face === "side"
              ? (point[2] + hd) / tileAcross
              : (point[0] + hw) / tileAcross;
          v = ((1 - Math.abs(point[2]) / hd) * slope) / tileSlope;
        } else {
          u =
            face === "side"
              ? (point[2] + hd) / tileAcross
              : (point[0] + hw) / tileAcross;
          v = ((1 - Math.abs(point[0]) / hw) * slope) / tileSlope;
        }
        uvs.push(u, v);
      });
    };

    const FL: Vec3Tuple = [-hw, 0, hd];
    const FR: Vec3Tuple = [hw, 0, hd];
    const BR: Vec3Tuple = [hw, 0, -hd];
    const BL: Vec3Tuple = [-hw, 0, -hd];

    if (alongX) {
      const R1: Vec3Tuple = [-halfRidge, height, 0];
      const R2: Vec3Tuple = [halfRidge, height, 0];
      addTriangle(FL, FR, R2, "front");
      addTriangle(FL, R2, R1, "front");
      addTriangle(BR, BL, R1, "back");
      addTriangle(BR, R1, R2, "back");
      addTriangle(FR, BR, R2, "side");
      addTriangle(BL, FL, R1, "side");
    } else {
      const R1: Vec3Tuple = [0, height, -halfRidge];
      const R2: Vec3Tuple = [0, height, halfRidge];
      addTriangle(FL, FR, R2, "front");
      addTriangle(BR, BL, R1, "back");
      addTriangle(FR, BR, R1, "side");
      addTriangle(FR, R1, R2, "side");
      addTriangle(BL, FL, R2, "side");
      addTriangle(BL, R2, R1, "side");
    }

    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute(
      "position",
      new THREE.Float32BufferAttribute(positions, 3),
    );
    geometry.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
    geometry.computeVertexNormals();

    const roof = new THREE.Mesh(geometry, roofMat);
    roof.position.set(x, baseY, z);
    roof.castShadow = true;
    roof.receiveShadow = true;
    parent.add(roof);

    const soffit = addBox(
      parent,
      width - 0.22,
      0.06,
      depth - 0.22,
      x,
      baseY - 0.035,
      z,
      trimMat,
      false,
    );
    soffit.receiveShadow = true;

    addBox(
      parent,
      width,
      0.15,
      0.1,
      x,
      baseY - 0.055,
      z + hd - 0.05,
      trimMat,
      false,
    );
    addBox(
      parent,
      width,
      0.15,
      0.1,
      x,
      baseY - 0.055,
      z - hd + 0.05,
      trimMat,
      false,
    );
    addBox(
      parent,
      0.1,
      0.15,
      depth - 0.12,
      x - hw + 0.05,
      baseY - 0.055,
      z,
      trimMat,
      false,
    );
    addBox(
      parent,
      0.1,
      0.15,
      depth - 0.12,
      x + hw - 0.05,
      baseY - 0.055,
      z,
      trimMat,
      false,
    );

    const ridgeY = baseY + height;
    const capRadius = 0.078;
    const pushCap = (a: THREE.Vector3, b: THREE.Vector3) => {
      addCylinderBetween(parent, a, b, capRadius, terracottaMat, 8);
    };
    const addJoint = (point: THREE.Vector3) => {
      const joint = new THREE.Mesh(
        new THREE.SphereGeometry(capRadius * 1.05, 10, 8),
        terracottaMat,
      );
      joint.position.copy(point);
      joint.castShadow = true;
      parent.add(joint);
    };

    if (alongX) {
      const leftRidge = new THREE.Vector3(x - halfRidge, ridgeY, z);
      const rightRidge = new THREE.Vector3(x + halfRidge, ridgeY, z);
      pushCap(leftRidge, rightRidge);
      addJoint(leftRidge);
      addJoint(rightRidge);
      const corners: [THREE.Vector3, THREE.Vector3][] = [
        [new THREE.Vector3(x - hw + 0.06, baseY + 0.045, z + hd - 0.06), leftRidge],
        [new THREE.Vector3(x + hw - 0.06, baseY + 0.045, z + hd - 0.06), rightRidge],
        [new THREE.Vector3(x - hw + 0.06, baseY + 0.045, z - hd + 0.06), leftRidge],
        [new THREE.Vector3(x + hw - 0.06, baseY + 0.045, z - hd + 0.06), rightRidge],
      ];
      corners.forEach(([corner, ridge]) => pushCap(corner, ridge));
    } else {
      const backRidge = new THREE.Vector3(x, ridgeY, z - halfRidge);
      const frontRidge = new THREE.Vector3(x, ridgeY, z + halfRidge);
      pushCap(backRidge, frontRidge);
      addJoint(backRidge);
      addJoint(frontRidge);
      const corners: [THREE.Vector3, THREE.Vector3][] = [
        [new THREE.Vector3(x - hw + 0.06, baseY + 0.045, z - hd + 0.06), backRidge],
        [new THREE.Vector3(x + hw - 0.06, baseY + 0.045, z - hd + 0.06), backRidge],
        [new THREE.Vector3(x - hw + 0.06, baseY + 0.045, z + hd - 0.06), frontRidge],
        [new THREE.Vector3(x + hw - 0.06, baseY + 0.045, z + hd - 0.06), frontRidge],
      ];
      corners.forEach(([corner, ridge]) => pushCap(corner, ridge));
    }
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
      curveSegments: 24,
    });
    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.set(x, baseY, z);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    parent.add(mesh);
    return mesh;
  };

  const addArchRing = (
    parent: THREE.Object3D,
    innerWidth: number,
    rectHeight: number,
    ringWidth: number,
    depth: number,
    x: number,
    baseY: number,
    z: number,
    material: THREE.Material,
  ) => {
    const innerRadius = innerWidth / 2;
    const outerRadius = innerRadius + ringWidth;
    const shape = new THREE.Shape();
    shape.moveTo(-outerRadius, 0);
    shape.lineTo(-innerRadius, 0);
    shape.lineTo(-innerRadius, rectHeight);
    shape.absarc(0, rectHeight, innerRadius, Math.PI, 0, true);
    shape.lineTo(innerRadius, 0);
    shape.lineTo(outerRadius, 0);
    shape.lineTo(outerRadius, rectHeight);
    shape.absarc(0, rectHeight, outerRadius, 0, Math.PI, false);
    shape.lineTo(-outerRadius, 0);
    const geometry = new THREE.ExtrudeGeometry(shape, {
      depth,
      bevelEnabled: false,
      curveSegments: 24,
    });
    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.set(x, baseY, z);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    parent.add(mesh);
    return mesh;
  };

  /* ----------------------------- Terreno ----------------------------- */

  const groundGeometry = new THREE.PlaneGeometry(220, 220, 96, 96);
  groundGeometry.rotateX(-Math.PI / 2);
  const groundPositions = groundGeometry.attributes
    .position as THREE.BufferAttribute;
  for (let i = 0; i < groundPositions.count; i += 1) {
    const gx = groundPositions.getX(i);
    const gz = groundPositions.getZ(i);
    const radius = Math.hypot(gx, gz);
    if (radius > 19) {
      const fade = smoothRange(radius, 19, 72);
      const ripple =
        Math.sin(gx * 0.05 + 1.1) * 0.82 +
        Math.cos(gz * 0.064) * 0.66 +
        Math.sin((gx - gz) * 0.036 + 2) * 0.52;
      let rise = fade * ripple + smoothRange(-gz, 6, 50) * 2.3;
      const bay =
        (1 - smoothRange(Math.abs(gx), 100, 140)) * smoothRange(-gz, 30, 52);
      rise *= 1 - 0.9 * bay;
      groundPositions.setY(i, groundPositions.getY(i) + rise);
    }
  }
  groundGeometry.computeVertexNormals();

  const ground = new THREE.Mesh(groundGeometry, groundMat);
  ground.position.y = 0;
  ground.receiveShadow = true;
  scene.add(ground);

  const lawnGeometry = new THREE.CircleGeometry(1, 72);
  lawnGeometry.rotateX(-Math.PI / 2);
  const lawnPositions = lawnGeometry.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < lawnPositions.count; i += 1) {
    const lx = lawnPositions.getX(i);
    const lz = lawnPositions.getZ(i);
    const angle = Math.atan2(lz, lx);
    const edgeFactor =
      1 +
      0.032 * Math.sin(angle * 3 + 0.8) +
      0.02 * Math.sin(angle * 7 + 2.1);
    lawnPositions.setX(i, lx * edgeFactor);
    lawnPositions.setZ(i, lz * edgeFactor);
  }
  lawnGeometry.computeVertexNormals();
  const lawn = new THREE.Mesh(lawnGeometry, lawnMat);
  lawn.scale.set(1.18, 1, 0.72);
  lawn.position.set(0, 0.012, 2);
  lawn.receiveShadow = true;
  scene.add(lawn);

  const makeFlagstone = (
    seed: number,
    width: number,
    depth: number,
    height: number,
  ) => {
    const random = seededRandom(seed);
    const points = 11;
    const shape = new THREE.Shape();
    for (let i = 0; i < points; i += 1) {
      const angle = (i / points) * Math.PI * 2;
      const factor = 0.82 + random() * 0.26;
      const px = Math.cos(angle) * 0.5 * factor * width;
      const py = Math.sin(angle) * 0.5 * factor * depth;
      if (i === 0) shape.moveTo(px, py);
      else shape.lineTo(px, py);
    }
    shape.closePath();
    const geometry = new THREE.ExtrudeGeometry(shape, {
      depth: height,
      bevelEnabled: true,
      bevelSegments: 2,
      bevelSize: 0.025,
      bevelThickness: 0.018,
      curveSegments: 4,
    });
    geometry.rotateX(-Math.PI / 2);
    return geometry;
  };

  const pathOffsets = [0.12, -0.16, 0.15, -0.09, 0.14, 0.02, -0.08];
  pathOffsets.forEach((offsetX, index) => {
    const geometry = makeFlagstone(
      311 + index * 17,
      1.1 + (index % 2) * 0.17,
      0.66 + ((index * 3) % 4) * 0.03,
      0.06,
    );
    const slab = new THREE.Mesh(geometry, pathMat);
    slab.position.set(offsetX, 0.018 + (index % 2) * 0.006, 4.92 + index * 0.78);
    slab.rotation.y = index % 2 === 0 ? 0.1 : -0.11;
    slab.castShadow = true;
    slab.receiveShadow = true;
    scene.add(slab);
  });

  /* ------------------------------ Casa ------------------------------- */

  addBox(house, 12.6, BASE_Y, 6.7, 0, BASE_Y / 2, -0.25, stoneMat);

  addWall(house, 7.6, 4.0, 5.2, 0, BASE_Y + 2.0, 0);
  addWall(house, 3.0, 3.2, 4.4, -4.6, BASE_Y + 1.6, -0.35);
  addWall(house, 2.8, 3.5, 4.6, 4.7, BASE_Y + 1.75, -0.5);

  addWall(house, 7.86, 0.16, 5.46, 0, 4.36, 0);
  addWall(house, 3.26, 0.14, 4.66, -4.6, 3.58, -0.35);
  addWall(house, 3.06, 0.14, 4.86, 4.7, 3.88, -0.5);

  const detailBatch = new GeometryBatcher();

  addHipRoof(house, 8.5, 6.1, 1.55, 0, 4.42, 0);
  addHipRoof(house, 3.8, 5.2, 1.15, -4.6, 3.62, -0.35);
  addHipRoof(house, 3.6, 5.4, 1.3, 4.7, 3.92, -0.5);

  /* Chimenea */
  addWall(house, 0.62, 1.55, 0.62, 2.4, 5.35, -0.9);
  addBox(house, 0.84, 0.1, 0.84, 2.4, 6.15, -0.9, terracottaMat);
  addBox(house, 0.7, 0.06, 0.7, 2.4, 6.23, -0.9, terracottaMat);
  const flue = new THREE.Mesh(
    new THREE.CylinderGeometry(0.115, 0.135, 0.24, 10),
    terracottaMat,
  );
  flue.position.set(2.4, 6.38, -0.9);
  flue.castShadow = true;
  house.add(flue);

  /* Zócalo de piedra */
  addBox(house, 2.97, 0.3, 0.07, -2.315, 0.57, 2.625, stoneMat);
  addBox(house, 2.97, 0.3, 0.07, 2.315, 0.57, 2.625, stoneMat);
  addBox(house, 3.02, 0.3, 0.07, -4.6, 0.57, 1.875, stoneMat);
  addBox(house, 2.82, 0.3, 0.07, 4.7, 0.57, 1.825, stoneMat);
  addBox(house, 0.07, 0.3, 4.42, -6.12, 0.57, -0.35, stoneMat);
  addBox(house, 0.07, 0.3, 4.62, 6.12, 0.57, -0.5, stoneMat);

  /* Cornisas y molduras */
  detailBatch.box(paintMat, 7.7, 0.12, 0.12, 0, 4.33, 2.62);
  detailBatch.box(paintMat, 7.78, 0.055, 0.16, 0, 4.22, 2.64);
  detailBatch.box(paintMat, 3.1, 0.11, 0.11, -4.6, 3.535, 1.87);
  detailBatch.box(paintMat, 3.16, 0.05, 0.14, -4.6, 3.44, 1.885);
  detailBatch.box(paintMat, 2.9, 0.11, 0.11, 4.7, 3.84, 1.82);
  detailBatch.box(paintMat, 2.96, 0.05, 0.14, 4.7, 3.75, 1.835);

  /* ----------------------------- Porche ------------------------------ */

  detailBatch.roundedBox(stepMat, 3.9, 0.34, 1.55, 0, 0.27, 3.38, 0.04);
  detailBatch.roundedBox(stepMat, 2.7, 0.18, 0.55, 0, 0.09, 4.33, 0.035);
  addBox(house, 3.84, 0.025, 1.49, 0, 0.452, 3.38, porchTileMat, false);

  for (const side of [-1, 1] as const) {
    addWall(house, 0.3, 2.86, 0.3, side * 1.4, 0.44 + 1.43, 3.62);
    detailBatch.roundedBox(paintMat, 0.46, 0.08, 0.46, side * 1.4, 0.49, 3.62, 0.025);
    detailBatch.roundedBox(paintMat, 0.38, 0.08, 0.38, side * 1.4, 0.57, 3.62, 0.02);
    detailBatch.roundedBox(paintMat, 0.38, 0.07, 0.38, side * 1.4, 3.335, 3.62, 0.02);
    detailBatch.roundedBox(paintMat, 0.46, 0.08, 0.46, side * 1.4, 3.395, 3.62, 0.025);
    detailBatch.box(paintMat, 0.1, 0.1, 0.22, side * 1.4, 3.55, 3.86, [0.42, 0, 0]);
  }

  addWall(house, 3.5, 0.22, 1.75, 0, 3.53, 3.42);
  for (let i = 0; i < 6; i += 1) {
    detailBatch.roundedBox(
      woodMat,
      3.78,
      0.09,
      0.12,
      0,
      3.8,
      2.76 + i * 0.26,
      0.02,
    );
  }
  for (const side of [-1, 1] as const) {
    detailBatch.roundedBox(
      woodMat,
      0.14,
      0.12,
      1.84,
      side * 1.68,
      3.71,
      3.46,
      0.025,
    );
  }

  /* Puerta principal */
  addArch(house, 1.74, 1.94, 0.13, 0, 0.44, 2.6, paintMat);
  addArch(house, 1.26, 1.79, 0.07, 0, 0.44, 2.645, tealMat);
  addArchRing(house, 1.26, 1.79, 0.115, 0.085, 0, 0.44, 2.7, paintMat);
  detailBatch.roundedBox(paintMat, 0.17, 0.28, 0.15, 0, 2.955, 2.755, 0.025);

  const doorBatch = new GeometryBatcher();
  doorBatch.box(darkWoodMat, 0.06, 1.76, 0.03, 0, 1.34, 2.732);
  doorBatch.box(darkWoodMat, 1.22, 0.15, 0.035, 0, 0.53, 2.732);
  doorBatch.box(darkWoodMat, 1.22, 0.06, 0.035, 0, 1.37, 2.732);
  for (const side of [-1, 1] as const) {
    const px = side * 0.315;
    doorBatch.box(tealPanelMat, 0.44, 0.68, 0.02, px, 1.8, 2.728);
    doorBatch.box(tealPanelMat, 0.44, 0.72, 0.02, px, 0.98, 2.728);
    for (const panel of [
      { cy: 1.8, h: 0.68 },
      { cy: 0.98, h: 0.72 },
    ]) {
      const w = 0.48;
      const h = panel.h + 0.04;
      doorBatch.box(darkWoodMat, w, 0.045, 0.03, px, panel.cy + h / 2, 2.746);
      doorBatch.box(darkWoodMat, w, 0.045, 0.03, px, panel.cy - h / 2, 2.746);
      doorBatch.box(darkWoodMat, 0.045, h, 0.03, px - w / 2, panel.cy, 2.746);
      doorBatch.box(darkWoodMat, 0.045, h, 0.03, px + w / 2, panel.cy, 2.746);
    }
    for (const hy of [0.78, 1.46, 2.05]) {
      doorBatch.roundedBox(
        brassMat,
        0.14,
        0.045,
        0.022,
        side * 0.575,
        hy,
        2.748,
        0.008,
      );
    }
  }
  doorBatch.build(house);

  const doorKnocker = new THREE.Mesh(
    new THREE.TorusGeometry(0.075, 0.014, 8, 20),
    brassMat,
  );
  doorKnocker.position.set(0, 1.86, 2.755);
  doorKnocker.castShadow = true;
  house.add(doorKnocker);
  const knockerPlate = new THREE.Mesh(
    new THREE.CylinderGeometry(0.04, 0.04, 0.025, 12),
    brassMat,
  );
  knockerPlate.rotation.x = Math.PI / 2;
  knockerPlate.position.set(0, 1.94, 2.752);
  house.add(knockerPlate);

  const knobGeometry = new THREE.SphereGeometry(0.045, 16, 12);
  for (const side of [-1, 1] as const) {
    const knob = new THREE.Mesh(knobGeometry, brassMat);
    knob.position.set(side * 0.12, 1.55, 2.75);
    knob.castShadow = true;
    house.add(knob);
  }

  detailBatch.roundedBox(stepMat, 1.5, 0.065, 0.28, 0, 0.46, 2.78, 0.02);

  /* Faroles */
  const makeLantern = () => {
    const group = new THREE.Group();
    const batch = new GeometryBatcher();
    batch.roundedBox(ironMat, 0.16, 0.24, 0.04, 0, 0, 0.025, 0.012);
    batch.box(ironMat, 0.05, 0.045, 0.22, 0, 0.1, 0.13);
    batch.box(ironMat, 0.035, 0.11, 0.035, 0, 0.055, 0.19, [0.5, 0, 0]);
    batch.cylinder(ironMat, 0.07, 0.115, 0.07, 6, 0, 0.015, 0.22);
    batch.box(ironMat, 0.03, 0.03, 0.03, 0, 0.065, 0.22);
    for (const [dx, dz] of [
      [-0.065, -0.065],
      [0.065, -0.065],
      [-0.065, 0.065],
      [0.065, 0.065],
    ] as const) {
      batch.box(ironMat, 0.022, 0.22, 0.022, dx, -0.115, 0.22 + dz);
    }
    batch.box(ironMat, 0.16, 0.025, 0.16, 0, -0.005, 0.22);
    batch.box(ironMat, 0.15, 0.025, 0.15, 0, -0.225, 0.22);
    batch.cylinder(ironMat, 0.01, 0.035, 0.06, 6, 0, -0.265, 0.22);
    batch.build(group);
    const core = new THREE.Mesh(
      new THREE.BoxGeometry(0.115, 0.19, 0.115),
      lampMat,
    );
    core.position.set(0, -0.115, 0.22);
    group.add(core);
    return group;
  };
  for (const side of [-1, 1] as const) {
    const lantern = makeLantern();
    lantern.position.set(side * 1.12, 2.32, 2.6);
    house.add(lantern);
  }

  /* ----------------------------- Ventanas ---------------------------- */

  const makeWindow = (width: number, height: number, shutters: boolean) => {
    const group = new THREE.Group();
    const batch = new GeometryBatcher();

    batch.box(paintMat, width + 0.28, height + 0.28, 0.1, 0, 0, 0.04);
    batch.box(paintMat, width + 0.48, 0.12, 0.19, 0, height / 2 + 0.19, 0.085);
    batch.box(paintMat, width + 0.36, 0.06, 0.14, 0, height / 2 + 0.275, 0.07);

    batch.box(stepMat, width + 0.42, 0.09, 0.25, 0, -height / 2 - 0.13, 0.115);
    batch.box(stepMat, width + 0.52, 0.05, 0.21, 0, -height / 2 - 0.195, 0.09);
    for (const side of [-1, 1] as const) {
      batch.box(
        stepMat,
        0.1,
        0.11,
        0.17,
        side * (width / 2 + 0.08),
        -height / 2 - 0.08,
        0.085,
      );
    }

    batch.box(glassMat, width - 0.02, height - 0.02, 0.04, 0, 0, 0.09);

    const bar = 0.075;
    batch.box(paintMat, width, bar, 0.075, 0, height / 2 - bar / 2, 0.135);
    batch.box(paintMat, width, bar, 0.075, 0, -height / 2 + bar / 2, 0.135);
    batch.box(paintMat, bar, height, 0.075, -width / 2 + bar / 2, 0, 0.135);
    batch.box(paintMat, bar, height, 0.075, width / 2 - bar / 2, 0, 0.135);
    batch.box(paintMat, 0.055, height, 0.06, 0, 0, 0.138);
    batch.box(paintMat, width, 0.055, 0.06, 0, height * 0.12, 0.138);

    if (shutters) {
      const shutterWidth = width * 0.44;
      for (const side of [-1, 1] as const) {
        const sx = side * (width / 2 + shutterWidth / 2 + 0.13);
        const panelDepth = 0.055;
        const z = 0.072;
        const zFront = z + panelDepth / 2 + 0.012;
        batch.box(tealMat, shutterWidth, height + 0.04, panelDepth, sx, 0, z);
        const stile = 0.07;
        batch.box(
          tealMat,
          stile,
          height + 0.04,
          0.025,
          sx - shutterWidth / 2 + stile / 2,
          0,
          zFront,
        );
        batch.box(
          tealMat,
          stile,
          height + 0.04,
          0.025,
          sx + shutterWidth / 2 - stile / 2,
          0,
          zFront,
        );
        batch.box(tealMat, shutterWidth, 0.08, 0.025, sx, height / 2 - 0.04, zFront);
        batch.box(tealMat, shutterWidth, 0.08, 0.025, sx, -height / 2 + 0.04, zFront);
        batch.box(tealMat, shutterWidth, 0.05, 0.025, sx, 0, zFront);

        const slatCount = 9;
        const interiorTop = height / 2 - 0.1;
        const interiorBottom = -height / 2 + 0.1;
        const span = interiorTop - interiorBottom;
        for (let i = 0; i < slatCount; i += 1) {
          const ly = interiorBottom + ((i + 0.5) * span) / slatCount;
          batch.box(
            darkWoodMat,
            shutterWidth - 0.17,
            0.03,
            0.05,
            sx,
            ly,
            zFront,
            [0.38, 0, 0],
          );
        }
        for (const hy of [height * 0.31, -height * 0.31]) {
          batch.roundedBox(
            brassMat,
            0.055,
            0.15,
            0.026,
            side === 1 ? sx + shutterWidth / 2 - 0.02 : sx - shutterWidth / 2 + 0.02,
            hy,
            zFront + 0.018,
            0.008,
          );
        }
      }
    }

    batch.build(group);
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

  detailBatch.build(house);

  /* ------------------------------ Jardín ----------------------------- */

  const blobGeometries = [
    makeBlobGeometry(1, 1),
    makeBlobGeometry(2, 1),
    makeBlobGeometry(3, 1),
    makeBlobGeometry(4, 1),
  ];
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

  const buildMergedFoliage = (
    partsByMaterial: Part[][],
    materials: THREE.Material[],
  ) => {
    const meshes: THREE.Mesh[] = [];
    partsByMaterial.forEach((parts, index) => {
      if (parts.length === 0) return;
      const mesh = new THREE.Mesh(mergeParts(parts), materials[index]);
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      meshes.push(mesh);
    });
    return meshes;
  };

  const makeBush = (seed: number, size: number) => {
    const random = seededRandom(seed);
    const group = new THREE.Group();
    const buckets: Part[][] = [[], [], []];
    const clumps = 16;

    for (let i = 0; i < clumps; i += 1) {
      const angle = (i / clumps) * Math.PI * 2 + random() * 0.8;
      const radialFactor = i < 4 ? 0.25 + random() * 0.25 : random() * 0.75;
      const radial = size * radialFactor;
      const cx = Math.cos(angle) * radial;
      const cz = Math.sin(angle) * radial;
      const dome = Math.sqrt(Math.max(0.05, 1 - radialFactor * radialFactor * 0.9));
      const cy = size * (0.26 + 0.85 * dome) + (random() - 0.5) * size * 0.12;
      const radius = size * (0.28 + random() * 0.2) * (1 - radialFactor * 0.18);
      const blob = blobGeometries[(i + seed) % blobGeometries.length];
      const matrix = makeMatrix(
        cx,
        cy,
        cz,
        random() * 0.6 - 0.3,
        random() * Math.PI * 2,
        random() * 0.6 - 0.3,
        radius * (0.95 + random() * 0.3),
        radius * (0.78 + random() * 0.22),
        radius * (0.95 + random() * 0.3),
      );
      buckets[i % 3].push({ geometry: blob, matrix });
    }

    buildMergedFoliage(buckets, leafMats).forEach((mesh) => group.add(mesh));
    return group;
  };

  const makeOlive = (seed: number, size: number) => {
    const random = seededRandom(seed);
    const group = new THREE.Group();
    const trunkParts: Part[] = [];
    const trunkHeight = 1.42 * size;
    const basePoint = new THREE.Vector3(0, 0, 0);
    const forkPoint = new THREE.Vector3(
      (random() - 0.5) * 0.1 * size,
      trunkHeight,
      (random() - 0.5) * 0.08 * size,
    );
    limbPart(trunkParts, basePoint, forkPoint, 0.19 * size, 0.115 * size, 8);

    const branchTips: THREE.Vector3[] = [];
    const branchCount = 4;
    for (let i = 0; i < branchCount; i += 1) {
      const angle = (i / branchCount) * Math.PI * 2 + random() * 0.5 + seed;
      const spread = size * (0.38 + random() * 0.22);
      const lift = size * (0.42 + random() * 0.2);
      const mid = new THREE.Vector3(
        forkPoint.x + Math.cos(angle) * spread * 0.55,
        forkPoint.y + lift * 0.62,
        forkPoint.z + Math.sin(angle) * spread * 0.55,
      );
      const tip = new THREE.Vector3(
        forkPoint.x + Math.cos(angle) * spread,
        forkPoint.y + lift,
        forkPoint.z + Math.sin(angle) * spread,
      );
      limbPart(trunkParts, forkPoint, mid, 0.1 * size, 0.065 * size, 7);
      limbPart(trunkParts, mid, tip, 0.065 * size, 0.03 * size, 6);
      branchTips.push(tip);
      const twigAngle = angle + (random() - 0.5) * 1.1;
      const twigTip = new THREE.Vector3(
        mid.x + Math.cos(twigAngle) * spread * 0.45,
        mid.y + lift * 0.45,
        mid.z + Math.sin(twigAngle) * spread * 0.45,
      );
      limbPart(trunkParts, mid, twigTip, 0.05 * size, 0.022 * size, 5);
      branchTips.push(twigTip);
    }

    const trunk = new THREE.Mesh(mergeParts(trunkParts), trunkMat);
    trunk.castShadow = true;
    trunk.receiveShadow = true;
    group.add(trunk);

    const buckets: Part[][] = [[], [], []];
    const canopyCenter = new THREE.Vector3(
      0,
      trunkHeight + 0.62 * size,
      0,
    );
    const clumpCount = 17;
    for (let i = 0; i < clumpCount; i += 1) {
      const blob = blobGeometries[(i * 3 + seed) % blobGeometries.length];
      let position: THREE.Vector3;
      if (i < branchTips.length) {
        position = new THREE.Vector3()
          .copy(branchTips[i])
          .add(
            new THREE.Vector3(
              (random() - 0.5) * size * 0.3,
              0.2 * size + random() * size * 0.24,
              (random() - 0.5) * size * 0.3,
            ),
          );
      } else {
        const theta = random() * Math.PI * 2;
        const phi = random() * Math.PI;
        const radius = size * (0.25 + random() * 0.42);
        position = new THREE.Vector3(
          canopyCenter.x + Math.cos(theta) * Math.sin(phi) * radius * 1.15,
          canopyCenter.y + Math.cos(phi) * radius * 0.65,
          canopyCenter.z + Math.sin(theta) * Math.sin(phi) * radius * 0.95,
        );
      }
      const clumpRadius = size * (0.26 + random() * 0.15);
      const matrix = makeMatrix(
        position.x,
        position.y,
        position.z,
        random() * 0.5 - 0.25,
        random() * Math.PI * 2,
        random() * 0.5 - 0.25,
        clumpRadius * (0.95 + random() * 0.25),
        clumpRadius * (0.72 + random() * 0.22),
        clumpRadius * (0.95 + random() * 0.25),
      );
      buckets[(i + seed) % 3].push({ geometry: blob, matrix });
    }
    buildMergedFoliage(buckets, leafMats).forEach((mesh) => group.add(mesh));
    return group;
  };

  const pushQuad = (
    positions: number[],
    uvs: number[],
    a: THREE.Vector3,
    b: THREE.Vector3,
    c: THREE.Vector3,
    d: THREE.Vector3,
    uvA: [number, number],
    uvB: [number, number],
    uvC: [number, number],
    uvD: [number, number],
  ) => {
    positions.push(
      a.x, a.y, a.z,
      b.x, b.y, b.z,
      c.x, c.y, c.z,
      a.x, a.y, a.z,
      c.x, c.y, c.z,
      d.x, d.y, d.z,
    );
    uvs.push(
      uvA[0], uvA[1],
      uvB[0], uvB[1],
      uvC[0], uvC[1],
      uvA[0], uvA[1],
      uvC[0], uvC[1],
      uvD[0], uvD[1],
    );
  };

  const makePalmFronds = (seed: number) => {
    const random = seededRandom(seed * 17 + 9);
    const positions: number[] = [];
    const uvs: number[] = [];
    const up = new THREE.Vector3(0, 1, 0);
    const frondCount = 13;

    for (let f = 0; f < frondCount; f += 1) {
      const upper = f >= 8;
      const azimuth =
        (f / frondCount) * Math.PI * 2 +
        (upper ? 0.34 : 0) +
        (random() - 0.5) * 0.28;
      const radial = new THREE.Vector3(Math.cos(azimuth), 0, Math.sin(azimuth));
      const side = new THREE.Vector3(-Math.sin(azimuth), 0, Math.cos(azimuth));
      const length = upper ? 1.8 + random() * 0.3 : 2.15 + random() * 0.4;
      const rise = upper ? 1.05 + random() * 0.3 : 0.35 + random() * 0.32;
      const droop = upper ? 1.25 + random() * 0.3 : 0.95 + random() * 0.4;

      const sample = (t: number) =>
        new THREE.Vector3()
          .addScaledVector(radial, 0.1 + length * t)
          .addScaledVector(up, rise * t - droop * t * t);

      const sampleTangent = (t: number) =>
        new THREE.Vector3()
          .addScaledVector(radial, length)
          .addScaledVector(up, rise - 2 * droop * t)
          .normalize();

      const ribbonSteps = 12;
      for (let i = 0; i < ribbonSteps; i += 1) {
        const t0 = i / ribbonSteps;
        const t1 = (i + 1) / ribbonSteps;
        const p0 = sample(t0);
        const p1 = sample(t1);
        const w0 = 0.04 * (1 - 0.65 * t0);
        const w1 = 0.04 * (1 - 0.65 * t1);
        const p0l = p0.clone().addScaledVector(side, -w0);
        const p0r = p0.clone().addScaledVector(side, w0);
        const p1l = p1.clone().addScaledVector(side, -w1);
        const p1r = p1.clone().addScaledVector(side, w1);
        pushQuad(
          positions,
          uvs,
          p0l,
          p0r,
          p1r,
          p1l,
          [0, t0],
          [1, t0],
          [1, t1],
          [0, t1],
        );
      }

      const leafletStations = 14;
      for (let i = 0; i < leafletStations; i += 1) {
        const t = 0.14 + (i / (leafletStations - 1)) * 0.84;
        const p = sample(t);
        const tangent = sampleTangent(t);
        const normal = new THREE.Vector3()
          .crossVectors(side, tangent)
          .normalize();
        const profile = 0.55 + 0.55 * Math.sin(Math.PI * t);
        for (const dir of [-1, 1] as const) {
          const leafletDir = new THREE.Vector3()
            .addScaledVector(side, dir * 0.95)
            .addScaledVector(tangent, 0.34)
            .addScaledVector(up, -0.2 - 0.25 * t)
            .normalize();
          const leafletLength = (upper ? 0.5 : 0.6) * profile;
          const halfWidth = (upper ? 0.045 : 0.055) * (0.65 + 0.55 * Math.sin(Math.PI * t));
          const widthVector = new THREE.Vector3()
            .crossVectors(normal, leafletDir)
            .normalize();
          const baseCenter = p.clone().addScaledVector(side, dir * 0.025);
          const midCenter = baseCenter
            .clone()
            .addScaledVector(leafletDir, leafletLength * 0.52)
            .addScaledVector(up, -0.035 * leafletLength);
          const tipCenter = baseCenter
            .clone()
            .addScaledVector(leafletDir, leafletLength)
            .addScaledVector(up, -0.11 * leafletLength);

          const b0 = baseCenter.clone().addScaledVector(widthVector, -0.016);
          const b1 = baseCenter.clone().addScaledVector(widthVector, 0.016);
          const m0 = midCenter.clone().addScaledVector(widthVector, -halfWidth);
          const m1 = midCenter.clone().addScaledVector(widthVector, halfWidth);
          const t0v = tipCenter.clone().addScaledVector(widthVector, -0.006);
          const t1v = tipCenter.clone().addScaledVector(widthVector, 0.006);

          pushQuad(
            positions,
            uvs,
            b0,
            b1,
            m1,
            m0,
            [0, 0],
            [1, 0],
            [1, 0.5],
            [0, 0.5],
          );
          pushQuad(
            positions,
            uvs,
            m0,
            m1,
            t1v,
            t0v,
            [0, 0.5],
            [1, 0.5],
            [1, 1],
            [0, 1],
          );
        }
      }
    }

    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute(
      "position",
      new THREE.Float32BufferAttribute(positions, 3),
    );
    geometry.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
    geometry.computeVertexNormals();
    return geometry;
  };

  const makePalm = (seed: number, height: number) => {
    const group = new THREE.Group();
    const bendDirection = seed % 2 === 0 ? 1 : -1;
    const bend = 0.3 * (height / 5.8) * bendDirection;
    const curvePoint = (t: number) =>
      new THREE.Vector3(bend * t * t, height * t, bend * 0.22 * t * t);

    const trunkParts: Part[] = [];
    const segments = 12;
    for (let i = 0; i < segments; i += 1) {
      const t0 = i / segments;
      const t1 = (i + 1) / segments;
      const p0 = curvePoint(t0);
      const p1 = curvePoint(t1);
      let r0 = 0.19 * Math.pow(1 - t0, 0.85) + 0.105;
      const r1 = 0.19 * Math.pow(1 - t1, 0.85) + 0.105;
      if (i === 0) r0 += 0.09;
      limbPart(trunkParts, p0, p1, r0, r1, 10);
      if (i > 0 && i % 2 === 0) {
        const dir = new THREE.Vector3().subVectors(p1, p0).normalize();
        limbPart(
          trunkParts,
          p0.clone().addScaledVector(dir, -0.045),
          p0.clone().addScaledVector(dir, 0.045),
          r0 + 0.026,
          r0 + 0.026,
          10,
        );
      }
    }
    const topPoint = curvePoint(1);
    const crownHusk = new THREE.SphereGeometry(0.2, 10, 8);
    trunkParts.push({
      geometry: crownHusk,
      matrix: makeMatrix(topPoint.x, topPoint.y + 0.02, topPoint.z, 0, 0, 0, 1, 1.15, 1),
    });
    const trunk = new THREE.Mesh(mergeParts(trunkParts), trunkMat);
    trunk.castShadow = true;
    trunk.receiveShadow = true;
    group.add(trunk);

    const crown = new THREE.Group();
    crown.position.copy(topPoint);
    const fronds = new THREE.Mesh(makePalmFronds(seed), palmLeafMat);
    fronds.castShadow = true;
    fronds.receiveShadow = true;
    crown.add(fronds);
    group.add(crown);

    palms.push({ group, crown, phase: seed * 0.7 });
    return group;
  };

  const makePot = (seed: number) => {
    const group = new THREE.Group();
    const profile = [
      new THREE.Vector2(0.001, 0),
      new THREE.Vector2(0.17, 0),
      new THREE.Vector2(0.205, 0.035),
      new THREE.Vector2(0.265, 0.17),
      new THREE.Vector2(0.305, 0.37),
      new THREE.Vector2(0.325, 0.41),
      new THREE.Vector2(0.355, 0.43),
      new THREE.Vector2(0.355, 0.5),
      new THREE.Vector2(0.315, 0.505),
      new THREE.Vector2(0.298, 0.44),
    ];
    const potGeometry = new THREE.LatheGeometry(profile, 28);
    const pot = new THREE.Mesh(potGeometry, potMat);
    pot.castShadow = true;
    pot.receiveShadow = true;
    group.add(pot);

    const soil = new THREE.Mesh(
      new THREE.CylinderGeometry(0.295, 0.295, 0.025, 24),
      soilMat,
    );
    soil.position.y = 0.44;
    soil.receiveShadow = true;
    group.add(soil);

    const random = seededRandom(seed);
    const buckets: Part[][] = [[], [], []];
    const clumps = 12;
    for (let i = 0; i < clumps; i += 1) {
      const blob = blobGeometries[(i + seed) % blobGeometries.length];
      const angle = (i / clumps) * Math.PI * 2 + random() * 0.5;
      const radial = i < 3 ? 0.04 : 0.08 + random() * 0.11;
      const radius = 0.11 + random() * 0.09;
      const cy = 0.68 + random() * 0.28 - radial * 0.25;
      const matrix = makeMatrix(
        Math.cos(angle) * radial,
        cy,
        Math.sin(angle) * radial,
        random() * 0.5 - 0.25,
        random() * Math.PI * 2,
        random() * 0.5 - 0.25,
        radius * (0.95 + random() * 0.3),
        radius * (0.8 + random() * 0.25),
        radius * (0.95 + random() * 0.3),
      );
      buckets[i % 3].push({ geometry: blob, matrix });
    }
    buildMergedFoliage(buckets, leafMats).forEach((mesh) => group.add(mesh));
    return group;
  };

  const makeCypress = (seed: number, height: number) => {
    const random = seededRandom(seed);
    const parts: Part[] = [];
    const layers = 16;
    for (let layer = 0; layer < layers; layer += 1) {
      const t = layer / (layers - 1);
      const layerY = height * (0.1 + 0.86 * t);
      const maxRadius = 0.62 * Math.pow(1 - t, 0.68) + 0.08;
      const count = t < 0.22 ? 3 : t < 0.7 ? 2 : 1;
      for (let i = 0; i < count; i += 1) {
        const angle = random() * Math.PI * 2;
        const clumpRadius = 0.2 + maxRadius * (0.3 + random() * 0.15) * (1 - t * 0.25);
        const offset = Math.max(0, maxRadius - clumpRadius * 0.72);
        const blob = blobGeometries[(layer + i + seed) % blobGeometries.length];
        const matrix = makeMatrix(
          Math.cos(angle) * offset,
          layerY + (random() - 0.5) * height * 0.03,
          Math.sin(angle) * offset,
          (random() - 0.5) * 0.25,
          random() * Math.PI * 2,
          (random() - 0.5) * 0.25,
          clumpRadius * (0.9 + random() * 0.25),
          clumpRadius * (1.35 + random() * 0.35),
          clumpRadius * (0.9 + random() * 0.25),
        );
        parts.push({ geometry: blob, matrix });
      }
    }
    const mesh = new THREE.Mesh(mergeParts(parts), cypressMat);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    const group = new THREE.Group();
    group.add(mesh);
    return group;
  };

  const canopyLeafMats = [
    standard({
      color: 0x3f9357,
      roughness: 0.95,
      bumpMap: leafBump,
      bumpScale: 0.03,
    }),
    standard({
      color: 0x6bbd68,
      roughness: 0.95,
      bumpMap: leafBump,
      bumpScale: 0.03,
    }),
    standard({
      color: 0x2e7e4d,
      roughness: 0.95,
      bumpMap: leafBump,
      bumpScale: 0.03,
    }),
  ];

  const makeCanopyTree = (seed: number, height: number, spread: number) => {
    const random = seededRandom(seed);
    const group = new THREE.Group();
    const trunkParts: Part[] = [];
    const forkY = height * (0.42 + random() * 0.08);
    const fork = new THREE.Vector3(
      (random() - 0.5) * 0.7,
      forkY,
      (random() - 0.5) * 0.6,
    );
    limbPart(
      trunkParts,
      new THREE.Vector3(0, 0, 0),
      fork,
      0.05 * height + 0.04,
      0.028 * height + 0.03,
      9,
    );
    const buckets: Part[][] = [[], [], []];
    const clumps = 17;
    for (let i = 0; i < clumps; i += 1) {
      const angle = (i / clumps) * Math.PI * 2 + random() * 1.1;
      const radial = Math.pow(random(), 0.62) * 0.68;
      const cy =
        forkY +
        (0.15 + 0.4 * random()) * height -
        radial * spread * 0.14;
      const cx = fork.x + Math.cos(angle) * radial * spread;
      const cz = fork.z + Math.sin(angle) * radial * spread;
      if (i < 4) {
        const branchEnd = new THREE.Vector3(
          cx * 0.82,
          cy - height * 0.12,
          cz * 0.82,
        );
        limbPart(
          trunkParts,
          fork.clone().add(new THREE.Vector3(0, -0.04, 0)),
          branchEnd,
          0.022 * height + 0.02,
          0.05,
          7,
        );
      }
      const radius =
        spread *
        (0.28 + random() * 0.17) *
        (0.86 + 0.3 * clamp01((cy - forkY) / (height * 0.5)));
      const blob = blobGeometries[(i + seed) % blobGeometries.length];
      const matrix = makeMatrix(
        cx,
        cy,
        cz,
        (random() - 0.5) * 0.36,
        random() * Math.PI * 2,
        (random() - 0.5) * 0.36,
        radius * (0.95 + random() * 0.3),
        radius * (0.76 + random() * 0.28),
        radius * (0.95 + random() * 0.3),
      );
      buckets[i % 3].push({ geometry: blob, matrix });
    }
    const trunk = new THREE.Mesh(mergeParts(trunkParts), trunkMat);
    trunk.castShadow = true;
    trunk.receiveShadow = true;
    group.add(trunk);
    buildMergedFoliage(buckets, canopyLeafMats).forEach((mesh) => group.add(mesh));
    return group;
  };

  const makeFloweringBush = (seed: number, size: number, color: number) => {
    const group = makeBush(seed, size);
    const random = seededRandom(seed * 13 + 5);
    const petalsMat = standard({ color, roughness: 0.8 });
    const parts: Part[] = [];
    const blob = blobGeometries[(seed + 1) % blobGeometries.length];
    for (let i = 0; i < 40; i += 1) {
      const angle = random() * Math.PI * 2;
      const radialFactor = 0.46 + random() * 0.52;
      const radial = size * radialFactor;
      const dome = Math.sqrt(
        Math.max(0.05, 1 - radialFactor * radialFactor * 0.9),
      );
      const cy =
        size * (0.27 + 0.87 * dome) + (random() - 0.5) * size * 0.12;
      const r = size * (0.075 + random() * 0.06);
      parts.push({
        geometry: blob,
        matrix: makeMatrix(
          Math.cos(angle) * radial,
          cy,
          Math.sin(angle) * radial,
          random() * 0.6,
          random() * Math.PI * 2,
          random() * 0.6,
          r * 1.35,
          r * 0.82,
          r * 1.35,
        ),
      });
    }
    const flowers = new THREE.Mesh(mergeParts(parts), petalsMat);
    flowers.castShadow = true;
    flowers.receiveShadow = true;
    group.add(flowers);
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
  addPlant(makeBush(71, 0.46), -2.35, 6.55, 1, 0.5);
  addPlant(makeBush(83, 0.4), 2.35, 6.7, 1, 0.54);
  addPlant(makeBush(97, 0.52), -6.55, 2.25, 1, 0.58);
  addPlant(makeBush(109, 0.48), 5.95, 2.5, 1, 0.62);
  addPlant(makeBush(127, 0.82), -9.4, 3.4, 1, 0.56, 0.74);
  addPlant(makeBush(139, 0.86), 9.6, 3.3, 1, 0.58, 0.74);
  addPlant(makeBush(149, 0.7), -6.9, 6.45, 1, 0.6, 0.78);
  addPlant(makeBush(157, 0.72), 6.95, 6.55, 1, 0.62, 0.78);
  addPlant(makeFloweringBush(163, 0.5, 0xb03d63), -1.62, 7.15, 1, 0.56, 0.72);
  addPlant(makeFloweringBush(173, 0.48, 0xd0632f), 1.66, 7.2, 1, 0.58, 0.72);
  addPlant(makeFloweringBush(181, 0.62, 0xb84a6c), -10.1, 0.9, 1, 0.6, 0.76);
  addPlant(makeFloweringBush(191, 0.58, 0xcc5a34), 10.3, 1.1, 1, 0.62, 0.76);

  const potLeft = makePot(4);
  potLeft.position.set(-1.02, 0.45, 3.85);
  scene.add(potLeft);
  const potRight = makePot(8);
  potRight.position.set(1.02, 0.45, 3.85);
  scene.add(potRight);

  for (const [x, z, height, seed] of [
    [-9.1, -3.1, 4.2, 21],
    [9.4, -3.4, 4.6, 34],
    [-3.6, -6.6, 3.9, 47],
  ] as const) {
    const cypress = makeCypress(seed, height);
    cypress.position.set(x, 0, z);
    scene.add(cypress);
  }

  for (const [x, z, height, spread, seed] of [
    [-16.0, -9.0, 8.3, 4.2, 301],
    [16.0, -14.0, 8.5, 4.2, 313],
    [-20.0, -16.0, 9.3, 4.7, 323],
    [11.0, -20.0, 9.4, 4.7, 337],
    [-24.0, -4.0, 8.2, 4.2, 347],
    [-24.5, -23.0, 10.2, 5.2, 367],
    [8.0, -22.0, 9.4, 4.9, 379],
    [-9.5, -16.0, 8.4, 4.3, 397],
  ] as const) {
    if (isCompact && Math.abs(x) > 23) continue;
    const tree = makeCanopyTree(seed, height, spread);
    tree.position.set(x, 0, z);
    scene.add(tree);
  }

  for (const [x, z, height, seed] of [
    [-13.6, -6.8, 7.4, 41],
    [11.6, -9.2, 8.0, 43],
    [-17.0, -12.0, 7.0, 45],
    [18.0, -13.0, 8.2, 47],
    [-12.4, 4.0, 6.4, 49],
    [12.8, 4.4, 6.8, 51],
  ] as const) {
    const palm = makePalm(seed, height);
    palm.position.set(x, 0, z);
    scene.add(palm);
  }

  /* ------------------------- Hierba y guijarros ----------------------- */

  const makeGrassTufts = () => {
    const random = seededRandom(211);
    const positions: number[] = [];
    const colors: number[] = [];
    const low = new THREE.Color(0x547c3a);
    const high = new THREE.Color(0x8bb05f);
    const count = isCompact ? 240 : 620;
    let placed = 0;
    let attempts = 0;

    const pushBlade = (
      ax: number,
      ay: number,
      az: number,
      bx: number,
      by: number,
      bz: number,
      cx: number,
      cy: number,
      cz: number,
      dx: number,
      dy: number,
      dz: number,
      ex: number,
      ey: number,
      ez: number,
      color: THREE.Color,
    ) => {
      positions.push(
        ax, ay, az, bx, by, bz, dx, dy, dz,
        ax, ay, az, dx, dy, dz, cx, cy, cz,
        cx, cy, cz, dx, dy, dz, ex, ey, ez,
      );
      for (let i = 0; i < 9; i += 1) {
        colors.push(color.r, color.g, color.b);
      }
    };

    while (placed < count && attempts < count * 5) {
      attempts += 1;
      const x = (random() * 2 - 1) * 8.6;
      const z = 3.2 + random() * 5.9;
      if ((x / 10.9) ** 2 + ((z - 2) / 6.7) ** 2 > 0.93) continue;
      if (Math.abs(x) < 1.15 && z > 4.35) continue;
      if (Math.abs(x) < 2.9 && z < 4.95) continue;
      if (Math.abs(x) < 6.5 && z < 2.35) continue;
      const tuftHeight = 0.14 + random() * 0.2;
      const blades = 4 + Math.floor(random() * 3);
      const color = low.clone().lerp(high, random());
      for (let b = 0; b < blades; b += 1) {
        const angle = random() * Math.PI * 2;
        const lean = 0.12 + random() * 0.5;
        const height = tuftHeight * (0.65 + random() * 0.55);
        const width = 0.02 + random() * 0.016;
        const baseX = x + (random() - 0.5) * 0.18;
        const baseZ = z + (random() - 0.5) * 0.18;
        const dirX = Math.cos(angle) * lean;
        const dirZ = Math.sin(angle) * lean;
        const perpX = -Math.sin(angle) * width;
        const perpZ = Math.cos(angle) * width;
        const midX = baseX + dirX * height * 0.45;
        const midZ = baseZ + dirZ * height * 0.45;
        const midY = 0.015 + height * 0.58;
        const tipX = baseX + dirX * height;
        const tipY = 0.015 + height;
        const tipZ = baseZ + dirZ * height;
        const midPerpX = perpX * 0.65;
        const midPerpZ = perpZ * 0.65;
        pushBlade(
          baseX - perpX,
          0.015,
          baseZ - perpZ,
          baseX + perpX,
          0.015,
          baseZ + perpZ,
          midX - midPerpX,
          midY,
          midZ - midPerpZ,
          midX + midPerpX,
          midY,
          midZ + midPerpZ,
          tipX,
          tipY,
          tipZ,
          color,
        );
      }
      placed += 1;
    }

    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute(
      "position",
      new THREE.Float32BufferAttribute(positions, 3),
    );
    geometry.setAttribute("color", new THREE.Float32BufferAttribute(colors, 3));
    geometry.computeVertexNormals();
    const mesh = new THREE.Mesh(geometry, grassBladeMat);
    mesh.castShadow = false;
    mesh.receiveShadow = true;
    mesh.frustumCulled = false;
    return mesh;
  };
  scene.add(makeGrassTufts());

  const pebbleRandom = seededRandom(229);
  const pebbleParts: Part[] = [];
  for (let i = 0; i < 34; i += 1) {
    const z = 4.45 + pebbleRandom() * 5.4;
    const side = pebbleRandom() > 0.5 ? 1 : -1;
    const x = side * (0.72 + pebbleRandom() * 0.35) + (pebbleRandom() - 0.5) * 0.35;
    const radius = 0.04 + pebbleRandom() * 0.055;
    const blob = blobGeometries[i % blobGeometries.length];
    const matrix = makeMatrix(
      x,
      0.02 + radius * 0.5,
      z,
      pebbleRandom() * 0.6,
      pebbleRandom() * Math.PI * 2,
      pebbleRandom() * 0.6,
      radius * (1 + pebbleRandom() * 0.4),
      radius * (0.55 + pebbleRandom() * 0.25),
      radius * (1 + pebbleRandom() * 0.4),
    );
    pebbleParts.push({ geometry: blob, matrix });
  }
  const pebbles = new THREE.Mesh(mergeParts(pebbleParts), pebbleMat);
  pebbles.castShadow = true;
  pebbles.receiveShadow = true;
  scene.add(pebbles);

  /* ------------------- Cordillera de la Costa y mar ------------------ */

  const mountainMat = (color: number) =>
    standard({
      color,
      map: mountainTextures.map,
      bumpMap: mountainTextures.bumpMap,
      bumpScale: 0.4,
      roughness: 1,
      vertexColors: true,
    });

  const makeRidge = (
    width: number,
    depth: number,
    amplitude: number,
    seed: number,
    peakFreq: number,
    z: number,
    material: THREE.Material,
    gaps: { x: number; width: number; dip: number }[] = [],
  ) => {
    const segX = isCompact ? 72 : 116;
    const segZ = isCompact ? 12 : 16;
    const geometry = new THREE.PlaneGeometry(width, depth, segX, segZ);
    geometry.rotateX(-Math.PI / 2);
    const pos = geometry.attributes.position as THREE.BufferAttribute;
    const colors: number[] = [];
    for (let i = 0; i < pos.count; i += 1) {
      const px = pos.getX(i);
      const pz = pos.getZ(i);
      const u = px / (width / 2);
      const zt = (pz + depth / 2) / depth;
      const peakBase =
        0.55 +
        0.24 * Math.sin(u * peakFreq + seed * 0.71) +
        0.14 * Math.sin(u * peakFreq * 2.23 + seed * 1.3 + 1.7) +
        0.08 * Math.sin(u * peakFreq * 4.61 + seed * 0.4 + 0.3) +
        0.05 * Math.sin(u * peakFreq * 8.3 + seed * 2.1);
      let gapFactor = 1;
      for (const gap of gaps) {
        const g = Math.exp(-Math.pow((px - gap.x) / gap.width, 2));
        gapFactor *= 1 - gap.dip * g;
      }
      const peak = Math.max(0.08, peakBase) * gapFactor;
      const crest = Math.exp(-Math.pow((zt - 0.42) / 0.31, 2));
      const shoulder = 0.3 * Math.exp(-Math.pow((zt - 0.2) / 0.17, 2));
      const crag =
        1 +
        0.11 * Math.sin(px * 0.23 + zt * 9 + seed * 0.5) +
        0.055 * Math.sin(px * 0.51 - zt * 14 + seed * 1.4);
      let h =
        amplitude *
        peak *
        (crest + shoulder * (0.55 + 0.45 * peak)) *
        crag;
      h += amplitude * 0.022 * Math.sin(px * 0.31 + seed) * crest;
      h = Math.max(0.02, h);
      pos.setY(i, h);
      const t = clamp01(h / (amplitude * 0.92));
      const shade = 0.74 + 0.26 * Math.pow(t, 0.85);
      colors.push(shade, shade, shade);
    }
    geometry.setAttribute("color", new THREE.Float32BufferAttribute(colors, 3));
    geometry.computeVertexNormals();
    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.set(0, 0.15, z);
    mesh.receiveShadow = false;
    mesh.castShadow = false;
    scene.add(mesh);
    return mesh;
  };

  const seaPlaneGeometry = new THREE.PlaneGeometry(120, 110);
  seaPlaneGeometry.rotateX(-Math.PI / 2);
  const sea = new THREE.Mesh(
    seaPlaneGeometry,
    standard({
      map: seaTexture,
      color: 0xb9edf2,
      roughness: 0.32,
      metalness: 0.16,
      emissive: new THREE.Color(0x1c6f88),
      emissiveIntensity: 0.32,
      fog: false,
    }),
  );
  sea.rotation.x = 0.11;
  sea.position.set(135, 7.4, -108);
  scene.add(sea);

  makeRidge(300, 34, 10.5, 7, 5.2, -46, mountainMat(0x86b26c), [
    { x: 68, width: 9, dip: 0.95 },
    { x: -38, width: 8, dip: 0.95 },
    { x: 21, width: 6.5, dip: 0.9 },
  ]);
  makeRidge(340, 44, 19, 19, 6.0, -76, mountainMat(0x6fa27b), [
    { x: 106, width: 13.5, dip: 0.95 },
    { x: -52, width: 11, dip: 0.95 },
    { x: 34, width: 9, dip: 0.88 },
  ]);
  makeRidge(440, 64, 30, 33, 4.6, -128, mountainMat(0x82b3c0), [
    { x: 171, width: 22, dip: 0.95 },
    { x: -77, width: 18, dip: 0.95 },
    { x: 61, width: 14, dip: 0.9 },
  ]);

  const cloudWhiteMat = standard({
    color: 0xeef5f7,
    roughness: 1,
    fog: false,
    emissive: new THREE.Color(0xffffff),
    emissiveIntensity: 0.4,
    transparent: true,
    opacity: 0.96,
    depthWrite: false,
  });
  const cloudShadeMat = standard({
    color: 0xc9dde6,
    roughness: 1,
    fog: false,
    emissive: new THREE.Color(0xb9d2de),
    emissiveIntensity: 0.24,
    transparent: true,
    opacity: 0.9,
    depthWrite: false,
  });
  const cloudDefs = [
    [-58, 37, -142, 0.8, 501],
    [-16, 44, -158, 0.92, 509],
    [34, 39, -148, 0.8, 521],
    [76, 44, -164, 0.86, 541],
    [-96, 32, -154, 0.72, 557],
    [18, 30, -170, 0.66, 563],
    [60, 29, -158, 0.68, 571],
    [-38, 30, -168, 0.64, 577],
    [110, 31, -150, 0.7, 587],
    [-78, 27, -160, 0.62, 593],
  ] as const;
  for (const [cx, cy, cz, scale, seed] of cloudDefs) {
    const random = seededRandom(seed * 11 + 3);
    const whiteParts: Part[] = [];
    const shadeParts: Part[] = [];
    for (let i = 0; i < 9; i += 1) {
      const t = i / 8;
      const lift = Math.sin(t * Math.PI);
      const offX = (t - 0.5) * 15 * scale + (random() - 0.5) * 2.4 * scale;
      const width = (4.0 + random() * 2.8) * scale;
      const height = (3.0 + random() * 1.7) * scale * (0.8 + lift * 0.35);
      const offY =
        (random() - 0.32) * 1.7 * scale + lift * 2.7 * scale;
      const offZ = (random() - 0.5) * 3.2 * scale;
      const blob = blobGeometries[(i + seed) % blobGeometries.length];
      whiteParts.push({
        geometry: blob,
        matrix: makeMatrix(
          offX,
          offY,
          offZ,
          (random() - 0.5) * 0.2,
          random() * Math.PI * 2,
          (random() - 0.5) * 0.2,
          width,
          height,
          width * (0.78 + random() * 0.16),
        ),
      });
      if (i === 1 || i === 3 || i === 5 || i === 6) {
        shadeParts.push({
          geometry: blob,
          matrix: makeMatrix(
            offX,
            offY - height * 0.5,
            offZ + 0.4,
            0,
            random() * Math.PI * 2,
            0,
            width * 0.78,
            height * 0.55,
            width * 0.62,
          ),
        });
      }
    }
    const cloudWhite = new THREE.Mesh(mergeParts(whiteParts), cloudWhiteMat);
    const cloudShade = new THREE.Mesh(mergeParts(shadeParts), cloudShadeMat);
    cloudWhite.position.set(cx, cy, cz);
    cloudShade.position.set(cx, cy, cz);
    cloudWhite.frustumCulled = false;
    cloudShade.frustumCulled = false;
    scene.add(cloudShade);
    scene.add(cloudWhite);
  }

  /* ----------------------------- Luces ------------------------------- */

  const hemisphere = new THREE.HemisphereLight(0xf1f6ee, 0x7f9665, 1.12);
  scene.add(hemisphere);

  const sun = new THREE.DirectionalLight(0xfff0d4, 2.55);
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

  const fillLight = new THREE.DirectionalLight(0xb9d9ea, 0.5);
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
    const roofTone = smoothRange(p, 0.3, 0.9);
    terracottaMat.color.lerpColors(roofOldColor, roofNewColor, roofTone);
    roofMat.color.lerpColors(roofOldColor, roofNewColor, roofTone);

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
      const maps = [
        standardMaterial.map,
        standardMaterial.bumpMap,
        standardMaterial.roughnessMap,
        standardMaterial.normalMap,
      ];
      maps.forEach((texture) => texture?.dispose());
      material.dispose();
    });
    renderer.dispose();
  };

  return { setProgress, advance, resize, render, dispose };
}
