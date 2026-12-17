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
    weathering?: boolean;
  },
) {
  const { size, base, blotches, seed, repeat, weathering = false } = options;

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

      if (weathering) {
        const wear = seededRandom(seed + 991);

        for (let i = 0; i < 13; i += 1) {
          const x = wear() * s;
          const top = wear() * s * 0.46;
          const length = s * (0.22 + wear() * 0.52);
          const width = s * (0.014 + wear() * 0.036);
          const tone = wear() > 0.5 ? "112, 102, 82" : "120, 124, 100";
          const damp = context.createLinearGradient(
            x,
            top,
            x + width * 0.6,
            top + length,
          );
          damp.addColorStop(0, `rgba(${tone}, 0)`);
          damp.addColorStop(0.18, `rgba(${tone}, 0.085)`);
          damp.addColorStop(0.72, `rgba(${tone}, 0.045)`);
          damp.addColorStop(1, `rgba(${tone}, 0)`);
          context.fillStyle = damp;
          context.fillRect(x, top, width, length);
        }

        for (let i = 0; i < 11; i += 1) {
          let x = wear() * s;
          let y = wear() * s;
          context.beginPath();
          context.moveTo(x, y);
          const steps = 2 + Math.floor(wear() * 4);
          for (let step = 0; step < steps; step += 1) {
            x += (wear() - 0.5) * s * 0.085;
            y += s * (0.024 + wear() * 0.06);
            context.lineTo(x, y);
          }
          context.strokeStyle =
            wear() > 0.34
              ? "rgba(96, 84, 66, 0.2)"
              : "rgba(250, 244, 230, 0.2)";
          context.lineWidth = 0.6 + wear() * 0.8;
          context.stroke();
        }

        for (let i = 0; i < 22; i += 1) {
          const x = wear() * s;
          const y = wear() * s;
          const radius = s * (0.012 + wear() * 0.048);
          context.globalAlpha = 0.05 + wear() * 0.08;
          context.fillStyle = wear() > 0.46 ? "#c3b49b" : "#ece2d0";
          context.beginPath();
          const sides = 7;
          for (let side = 0; side < sides; side += 1) {
            const angle = (side / sides) * Math.PI * 2;
            const r = radius * (0.62 + wear() * 0.78);
            const px = x + Math.cos(angle) * r;
            const py = y + Math.sin(angle) * r * 0.7;
            if (side === 0) context.moveTo(px, py);
            else context.lineTo(px, py);
          }
          context.closePath();
          context.fill();
        }
        context.globalAlpha = 1;
      }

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
      context.fillStyle = "#6f8358";
      context.fillRect(0, 0, s, s);
      const random = seededRandom(31);
      const greens = [
        "#5d7248",
        "#7a8e5f",
        "#53683f",
        "#889a6b",
        "#6e8254",
        "#64794d",
      ];
      const earths = ["#8c8465", "#777157", "#9b9072"];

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
              ? "#869e6a"
              : "#48603a"
            : "#9b916d";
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
      context.fillStyle = "#c9c7b6";
      context.fillRect(0, 0, s, s);
      const random = seededRandom(401);
      const speckles = [
        "#a9a790",
        "#dcd8c4",
        "#879370",
        "#b9b39b",
        "#98a07f",
        "#c2bba4",
        "#d1ccb8",
      ];
      for (let i = 0; i < 420; i += 1) {
        const radius = s * (0.02 + random() * 0.1);
        context.globalAlpha = 0.08 + random() * 0.16;
        context.fillStyle = speckles[Math.floor(random() * speckles.length)];
        context.beginPath();
        context.arc(random() * s, random() * s, radius, 0, Math.PI * 2);
        context.fill();
      }
      for (let i = 0; i < 70; i += 1) {
        const x = random() * s;
        const top = random() * s * 0.7;
        const length = s * (0.15 + random() * 0.45);
        const width = s * (0.01 + random() * 0.05);
        const gradient = context.createLinearGradient(x, top, x + width * 2, top + length);
        gradient.addColorStop(0, "rgba(72, 86, 70, 0)");
        gradient.addColorStop(0.5, "rgba(72, 86, 70, 0.15)");
        gradient.addColorStop(1, "rgba(72, 86, 70, 0)");
        context.fillStyle = gradient;
        context.fillRect(x, top, width * 2.5, length);
      }
      for (let i = 0; i < 2300; i += 1) {
        const x = random() * s;
        const y = random() * s;
        const rx = s * (0.005 + random() * 0.022);
        const ry = rx * (0.35 + random() * 0.45);
        const shade = random();
        context.globalAlpha = 0.1 + random() * 0.22;
        context.fillStyle =
          shade < 0.45
            ? "#b6ad96"
            : shade < 0.78
              ? "#7c8a63"
              : "#d8d0b9";
        context.beginPath();
        context.ellipse(
          x,
          y,
          rx,
          ry,
          random() * Math.PI,
          0,
          Math.PI * 2,
        );
        context.fill();
      }
      for (let i = 0; i < 120; i += 1) {
        const x = random() * s;
        const top = random() * s * 0.55;
        const length = s * (0.18 + random() * 0.5);
        const width = s * (0.012 + random() * 0.045);
        const gradient = context.createLinearGradient(x, top, x + width * 2, top + length);
        gradient.addColorStop(0, "rgba(118, 102, 82, 0)");
        gradient.addColorStop(0.5, "rgba(118, 102, 82, 0.2)");
        gradient.addColorStop(1, "rgba(118, 102, 82, 0)");
        context.fillStyle = gradient;
        context.fillRect(x, top, width * 2.5, length);
      }
      for (let i = 0; i < 7000; i += 1) {
        const x = random() * s;
        const y = random() * s;
        const r = s * (0.002 + random() * 0.009);
        const shade = random();
        context.globalAlpha = 0.12 + random() * 0.26;
        context.fillStyle =
          shade < 0.36 ? "#5d6d4e" : shade < 0.72 ? "#e2dcc6" : "#8d9b78";
        context.beginPath();
        context.arc(x, y, r, 0, Math.PI * 2);
        context.fill();
      }
      context.globalAlpha = 1;
    },
    { srgb: true, repeatX: 12, repeatY: 4 },
  );

  const bumpMap = createCanvasTexture(
    renderer,
    size,
    (context, s) => {
      context.fillStyle = "#808080";
      context.fillRect(0, 0, s, s);
      const random = seededRandom(409);
      for (let i = 0; i < 520; i += 1) {
        const radius = s * (0.01 + random() * 0.06);
        const shade = clampByte(86 + random() * 94);
        context.globalAlpha = 0.16 + random() * 0.24;
        context.fillStyle = `rgb(${shade}, ${shade}, ${shade})`;
        context.beginPath();
        context.arc(random() * s, random() * s, radius, 0, Math.PI * 2);
        context.fill();
      }
      for (let i = 0; i < 3000; i += 1) {
        const radius = s * (0.002 + random() * 0.008);
        const shade = clampByte(random() > 0.5 ? 192 : 72);
        context.globalAlpha = 0.14 + random() * 0.22;
        context.fillStyle = `rgb(${shade}, ${shade}, ${shade})`;
        context.beginPath();
        context.arc(random() * s, random() * s, radius, 0, Math.PI * 2);
        context.fill();
      }
      context.globalAlpha = 1;
      addPixelGrain(context, s, seededRandom(419), 12);
    },
    { srgb: false, repeatX: 12, repeatY: 4 },
  );

  return { map, bumpMap };
}

function makeSeaTexture(renderer: THREE.WebGLRenderer, size: number) {
  return createCanvasTexture(
    renderer,
    size,
    (context, s) => {
      const gradient = context.createLinearGradient(0, 0, 0, s);
      gradient.addColorStop(0, "#4b8fa6");
      gradient.addColorStop(0.42, "#34788f");
      gradient.addColorStop(1, "#205a76");
      context.fillStyle = gradient;
      context.fillRect(0, 0, s, s);
      const random = seededRandom(431);
      for (let i = 0; i < 120; i += 1) {
        const y = random() * s;
        const band = context.createLinearGradient(0, y - s * 0.02, 0, y + s * 0.02);
        const dark = random() > 0.5;
        band.addColorStop(0, "rgba(255, 255, 255, 0)");
        band.addColorStop(
          0.5,
          dark ? "rgba(18, 58, 82, 0.14)" : "rgba(192, 226, 233, 0.1)",
        );
        band.addColorStop(1, "rgba(255, 255, 255, 0)");
        context.fillStyle = band;
        context.fillRect(0, y - s * 0.02, s, s * 0.04);
      }
      for (let i = 0; i < 700; i += 1) {
        const y = random() * s;
        const x = random() * s;
        const width = s * (0.01 + random() * 0.1);
        const height = s * (0.0015 + random() * 0.0035);
        context.globalAlpha = 0.05 + random() * 0.13;
        context.fillStyle = random() > 0.42 ? "#c5e2e7" : "#163f5a";
        context.beginPath();
        context.ellipse(x, y, width, height, 0, 0, Math.PI * 2);
        context.fill();
      }
      context.globalAlpha = 1;
    },
    { srgb: true, repeatX: 3, repeatY: 2 },
  );
}

function makeLeafAtlasTexture(renderer: THREE.WebGLRenderer, size: number) {
  const texture = createCanvasTexture(
    renderer,
    size,
    (context, s) => {
      context.clearRect(0, 0, s, s);
      const cell = s / 2;
      const cells = [
        [0, 0, 3],
        [1, 0, 11],
        [0, 1, 23],
        [1, 1, 37],
      ] as const;

      const drawLeaf = (
        x: number,
        y: number,
        length: number,
        width: number,
        angle: number,
        shade: number,
      ) => {
        const tipShade = clampByte(shade * 1.06);
        const baseShade = clampByte(shade * 0.78);
        context.save();
        context.translate(x, y);
        context.rotate(angle);
        context.fillStyle = "rgba(28, 34, 24, 0.24)";
        context.beginPath();
        context.ellipse(
          length * 0.03 + 1,
          2.4,
          length * 0.5,
          width * 0.46,
          0,
          0,
          Math.PI * 2,
        );
        context.fill();
        const fill = context.createLinearGradient(-length * 0.5, 0, length * 0.5, 0);
        fill.addColorStop(
          0,
          `rgb(${baseShade}, ${baseShade}, ${clampByte(baseShade * 0.9)})`,
        );
        fill.addColorStop(
          0.55,
          `rgb(${clampByte(shade)}, ${clampByte(shade)}, ${clampByte(shade * 0.9)})`,
        );
        fill.addColorStop(
          1,
          `rgb(${tipShade}, ${tipShade}, ${clampByte(tipShade * 0.9)})`,
        );
        context.fillStyle = fill;
        context.beginPath();
        context.moveTo(-length * 0.5, 0);
        context.quadraticCurveTo(-length * 0.04, -width, length * 0.5, 0);
        context.quadraticCurveTo(-length * 0.04, width, -length * 0.5, 0);
        context.closePath();
        context.fill();
        context.strokeStyle = "rgba(45, 54, 38, 0.35)";
        context.lineWidth = Math.max(0.7, length * 0.035);
        context.beginPath();
        context.moveTo(-length * 0.46, 0);
        context.lineTo(length * 0.42, 0);
        context.stroke();
        context.restore();
      };

      for (const [col, row, seed] of cells) {
        const random = seededRandom(seed * 97 + 13);
        const originX = col * cell;
        const originY = row * cell;
        const centerX = cell * 0.5;
        const centerY = cell * 0.5;
        context.save();
        context.beginPath();
        context.rect(originX, originY, cell, cell);
        context.clip();
        context.translate(originX, originY);

        for (let layer = 0; layer < 3; layer += 1) {
          const leaves = 42;
          for (let i = 0; i < leaves; i += 1) {
            const angle = random() * Math.PI * 2;
            const radial = Math.pow(random(), 0.56) * cell * 0.37;
            const x = centerX + Math.cos(angle) * radial;
            const y = centerY + Math.sin(angle) * radial * 0.94;
            const length = cell * (0.072 + random() * 0.052);
            const width = length * (0.42 + random() * 0.16);
            const light =
              0.8 +
              layer * 0.075 -
              ((y - centerY) / cell) * 0.22 -
              ((x - centerX) / cell) * 0.12 +
              (random() - 0.5) * 0.16;
            const shade = clampByte(248 * Math.min(1, Math.max(0.5, light)));
            drawLeaf(
              x,
              y,
              length,
              width,
              angle + (random() - 0.5) * 1.2,
              shade,
            );
          }
        }
        context.restore();
      }
    },
    { srgb: true },
  );
  texture.wrapS = THREE.ClampToEdgeWrapping;
  texture.wrapT = THREE.ClampToEdgeWrapping;
  return texture;
}

function makeFlowerAtlasTexture(renderer: THREE.WebGLRenderer, size: number) {
  const texture = createCanvasTexture(
    renderer,
    size,
    (context, s) => {
      context.clearRect(0, 0, s, s);
      const cell = s / 2;
      const cells = [
        [0, 0, 51],
        [1, 0, 67],
        [0, 1, 83],
        [1, 1, 97],
      ] as const;

      for (const [col, row, seed] of cells) {
        const random = seededRandom(seed * 53 + 7);
        context.save();
        context.beginPath();
        context.rect(col * cell, row * cell, cell, cell);
        context.clip();
        context.translate(col * cell, row * cell);
        for (let i = 0; i < 9; i += 1) {
          const angle = random() * Math.PI * 2;
          const radial = Math.sqrt(random()) * cell * 0.32;
          const cx = cell * 0.5 + Math.cos(angle) * radial;
          const cy = cell * 0.5 + Math.sin(angle) * radial * 0.92;
          const radius = cell * (0.058 + random() * 0.036);
          const petals = 5;
          const shade = clampByte(222 + random() * 30);
          context.fillStyle = "rgba(32, 26, 24, 0.2)";
          context.beginPath();
          context.arc(cx + 2, cy + 3, radius * 1.02, 0, Math.PI * 2);
          context.fill();
          for (let p = 0; p < petals; p += 1) {
            const petalAngle = (p / petals) * Math.PI * 2 + random() * 0.3;
            const px = cx + Math.cos(petalAngle) * radius * 0.56;
            const py = cy + Math.sin(petalAngle) * radius * 0.56;
            const petalShade = clampByte(
              shade - 16 + random() * 24 - (Math.sin(petalAngle) * 8),
            );
            context.fillStyle = `rgb(${petalShade}, ${clampByte(petalShade * 0.95)}, ${clampByte(petalShade * 0.92)})`;
            context.beginPath();
            context.ellipse(
              px,
              py,
              radius * 0.68,
              radius * 0.43,
              petalAngle,
              0,
              Math.PI * 2,
            );
            context.fill();
          }
          context.fillStyle = `rgb(${clampByte(shade * 0.76)}, ${clampByte(shade * 0.66)}, ${clampByte(shade * 0.52)})`;
          context.beginPath();
          context.arc(cx, cy, radius * 0.24, 0, Math.PI * 2);
          context.fill();
        }
        context.restore();
      }
    },
    { srgb: true },
  );
  texture.wrapS = THREE.ClampToEdgeWrapping;
  texture.wrapT = THREE.ClampToEdgeWrapping;
  return texture;
}

function makePalmFrondTexture(renderer: THREE.WebGLRenderer, size: number) {
  const texture = createCanvasTexture(
    renderer,
    size,
    (context, s) => {
      context.clearRect(0, 0, s, s);
      const random = seededRandom(613);
      const midY = s * 0.5;
      const stations = 44;
      const centerPoint = (t: number) =>
        new THREE.Vector2(
          s * (0.025 + 0.95 * t),
          midY + Math.sin(t * Math.PI) * s * 0.012 - t * t * s * 0.035,
        );

      for (const dir of [-1, 1] as const) {
        for (let i = 0; i < stations; i += 1) {
          const t = 0.035 + (i / (stations - 1)) * 0.945;
          const base = centerPoint(t);
          const envelope = Math.pow(
            Math.max(0.08, Math.sin(Math.PI * Math.min(1, t * 1.03 + 0.02))),
            0.42,
          );
          const length = s * (0.035 + 0.44 * envelope) * (0.9 + random() * 0.18);
          const sweep = s * (0.05 + 0.18 * envelope);
          const tip = new THREE.Vector2(
            base.x + sweep,
            base.y + dir * length + s * 0.025 * envelope,
          );
          const dx = tip.x - base.x;
          const dy = tip.y - base.y;
          const norm = Math.max(0.001, Math.sqrt(dx * dx + dy * dy));
          const px = -dy / norm;
          const py = dx / norm;
          const baseWidth = s * (0.009 + random() * 0.006) * (0.75 + envelope * 0.5);
          const midX = base.x + dx * 0.46;
          const midYl = base.y + dy * 0.46;
          const midW = baseWidth * 0.78;
          const shade = clampByte(
            (dir < 0 ? 218 : 188) + random() * 26 - t * 14,
          );

          context.fillStyle = "rgba(32, 40, 28, 0.24)";
          context.beginPath();
          context.moveTo(base.x - px * baseWidth + 2, base.y - py * baseWidth + 3);
          context.quadraticCurveTo(
            midX - px * midW + 2,
            midYl - py * midW + 3,
            tip.x + 2,
            tip.y + 3,
          );
          context.quadraticCurveTo(
            midX + px * midW + 2,
            midYl + py * midW + 3,
            base.x + px * baseWidth + 2,
            base.y + py * baseWidth + 3,
          );
          context.closePath();
          context.fill();

          const fill = context.createLinearGradient(
            base.x,
            base.y,
            tip.x,
            tip.y,
          );
          fill.addColorStop(
            0,
            `rgb(${clampByte(shade * 0.8)}, ${clampByte(shade * 0.84)}, ${clampByte(shade * 0.74)})`,
          );
          fill.addColorStop(
            0.55,
            `rgb(${clampByte(shade)}, ${clampByte(shade)}, ${clampByte(shade * 0.9)})`,
          );
          fill.addColorStop(
            1,
            `rgb(${clampByte(shade * 1.04)}, ${clampByte(shade * 1.04)}, ${clampByte(shade * 0.92)})`,
          );
          context.fillStyle = fill;
          context.beginPath();
          context.moveTo(base.x - px * baseWidth, base.y - py * baseWidth);
          context.quadraticCurveTo(
            midX - px * midW,
            midYl - py * midW,
            tip.x,
            tip.y,
          );
          context.quadraticCurveTo(
            midX + px * midW,
            midYl + py * midW,
            base.x + px * baseWidth,
            base.y + py * baseWidth,
          );
          context.closePath();
          context.fill();
        }
      }

      const rachisStart = centerPoint(0.015);
      const rachisEnd = centerPoint(0.99);
      const rachisGradient = context.createLinearGradient(
        rachisStart.x,
        rachisStart.y,
        rachisEnd.x,
        rachisEnd.y,
      );
      rachisGradient.addColorStop(0, "rgb(172, 176, 142)");
      rachisGradient.addColorStop(1, "rgb(116, 128, 96)");
      context.strokeStyle = rachisGradient;
      context.lineCap = "round";
      context.lineWidth = s * 0.024;
      context.beginPath();
      context.moveTo(rachisStart.x, rachisStart.y);
      context.quadraticCurveTo(
        s * 0.5,
        midY - s * 0.055,
        rachisEnd.x,
        rachisEnd.y,
      );
      context.stroke();
    },
    { srgb: true },
  );
  texture.wrapS = THREE.ClampToEdgeWrapping;
  texture.wrapT = THREE.ClampToEdgeWrapping;
  return texture;
}

function makeCloudTexture(
  renderer: THREE.WebGLRenderer,
  seed: number,
): THREE.CanvasTexture {
  const width = 512;
  const height = 256;
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext("2d");
  if (!context) throw new Error("No se pudo crear la textura de nube");
  const image = context.createImageData(width, height);
  const data = image.data;
  const hash = (x: number, y: number) => {
    const n =
      Math.sin(x * 127.1 + y * 311.7 + seed * 74.233 + 19.19) * 43758.5453;
    return n - Math.floor(n);
  };
  const valueNoise = (x: number, y: number) => {
    const ix = Math.floor(x);
    const iy = Math.floor(y);
    const fx = x - ix;
    const fy = y - iy;
    const sx = fx * fx * (3 - 2 * fx);
    const sy = fy * fy * (3 - 2 * fy);
    const a = hash(ix, iy);
    const b = hash(ix + 1, iy);
    const c = hash(ix, iy + 1);
    const d = hash(ix + 1, iy + 1);
    return a + (b - a) * sx + (c - a) * sy + (a - b - c + d) * sx * sy;
  };
  const fbm = (x: number, y: number) => {
    let sum = 0;
    let amplitude = 0.52;
    let frequency = 1;
    let norm = 0;
    for (let octave = 0; octave < 5; octave += 1) {
      sum += valueNoise(x * frequency, y * frequency) * amplitude;
      norm += amplitude;
      frequency *= 2.03;
      amplitude *= 0.5;
    }
    return sum / norm;
  };
  const smooth = (edge0: number, edge1: number, value: number) => {
    const t = clamp01((value - edge0) / (edge1 - edge0));
    return t * t * (3 - 2 * t);
  };
  const seedOffset = seed * 0.317 + 2.1;

  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      const u = (x / (width - 1)) * 2 - 1;
      const v = (y / (height - 1)) * 2 - 1;
      const warpX =
        (fbm(u * 1.35 + seedOffset, v * 1.6 + seedOffset * 0.6) - 0.5) * 0.38;
      const warpY =
        (fbm(u * 1.5 - seedOffset * 0.4, v * 1.4 + seedOffset) - 0.5) * 0.24;
      const wu = u + warpX;
      const wv = v + warpY;
      const centerY = -0.04;
      const verticalRadius = wv < centerY ? 0.88 : 0.58;
      const qx = wu / 0.86;
      const qy = (wv - centerY) / verticalRadius;
      const radius = Math.sqrt(qx * qx + qy * qy);
      const envelope = smooth(1.08, 0.2, radius);
      const billow =
        fbm(wu * 2.7 + seedOffset * 1.2, wv * 3.2 - seedOffset) * 0.68 +
        fbm(wu * 6.4 + seedOffset, wv * 7.2 + seedOffset * 0.8) * 0.32;
      const density = envelope * 1.24 + (billow - 0.53) * 0.78 - 0.06;
      let alpha = smooth(0.02, 0.54, density);
      const border =
        smooth(1.0, 0.8, Math.abs(u)) * smooth(1.0, 0.8, Math.abs(v));
      alpha = clamp01(alpha * 0.94 * border);
      const lit = clamp01(
        0.53 +
          0.36 * (0.2 - wv) +
          (billow - 0.5) * 0.28 -
          (1 - envelope) * 0.05,
      );
      const r = Math.round(166 + 86 * lit);
      const g = Math.round(178 + 72 * lit);
      const b = Math.round(192 + 54 * lit);
      const index = (y * width + x) * 4;
      data[index] = r;
      data[index + 1] = g;
      data[index + 2] = b;
      data[index + 3] = Math.round(alpha * 255);
    }
  }
  context.putImageData(image, 0, 0);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = THREE.ClampToEdgeWrapping;
  texture.wrapT = THREE.ClampToEdgeWrapping;
  texture.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  return texture;
}

function makeGrassTextures(renderer: THREE.WebGLRenderer, size: number) {
  const repeatX = 14;
  const repeatY = 9;
  const strokes = 2600;
  const map = createCanvasTexture(
    renderer,
    size,
    (context, s) => {
      context.fillStyle = "#788d58";
      context.fillRect(0, 0, s, s);
      const random = seededRandom(59);
      const tones = ["#6b8150", "#849868", "#607547", "#91a272", "#728754", "#86996b"];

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
    base.addColorStop(0, "#27424e");
    base.addColorStop(0.55, "#324f5c");
    base.addColorStop(1, "#3d5c68");
    context.fillStyle = base;
    context.fillRect(0, 0, s, s);

    const warm = context.createLinearGradient(0, s * 0.5, 0, s);
    warm.addColorStop(0, "rgba(255, 190, 120, 0)");
    warm.addColorStop(1, "rgba(255, 190, 120, 0.04)");
    context.fillStyle = warm;
    context.fillRect(0, 0, s, s);

    context.save();
    context.translate(s * 0.5, s * 0.5);
    context.rotate(-0.6);
    const streak = context.createLinearGradient(-s * 0.42, 0, s * 0.42, 0);
    streak.addColorStop(0, "rgba(226, 240, 242, 0)");
    streak.addColorStop(0.4, "rgba(226, 240, 242, 0)");
    streak.addColorStop(0.5, "rgba(226, 240, 242, 0.07)");
    streak.addColorStop(0.6, "rgba(226, 240, 242, 0)");
    streak.addColorStop(1, "rgba(226, 240, 242, 0)");
    context.fillStyle = streak;
    context.fillRect(-s, -s * 0.42, s * 2, s * 0.84);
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
  const isCompact =
    Math.min(window.innerWidth, window.innerHeight) < 768 ||
    window.matchMedia("(pointer: coarse)").matches;
  const textureSize = isCompact ? 512 : 1024;

  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: !isCompact,
    alpha: true,
    powerPreference: isCompact ? "default" : "high-performance",
    failIfMajorPerformanceCaveat: false,
  });
  renderer.setPixelRatio(
    Math.min(window.devicePixelRatio || 1, isCompact ? 1.75 : 2.5),
  );
  renderer.setClearColor(0x000000, 0);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;

  const handleContextLost = (event: Event) => {
    event.preventDefault();
  };
  canvas.addEventListener("webglcontextlost", handleContextLost, false);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.0;
  renderer.localClippingEnabled = true;

  const scene = new THREE.Scene();
  scene.fog = new THREE.Fog(0xd3e0e2, 58, 235);

  const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 240);
  const cameraPosition = new THREE.Vector3();
  const cameraTarget = new THREE.Vector3();
  const cameraOffset = new THREE.Vector3();

  /* ------------------------------ Texturas ------------------------------ */

  const rawStucco = makeStuccoTextures(renderer, {
    base: "#ddd3c1",
    blotches: [
      "#bfb19b",
      "#eae1d1",
      "#ab9e89",
      "#d2c5b0",
      "#9c907d",
      "#f2ebdd",
    ],
    seed: 7,
    repeat: 3,
    size: textureSize,
    weathering: true,
  });
  const creamStucco = makeStuccoTextures(renderer, {
    base: "#f2eadc",
    blotches: ["#fffaf0", "#e4d8c4", "#d9ccb6", "#fcf6ea", "#eae0ce"],
    seed: 19,
    repeat: 3,
    size: textureSize,
  });
  const groundTextures = makeGroundTextures(renderer, textureSize);
  const grassTextures = makeGrassTextures(renderer, textureSize);
  const roofTextures = makeRoofTileTextures(renderer, textureSize);
  const stoneTextures = makeStoneTextures(
    renderer,
    Math.min(textureSize, 512),
  );
  const porchTextures = makePorchTileTextures(renderer, 512);
  const glassTexture = makeGlassTexture(renderer, 512);
  const leafBump = makeLeafBumpTexture(renderer, 512);
  const barkBump = makeBarkBumpTexture(renderer, 512);
  const mountainTextures = makeMountainTextures(renderer, Math.min(textureSize, 512));
  const seaTexture = makeSeaTexture(renderer, Math.min(textureSize, 512));
  const leafAtlas = makeLeafAtlasTexture(renderer, textureSize);
  const flowerAtlas = makeFlowerAtlasTexture(renderer, Math.min(textureSize, 512));
  const palmFrondTexture = makePalmFrondTexture(renderer, textureSize);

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
    color: 0xf2ecdf,
    roughness: 0.98,
  });
  const paintMat = standard({
    map: creamStucco.map,
    bumpMap: creamStucco.bumpMap,
    bumpScale: 0.045,
    color: 0xffffff,
    roughness: 0.9,
    clippingPlanes: [paintPlane],
    clipShadows: true,
  });
  const frameMat = standard({
    map: creamStucco.map,
    bumpMap: creamStucco.bumpMap,
    bumpScale: 0.03,
    color: 0xbcb1a0,
    roughness: 0.92,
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
    roughness: 0.3,
    metalness: 0.12,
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
    map: palmFrondTexture,
    color: 0x526f45,
    roughness: 0.9,
    bumpMap: leafBump,
    bumpScale: 0.015,
    alphaTest: 0.3,
    side: THREE.DoubleSide,
  });
  palmLeafMat.alphaToCoverage = true;
  const leafMats = [
    standard({
      map: leafAtlas,
      color: 0x607c52,
      roughness: 0.92,
      bumpMap: leafBump,
      bumpScale: 0.02,
      alphaTest: 0.32,
      side: THREE.DoubleSide,
    }),
    standard({
      map: leafAtlas,
      color: 0x7a9362,
      roughness: 0.92,
      bumpMap: leafBump,
      bumpScale: 0.02,
      alphaTest: 0.32,
      side: THREE.DoubleSide,
    }),
    standard({
      map: leafAtlas,
      color: 0x4f6947,
      roughness: 0.92,
      bumpMap: leafBump,
      bumpScale: 0.02,
      alphaTest: 0.32,
      side: THREE.DoubleSide,
    }),
  ];
  leafMats.forEach((material) => {
    material.alphaToCoverage = true;
  });
  const oliveMats = [
    standard({
      map: leafAtlas,
      color: 0x7c8c73,
      roughness: 0.92,
      bumpMap: leafBump,
      bumpScale: 0.02,
      alphaTest: 0.32,
      side: THREE.DoubleSide,
    }),
    standard({
      map: leafAtlas,
      color: 0x93a086,
      roughness: 0.92,
      bumpMap: leafBump,
      bumpScale: 0.02,
      alphaTest: 0.32,
      side: THREE.DoubleSide,
    }),
    standard({
      map: leafAtlas,
      color: 0x687a61,
      roughness: 0.92,
      bumpMap: leafBump,
      bumpScale: 0.02,
      alphaTest: 0.32,
      side: THREE.DoubleSide,
    }),
  ];
  oliveMats.forEach((material) => {
    material.alphaToCoverage = true;
  });
  const cypressMat = standard({
    map: leafAtlas,
    color: 0x425c3d,
    roughness: 0.93,
    bumpMap: leafBump,
    bumpScale: 0.02,
    alphaTest: 0.32,
    side: THREE.DoubleSide,
  });
  cypressMat.alphaToCoverage = true;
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
    new THREE.Color(0x99957b),
    new THREE.Color(0xa6a087),
    new THREE.Color(0x8e8a72),
  ];
  const freshLeafColors = [
    new THREE.Color(0x607c52),
    new THREE.Color(0x7a9362),
    new THREE.Color(0x4f6947),
  ];
  const dryPalmColor = new THREE.Color(0x939073);
  const freshPalmColor = new THREE.Color(0x526f45);
  const rawAgedColor = new THREE.Color(0xe3d8c4);
  const rawCleanColor = new THREE.Color(0xffffff);
  const frameOldColor = new THREE.Color(0xbcb1a0);
  const frameNewColor = new THREE.Color(0xffffff);
  const roofOldColor = new THREE.Color(0x887a68);
  const roofNewColor = new THREE.Color(0xa15b40);
  const stoneOldColor = new THREE.Color(0xb6a792);
  const stoneNewColor = new THREE.Color(0xd6c6ab);
  const stepOldColor = new THREE.Color(0xc6b8a2);
  const stepNewColor = new THREE.Color(0xe7dac3);
  const woodOldColor = new THREE.Color(0x87745f);
  const woodNewColor = new THREE.Color(0xa37443);
  const darkWoodOldColor = new THREE.Color(0x6c5b48);
  const darkWoodNewColor = new THREE.Color(0x4d3725);
  const tealOldColor = new THREE.Color(0x586860);
  const tealNewColor = new THREE.Color(0x385c52);
  const tealPanelOldColor = new THREE.Color(0x526159);
  const tealPanelNewColor = new THREE.Color(0x305149);
  const lawnOldColor = new THREE.Color(0xcdc09f);
  const lawnNewColor = new THREE.Color(0xffffff);
  const groundOldColor = new THREE.Color(0xd3c6a8);
  const groundNewColor = new THREE.Color(0xffffff);
  const grassOldColor = new THREE.Color(0xcbbd99);
  const grassNewColor = new THREE.Color(0xffffff);
  const pathOldColor = new THREE.Color(0xc1b6a3);
  const pathNewColor = new THREE.Color(0xffffff);
  const porchOldColor = new THREE.Color(0xc2b7a4);
  const porchNewColor = new THREE.Color(0xffffff);
  const potOldColor = new THREE.Color(0xa17a65);
  const potNewColor = new THREE.Color(0xbb5e38);
  const brassOldColor = new THREE.Color(0x83704d);
  const brassNewColor = new THREE.Color(0xcfa45b);
  const ironOldColor = new THREE.Color(0x5a4d3d);
  const ironNewColor = new THREE.Color(0x352c24);
  const sunOldColor = new THREE.Color(0xf1e3ce);
  const sunNewColor = new THREE.Color(0xffe8c2);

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

    batch.box(frameMat, width + 0.28, height + 0.28, 0.1, 0, 0, 0.04);
    batch.box(frameMat, width + 0.48, 0.12, 0.19, 0, height / 2 + 0.19, 0.085);
    batch.box(frameMat, width + 0.36, 0.06, 0.14, 0, height / 2 + 0.275, 0.07);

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
    batch.box(frameMat, width, bar, 0.075, 0, height / 2 - bar / 2, 0.135);
    batch.box(frameMat, width, bar, 0.075, 0, -height / 2 + bar / 2, 0.135);
    batch.box(frameMat, bar, height, 0.075, -width / 2 + bar / 2, 0, 0.135);
    batch.box(frameMat, bar, height, 0.075, width / 2 - bar / 2, 0, 0.135);
    batch.box(frameMat, 0.055, height, 0.06, 0, 0, 0.138);
    batch.box(frameMat, width, 0.055, 0.06, 0, height * 0.12, 0.138);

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
    makeBlobGeometry(1, 2),
    makeBlobGeometry(2, 2),
    makeBlobGeometry(3, 2),
    makeBlobGeometry(4, 2),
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

  type CardBucket = {
    positions: number[];
    uvs: number[];
    normals: number[];
  };

  const makeCardBuckets = (count = 3): CardBucket[] =>
    Array.from({ length: count }, () => ({
      positions: [],
      uvs: [],
      normals: [],
    }));

  const cardUp = new THREE.Vector3(0, 1, 0);

  const randomDirection = (random: () => number) => {
    const z = random() * 2 - 1;
    const angle = random() * Math.PI * 2;
    const radius = Math.sqrt(Math.max(0, 1 - z * z));
    return new THREE.Vector3(
      radius * Math.cos(angle),
      z,
      radius * Math.sin(angle),
    );
  };

  const pushCard = (
    bucket: CardBucket,
    center: THREE.Vector3,
    outward: THREE.Vector3,
    width: number,
    height: number,
    atlasIndex: number,
    random: () => number,
  ) => {
    const normal = outward.clone().normalize();
    normal.x += (random() - 0.5) * 0.4;
    normal.y += (random() - 0.5) * 0.28;
    normal.z += (random() - 0.5) * 0.4;
    normal.normalize();

    const tangent = new THREE.Vector3().crossVectors(cardUp, normal);
    if (tangent.lengthSq() < 0.001) tangent.set(1, 0, 0);
    tangent.normalize();
    const bitangent = new THREE.Vector3().crossVectors(normal, tangent);
    const roll = random() * Math.PI * 2;
    const cos = Math.cos(roll);
    const sin = Math.sin(roll);
    const u = tangent
      .clone()
      .multiplyScalar(cos)
      .addScaledVector(bitangent, sin);
    const v = tangent
      .clone()
      .multiplyScalar(-sin)
      .addScaledVector(bitangent, cos);
    const halfWidth = width * (0.46 + random() * 0.08);
    const halfHeight = height * (0.46 + random() * 0.08);

    const cornerA = center
      .clone()
      .addScaledVector(u, -halfWidth)
      .addScaledVector(v, -halfHeight);
    const cornerB = center
      .clone()
      .addScaledVector(u, halfWidth)
      .addScaledVector(v, -halfHeight);
    const cornerC = center
      .clone()
      .addScaledVector(u, halfWidth)
      .addScaledVector(v, halfHeight);
    const cornerD = center
      .clone()
      .addScaledVector(u, -halfWidth)
      .addScaledVector(v, halfHeight);

    const col = atlasIndex % 2;
    const row = Math.floor(atlasIndex / 2) % 2;
    const pad = 0.008;
    const u0 = col * 0.5 + pad;
    const u1 = (col + 1) * 0.5 - pad;
    const v0 = row * 0.5 + pad;
    const v1 = (row + 1) * 0.5 - pad;

    const shadeNormal = outward.clone().normalize();
    shadeNormal.y += 0.3;
    shadeNormal.z += 0.06;
    shadeNormal.normalize();

    const pushVertex = (
      point: THREE.Vector3,
      textureU: number,
      textureV: number,
    ) => {
      bucket.positions.push(point.x, point.y, point.z);
      bucket.uvs.push(textureU, textureV);
      bucket.normals.push(shadeNormal.x, shadeNormal.y, shadeNormal.z);
    };

    pushVertex(cornerA, u0, v0);
    pushVertex(cornerB, u1, v0);
    pushVertex(cornerC, u1, v1);
    pushVertex(cornerA, u0, v0);
    pushVertex(cornerC, u1, v1);
    pushVertex(cornerD, u0, v1);
  };

  const buildCardFoliage = (
    buckets: CardBucket[],
    materials: THREE.Material[],
  ) => {
    const meshes: THREE.Mesh[] = [];
    buckets.forEach((bucket, index) => {
      if (bucket.positions.length === 0) return;
      const geometry = new THREE.BufferGeometry();
      geometry.setAttribute(
        "position",
        new THREE.Float32BufferAttribute(bucket.positions, 3),
      );
      geometry.setAttribute(
        "normal",
        new THREE.Float32BufferAttribute(bucket.normals, 3),
      );
      geometry.setAttribute(
        "uv",
        new THREE.Float32BufferAttribute(bucket.uvs, 2),
      );
      geometry.computeBoundingSphere();
      const mesh = new THREE.Mesh(geometry, materials[index]);
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      meshes.push(mesh);
    });
    return meshes;
  };

  const makeBush = (seed: number, size: number) => {
    const random = seededRandom(seed);
    const group = new THREE.Group();
    const buckets = makeCardBuckets();
    const cards = isCompact ? 48 : 62;

    for (let i = 0; i < cards; i += 1) {
      const dir = randomDirection(random);
      const fill = 0.58 + 0.42 * Math.pow(random(), 0.45);
      const x = dir.x * size * 0.9 * fill;
      const z = dir.z * size * 0.9 * fill;
      let y = size * 0.46 + dir.y * size * 0.43 * fill;
      if (y < size * 0.07) y = size * (0.07 + random() * 0.14);
      const outward = new THREE.Vector3(
        dir.x,
        dir.y * 0.7 + 0.4,
        dir.z,
      ).normalize();
      const width = size * (0.34 + random() * 0.14);
      const height = width * (0.88 + random() * 0.22);
      pushCard(
        buckets[i % 3],
        new THREE.Vector3(x, y, z),
        outward,
        width,
        height,
        Math.floor(random() * 4),
        random,
      );
    }

    buildCardFoliage(buckets, leafMats).forEach((mesh) => group.add(mesh));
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
      const twigAngle = angle + (random() - 0.5) * 1.1;
      const twigTip = new THREE.Vector3(
        mid.x + Math.cos(twigAngle) * spread * 0.45,
        mid.y + lift * 0.45,
        mid.z + Math.sin(twigAngle) * spread * 0.45,
      );
      limbPart(trunkParts, mid, twigTip, 0.05 * size, 0.022 * size, 5);
    }

    const trunk = new THREE.Mesh(mergeParts(trunkParts), trunkMat);
    trunk.castShadow = true;
    trunk.receiveShadow = true;
    group.add(trunk);

    const buckets = makeCardBuckets();
    const canopyCenter = new THREE.Vector3(
      0,
      trunkHeight + 0.62 * size,
      0,
    );
    const cards = isCompact ? 56 : 74;
    for (let i = 0; i < cards; i += 1) {
      const dir = randomDirection(random);
      const fill = 0.52 + 0.48 * Math.pow(random(), 0.45);
      const position = new THREE.Vector3(
        canopyCenter.x + dir.x * size * 0.9 * fill,
        canopyCenter.y + dir.y * size * 0.52 * fill,
        canopyCenter.z + dir.z * size * 0.86 * fill,
      );
      const outward = new THREE.Vector3(
        dir.x,
        dir.y * 0.8 + 0.35,
        dir.z,
      ).normalize();
      const width = size * (0.4 + random() * 0.16);
      const height = width * (0.85 + random() * 0.22);
      pushCard(
        buckets[i % 3],
        position,
        outward,
        width,
        height,
        Math.floor(random() * 4),
        random,
      );
    }
    buildCardFoliage(buckets, oliveMats).forEach((mesh) => group.add(mesh));
    return group;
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
      const radial = new THREE.Vector3(
        Math.cos(azimuth),
        0,
        Math.sin(azimuth),
      );
      const length = upper ? 1.9 + random() * 0.3 : 2.2 + random() * 0.35;
      const rise = upper ? 1.15 + random() * 0.3 : 0.38 + random() * 0.3;
      const droop = upper ? 1.3 + random() * 0.3 : 1.0 + random() * 0.4;
      const roll =
        (f % 2 === 0 ? 1 : -1) * (0.4 + random() * 0.2);
      const halfWidth = length * 0.25;

      const sample = (t: number) =>
        new THREE.Vector3()
          .addScaledVector(radial, 0.08 + length * t)
          .addScaledVector(up, rise * t - droop * t * t);

      const sampleTangent = (t: number) =>
        new THREE.Vector3()
          .addScaledVector(radial, length)
          .addScaledVector(up, rise - 2 * droop * t)
          .normalize();

      const widthAt = (t: number) => {
        const tangent = sampleTangent(t);
        const horizontalSide = new THREE.Vector3()
          .crossVectors(up, tangent)
          .normalize();
        const planeNormal = new THREE.Vector3()
          .crossVectors(tangent, horizontalSide)
          .normalize();
        return horizontalSide
          .multiplyScalar(Math.cos(roll))
          .addScaledVector(planeNormal, Math.sin(roll))
          .multiplyScalar(halfWidth);
      };

      const steps = 10;
      for (let i = 0; i < steps; i += 1) {
        const t0 = i / steps;
        const t1 = (i + 1) / steps;
        const p0 = sample(t0);
        const p1 = sample(t1);
        const w0 = widthAt(t0);
        const w1 = widthAt(t1);
        const a = p0.clone().sub(w0);
        const b = p0.clone().add(w0);
        const c = p1.clone().add(w1);
        const d = p1.clone().sub(w1);
        positions.push(
          a.x, a.y, a.z,
          b.x, b.y, b.z,
          c.x, c.y, c.z,
          a.x, a.y, a.z,
          c.x, c.y, c.z,
          d.x, d.y, d.z,
        );
        uvs.push(t0, 0, t0, 1, t1, 1, t0, 0, t1, 1, t1, 0);
      }
    }

    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute(
      "position",
      new THREE.Float32BufferAttribute(positions, 3),
    );
    geometry.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
    geometry.computeVertexNormals();
    geometry.computeBoundingSphere();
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
    const buckets = makeCardBuckets();
    const cards = isCompact ? 26 : 36;
    const foliageCenter = new THREE.Vector3(0, 0.78, 0);
    for (let i = 0; i < cards; i += 1) {
      const dir = randomDirection(random);
      const fill = 0.56 + 0.44 * Math.pow(random(), 0.4);
      const position = new THREE.Vector3(
        foliageCenter.x + dir.x * 0.26 * fill,
        foliageCenter.y + dir.y * 0.25 * fill,
        foliageCenter.z + dir.z * 0.26 * fill,
      );
      if (position.y < 0.52) position.y = 0.52 + random() * 0.08;
      const outward = new THREE.Vector3(
        dir.x,
        dir.y * 0.7 + 0.4,
        dir.z,
      ).normalize();
      const width = 0.23 + random() * 0.09;
      const height = width * (0.85 + random() * 0.22);
      pushCard(
        buckets[i % 3],
        position,
        outward,
        width,
        height,
        Math.floor(random() * 4),
        random,
      );
    }
    buildCardFoliage(buckets, leafMats).forEach((mesh) => group.add(mesh));
    return group;
  };

  const makeCypress = (seed: number, height: number) => {
    const random = seededRandom(seed);
    const buckets = makeCardBuckets(1);
    const cards = isCompact ? 84 : 124;
    for (let i = 0; i < cards; i += 1) {
      const t = Math.pow(random(), 0.78);
      const layerY = height * (0.09 + 0.88 * t);
      const maxRadius = 0.6 * Math.pow(1 - t, 0.68) + 0.07;
      const angle = random() * Math.PI * 2;
      const radial = maxRadius * (0.4 + 0.6 * Math.sqrt(random()));
      const position = new THREE.Vector3(
        Math.cos(angle) * radial * 0.82,
        layerY,
        Math.sin(angle) * radial * 0.82,
      );
      const outward = new THREE.Vector3(
        Math.cos(angle),
        0.45,
        Math.sin(angle),
      ).normalize();
      const width = height * (0.05 + random() * 0.026) + 0.07;
      const cardHeight = width * (1.3 + random() * 0.4);
      pushCard(
        buckets[0],
        position,
        outward,
        width,
        cardHeight,
        Math.floor(random() * 4),
        random,
      );
    }
    const group = new THREE.Group();
    buildCardFoliage(buckets, [cypressMat]).forEach((mesh) =>
      group.add(mesh),
    );
    return group;
  };

  const canopyLeafMats = [
    standard({
      map: leafAtlas,
      color: 0x4c6b43,
      roughness: 0.92,
      bumpMap: leafBump,
      bumpScale: 0.02,
      alphaTest: 0.32,
      side: THREE.DoubleSide,
    }),
    standard({
      map: leafAtlas,
      color: 0x678253,
      roughness: 0.92,
      bumpMap: leafBump,
      bumpScale: 0.02,
      alphaTest: 0.32,
      side: THREE.DoubleSide,
    }),
    standard({
      map: leafAtlas,
      color: 0x3d5939,
      roughness: 0.92,
      bumpMap: leafBump,
      bumpScale: 0.02,
      alphaTest: 0.32,
      side: THREE.DoubleSide,
    }),
  ];
  canopyLeafMats.forEach((material) => {
    material.alphaToCoverage = true;
  });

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

    const branchCount = 4;
    for (let i = 0; i < branchCount; i += 1) {
      const angle = (i / branchCount) * Math.PI * 2 + random() * 0.9;
      const reach = spread * (0.55 + random() * 0.25);
      const branchEnd = new THREE.Vector3(
        fork.x + Math.cos(angle) * reach * 0.8,
        fork.y + height * (0.16 + random() * 0.12),
        fork.z + Math.sin(angle) * reach * 0.8,
      );
      limbPart(
        trunkParts,
        fork.clone().add(new THREE.Vector3(0, -0.04, 0)),
        branchEnd,
        0.022 * height + 0.02,
        0.045,
        7,
      );
    }

    const trunk = new THREE.Mesh(mergeParts(trunkParts), trunkMat);
    trunk.castShadow = true;
    trunk.receiveShadow = true;
    group.add(trunk);

    const buckets = makeCardBuckets();
    const cards = isCompact ? 84 : 118;
    const crownCenter = new THREE.Vector3(
      fork.x,
      forkY + 0.29 * height,
      fork.z,
    );
    for (let i = 0; i < cards; i += 1) {
      const dir = randomDirection(random);
      const fill = 0.44 + 0.56 * Math.pow(random(), 0.36);
      const position = new THREE.Vector3(
        crownCenter.x + dir.x * spread * 1.02 * fill,
        crownCenter.y + dir.y * height * 0.31 * fill,
        crownCenter.z + dir.z * spread * 0.98 * fill,
      );
      const outward = new THREE.Vector3(
        dir.x,
        dir.y * 0.75 + 0.3,
        dir.z,
      ).normalize();
      const width = spread * (0.42 + random() * 0.18);
      const cardHeight = width * (0.84 + random() * 0.24);
      pushCard(
        buckets[i % 3],
        position,
        outward,
        width,
        cardHeight,
        Math.floor(random() * 4),
        random,
      );
    }
    buildCardFoliage(buckets, canopyLeafMats).forEach((mesh) =>
      group.add(mesh),
    );
    return group;
  };

  const makeFloweringBush = (seed: number, size: number, color: number) => {
    const group = makeBush(seed, size);
    const random = seededRandom(seed * 13 + 5);
    const petalsMat = standard({
      map: flowerAtlas,
      color,
      roughness: 0.82,
      alphaTest: 0.32,
      side: THREE.DoubleSide,
    });
    petalsMat.alphaToCoverage = true;
    const bucket = makeCardBuckets(1)[0];
    const flowers = isCompact ? 22 : 32;
    for (let i = 0; i < flowers; i += 1) {
      const dir = randomDirection(random);
      const fill = 0.78 + 0.2 * random();
      const x = dir.x * size * 0.9 * fill;
      const z = dir.z * size * 0.9 * fill;
      const y =
        size * (0.46 + 0.43 * fill * dir.y) +
        (random() - 0.5) * size * 0.08;
      const outward = new THREE.Vector3(
        dir.x,
        dir.y * 0.75 + 0.35,
        dir.z,
      ).normalize();
      const width = size * (0.3 + random() * 0.12);
      pushCard(
        bucket,
        new THREE.Vector3(x, Math.max(size * 0.2, y), z),
        outward,
        width,
        width * (0.9 + random() * 0.16),
        Math.floor(random() * 4),
        random,
      );
    }
    buildCardFoliage([bucket], [petalsMat]).forEach((mesh) => group.add(mesh));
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
      color: 0xdbeaec,
      roughness: 0.38,
      metalness: 0.12,
      emissive: new THREE.Color(0x1c6f88),
      emissiveIntensity: 0.16,
      fog: false,
    }),
  );
  sea.rotation.x = 0.11;
  sea.position.set(135, 7.4, -108);
  scene.add(sea);

  makeRidge(300, 34, 10.5, 7, 5.2, -46, mountainMat(0x7d9067), [
    { x: 68, width: 9, dip: 0.95 },
    { x: -38, width: 8, dip: 0.95 },
    { x: 21, width: 6.5, dip: 0.9 },
  ]);
  makeRidge(340, 44, 19, 19, 6.0, -76, mountainMat(0x6f846f), [
    { x: 106, width: 13.5, dip: 0.95 },
    { x: -52, width: 11, dip: 0.95 },
    { x: 34, width: 9, dip: 0.88 },
  ]);
  makeRidge(440, 64, 30, 33, 4.6, -128, mountainMat(0x8196a0), [
    { x: 171, width: 22, dip: 0.95 },
    { x: -77, width: 18, dip: 0.95 },
    { x: 61, width: 14, dip: 0.9 },
  ]);

  const cloudMaterials = [503, 521, 541, 557].map((seed) => {
    const material = new THREE.SpriteMaterial({
      map: makeCloudTexture(renderer, seed),
      transparent: true,
      opacity: 0.92,
      depthWrite: false,
      fog: false,
    });
    return material;
  });
  const cloudDefs = [
    [-58, 35, -142, 0.82, 0],
    [-14, 41, -155, 0.94, 1],
    [36, 37, -148, 0.82, 2],
    [82, 43, -164, 0.94, 3],
    [-98, 30, -154, 0.7, 0],
    [18, 29, -166, 0.64, 2],
    [62, 28, -158, 0.68, 1],
    [-36, 29, -168, 0.62, 3],
    [112, 30, -148, 0.7, 2],
    [-78, 26, -158, 0.58, 0],
  ] as const;
  for (const [cx, cy, cz, scale, materialIndex] of cloudDefs) {
    const cloud = new THREE.Sprite(cloudMaterials[materialIndex]);
    cloud.position.set(cx, cy, cz);
    cloud.scale.set(30 * scale, 15 * scale, 1);
    cloud.frustumCulled = false;
    scene.add(cloud);
  }

  /* ----------------------------- Luces ------------------------------- */

  const hemisphere = new THREE.HemisphereLight(0xeef3ea, 0x7c8a70, 1.06);
  scene.add(hemisphere);

  const sun = new THREE.DirectionalLight(0xfff0d8, 2.35);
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

  const fillLight = new THREE.DirectionalLight(0xc6dfea, 0.68);
  fillLight.position.set(-8, 6, 9);
  scene.add(fillLight);

  /* ---------------------------- Cámara ------------------------------- */

  const positionCurve = new THREE.CatmullRomCurve3(
    [
      new THREE.Vector3(0.15, 2.95, 7.4),
      new THREE.Vector3(0.05, 3.05, 9.4),
      new THREE.Vector3(-0.2, 3.3, 11.8),
      new THREE.Vector3(-0.5, 3.85, 14.6),
      new THREE.Vector3(-0.65, 4.25, 17.7),
    ],
    false,
    "centripetal",
  );
  const targetCurve = new THREE.CatmullRomCurve3(
    [
      new THREE.Vector3(0.0, 2.5, 2.2),
      new THREE.Vector3(0.0, 2.5, 2.1),
      new THREE.Vector3(-0.15, 2.52, 1.9),
      new THREE.Vector3(-0.45, 2.54, 1.4),
      new THREE.Vector3(0.0, 2.55, 0.9),
    ],
    false,
    "centripetal",
  );

  let currentProgress = 0;
  let targetProgress = 0;
  let elapsed = 0;

  const updateScene = (progress: number, time: number) => {
    const p = clamp01(progress);
    const travel = smoothRange(p, 0, 1);

    positionCurve.getPoint(travel, cameraPosition);
    targetCurve.getPoint(travel, cameraTarget);

    const aspect = camera.aspect;
    const portrait = aspect < 0.85;
    const medium = !portrait && aspect < 1.25;

    const baseFov = THREE.MathUtils.lerp(38, 35, travel);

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

    const paint = smoothRange(p, 0.3, 0.82);
    paintPlane.constant = 0.25 + paint * 6.05;

    rawWallMat.color.lerpColors(
      rawAgedColor,
      rawCleanColor,
      smoothRange(p, 0.14, 0.44),
    );

    const restore = smoothRange(p, 0.28, 0.88);
    frameMat.color.lerpColors(
      frameOldColor,
      frameNewColor,
      smoothRange(p, 0.26, 0.78),
    );
    const roofTone = smoothRange(p, 0.34, 0.9);
    terracottaMat.color.lerpColors(roofOldColor, roofNewColor, roofTone);
    roofMat.color.lerpColors(roofOldColor, roofNewColor, roofTone);

    stoneMat.color.lerpColors(stoneOldColor, stoneNewColor, restore);
    stepMat.color.lerpColors(stepOldColor, stepNewColor, restore);
    woodMat.color.lerpColors(woodOldColor, woodNewColor, restore);
    darkWoodMat.color.lerpColors(darkWoodOldColor, darkWoodNewColor, restore);
    tealMat.color.lerpColors(tealOldColor, tealNewColor, restore);
    tealPanelMat.color.lerpColors(
      tealPanelOldColor,
      tealPanelNewColor,
      restore,
    );
    pathMat.color.lerpColors(pathOldColor, pathNewColor, restore);
    porchTileMat.color.lerpColors(porchOldColor, porchNewColor, restore);
    lawnMat.color.lerpColors(lawnOldColor, lawnNewColor, restore);
    groundMat.color.lerpColors(groundOldColor, groundNewColor, restore);
    grassBladeMat.color.lerpColors(grassOldColor, grassNewColor, restore);
    potMat.color.lerpColors(potOldColor, potNewColor, restore);
    brassMat.color.lerpColors(brassOldColor, brassNewColor, restore);
    brassMat.roughness = THREE.MathUtils.lerp(0.58, 0.32, restore);
    ironMat.color.lerpColors(ironOldColor, ironNewColor, restore);

    const green = smoothRange(p, 0.42, 0.92);
    leafMats.forEach((material, index) => {
      material.color.lerpColors(
        dryLeafColors[index],
        freshLeafColors[index],
        green,
      );
    });
    palmLeafMat.color.lerpColors(dryPalmColor, freshPalmColor, green);

    glassMat.emissiveIntensity = 0.04 + smoothRange(p, 0.68, 0.98) * 0.57;
    lampMat.emissiveIntensity = 0.08 + smoothRange(p, 0.66, 0.98) * 2.25;

    plants.forEach((plant) => {
      plant.group.scale.setScalar(plant.scale);
    });
    potLeft.scale.setScalar(1);
    potRight.scale.setScalar(1);

    const ladderOpacity =
      smoothRange(p, 0.16, 0.28) * (1 - smoothRange(p, 0.84, 0.94));
    ladderMat.opacity = ladderOpacity;
    ladder.visible = ladderOpacity > 0.04;
    ladder.traverse((child) => {
      if ((child as THREE.Mesh).isMesh) {
        (child as THREE.Mesh).castShadow = ladderOpacity > 0.85;
      }
    });

    sun.color.lerpColors(sunOldColor, sunNewColor, restore);
    sun.intensity = 2.45 + 0.55 * restore;
    fillLight.intensity = 0.68 + 0.12 * restore;
    hemisphere.intensity = 1.1 + 0.18 * restore;
    renderer.toneMappingExposure = 1.0 + 0.08 * restore;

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
    const width = canvas.clientWidth || window.innerWidth || 1;
    const height = canvas.clientHeight || window.innerHeight || 1;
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

  const handleContextRestored = () => {
    render();
  };
  canvas.addEventListener("webglcontextrestored", handleContextRestored, false);

  const dispose = () => {
    canvas.removeEventListener("webglcontextlost", handleContextLost, false);
    canvas.removeEventListener(
      "webglcontextrestored",
      handleContextRestored,
      false,
    );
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
