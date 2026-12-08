/**
 * Genera las imágenes de muestra (placeholders) del sitio.
 * No son fotos: son maquetas gráficas marcadas como "imagen de muestra".
 *
 * Uso: node scripts/generate-placeholders.mjs
 * Requiere sharp (viene con Next.js) y las fuentes Liberation instaladas.
 */
import sharp from "sharp";
import { mkdir } from "node:fs/promises";
import { fileURLToPath } from "node:url";

const outDir = fileURLToPath(new URL("../public/images/", import.meta.url));
await mkdir(outDir, { recursive: true });

const AFTER = {
  bg1: "#f8efdf",
  bg2: "#e3cba8",
  wall1: "#f6ebd6",
  wall2: "#e6cea9",
  wall3: "#d8ba8f",
  floor: "#d9bd93",
  arch: "#7d4e2c",
  arch2: "#9a6438",
  glass: "#4c3721",
  glass2: "#7a5836",
  sun: "#e9c58a",
  ink: "#332a20",
  stain: "rgba(120,80,40,0.10)",
};


function archPath(x, width, top, bottom) {
  const r = width / 2;
  const centerY = top + r;
  return `M ${x} ${bottom} L ${x} ${centerY} A ${r} ${r} 0 0 1 ${x + width} ${centerY} L ${x + width} ${bottom} Z`;
}

function defs(palette) {
  return `
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="${palette.bg1}"/>
      <stop offset="1" stop-color="${palette.bg2}"/>
    </linearGradient>
    <linearGradient id="wall" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="${palette.wall1}"/>
      <stop offset="0.6" stop-color="${palette.wall2}"/>
      <stop offset="1" stop-color="${palette.wall3}"/>
    </linearGradient>
    <linearGradient id="arch" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="${palette.arch}"/>
      <stop offset="1" stop-color="${palette.arch2}"/>
    </linearGradient>
    <linearGradient id="glass" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="${palette.glass}"/>
      <stop offset="1" stop-color="${palette.glass2}"/>
    </linearGradient>
    <radialGradient id="sun" cx="0.5" cy="0.5" r="0.5">
      <stop offset="0" stop-color="#f4d9a6" stop-opacity="0.85"/>
      <stop offset="1" stop-color="#f4d9a6" stop-opacity="0"/>
    </radialGradient>
    <filter id="soft" x="-40%" y="-40%" width="180%" height="180%">
      <feGaussianBlur stdDeviation="22"/>
    </filter>
    <filter id="blur6" x="-20%" y="-20%" width="140%" height="140%">
      <feGaussianBlur stdDeviation="6"/>
    </filter>
    <filter id="grain">
      <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="3" stitchTiles="stitch"/>
      <feColorMatrix type="saturate" values="0"/>
    </filter>
    <linearGradient id="shade" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#000" stop-opacity="0"/>
      <stop offset="1" stop-color="#4a3320" stop-opacity="0.18"/>
    </linearGradient>
  </defs>`;
}

function palmShadows(palette, width, height) {
  const fronds = [
    "M 1220 -40 C 1010 70 930 250 980 450",
    "M 1240 20 C 1060 120 1010 300 1060 520",
    "M 1210 100 C 1120 190 1120 330 1170 470",
    "M 900 -20 C 890 140 840 260 760 360",
    "M 1240 200 C 1160 260 1130 360 1150 470",
  ];
  return `
  <g filter="url(#blur6)" fill="none" stroke="${palette.stain}" stroke-width="14" stroke-linecap="round">
    ${fronds.map((d) => `<path d="${d}"/>`).join("")}
  </g>
  <g filter="url(#blur6)" fill="${palette.stain}">
    <ellipse cx="${width * 0.82}" cy="${height * 0.1}" rx="130" ry="34" transform="rotate(28 ${width * 0.82} ${height * 0.1})"/>
    <ellipse cx="${width * 0.9}" cy="${height * 0.17}" rx="110" ry="26" transform="rotate(-12 ${width * 0.9} ${height * 0.17})"/>
  </g>`;
}

function textureNoise(width, height) {
  return `<rect width="${width}" height="${height}" filter="url(#grain)" opacity="0.075"/>`;
}

async function render(svg, name, width, height) {
  const file = `${outDir}${name}`;
  await sharp(Buffer.from(svg))
    .resize(width, height)
    .jpeg({ quality: 84, mozjpeg: true })
    .toFile(file);
  console.log("✓", name);
}

/* ---------------- Hero ---------------- */
const hero = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="1500" viewBox="0 0 1200 1500">
  ${defs(AFTER)}
  <rect width="1200" height="1500" fill="url(#bg)"/>
  <circle cx="930" cy="240" r="300" fill="url(#sun)"/>
  <rect x="0" y="170" width="1200" height="1180" fill="url(#wall)"/>
  <rect x="0" y="1250" width="1200" height="250" fill="${AFTER.floor}"/>
  <rect x="0" y="1250" width="1200" height="12" fill="rgba(90,60,30,0.14)" filter="url(#blur6)"/>
  ${palmShadows(AFTER, 1200, 1500)}
  <path d="${archPath(430, 340, 420, 1250)}" fill="url(#arch)"/>
  <path d="${archPath(462, 276, 452, 1250)}" fill="url(#glass)"/>
  <path d="M 600 595 L 600 1250" stroke="rgba(245,235,215,0.22)" stroke-width="6"/>
  <path d="M 462 900 H 738" stroke="rgba(245,235,215,0.14)" stroke-width="6"/>
  <path d="M 190 620 h 130 v 250 h -130 z" fill="rgba(125,78,44,0.28)"/>
  <path d="M 880 620 h 130 v 250 h -130 z" fill="rgba(125,78,44,0.28)"/>
  <rect x="150" y="870" width="210" height="14" rx="7" fill="rgba(105,70,40,0.22)" filter="url(#blur6)"/>
  <rect x="840" y="870" width="210" height="14" rx="7" fill="rgba(105,70,40,0.22)" filter="url(#blur6)"/>
  <rect width="1200" height="1500" fill="url(#shade)"/>
  ${textureNoise(1200, 1500)}
</svg>`;
await render(hero, "hero-villa.jpg", 1200, 1500);

/* ---------------- Textura / qué es ---------------- */
const blobs = [
  [180, 240, 260, 200, "#fbf3e3", 0.9],
  [820, 330, 320, 230, "#f1dfc2", 0.85],
  [420, 760, 360, 260, "#e7c795", 0.55],
  [940, 980, 300, 240, "#d8b183", 0.5],
  [250, 1120, 280, 200, "#f7ecd8", 0.65],
  [620, 520, 220, 180, "#efd9b6", 0.7],
]
  .map(
    ([cx, cy, rx, ry, fill, op]) =>
      `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${fill}" opacity="${op}" filter="url(#soft)"/>`,
  )
  .join("");

const texture = `<svg xmlns="http://www.w3.org/2000/svg" width="1000" height="1250" viewBox="0 0 1000 1250">
  ${defs(AFTER)}
  <rect width="1000" height="1250" fill="url(#bg)"/>
  ${blobs}
  <g fill="none" stroke="rgba(255,250,240,0.35)" stroke-width="26" stroke-linecap="round" filter="url(#blur6)">
    <path d="M -40 880 C 260 760 430 980 720 840 S 1040 900 1070 980"/>
    <path d="M -60 1040 C 220 930 500 1110 760 980"/>
    <path d="M 120 300 C 320 230 520 360 760 280"/>
    <path d="M 80 560 C 340 470 520 620 820 500"/>
  </g>
  <g fill="none" stroke="rgba(140,90,50,0.12)" stroke-width="10" filter="url(#blur6)">
    <path d="M 30 700 C 300 620 560 760 980 650"/>
    <path d="M -20 1160 C 280 1080 620 1180 1020 1080"/>
  </g>
  <rect width="1000" height="1250" fill="url(#shade)"/>
  ${textureNoise(1000, 1250)}
  <g>
    <rect x="728" y="1198" width="252" height="32" rx="16" fill="rgba(40,32,24,0.5)"/>
    <text x="854" y="1219" text-anchor="middle" font-family="Liberation Sans, sans-serif" font-size="12" letter-spacing="2.2" fill="rgba(250,246,238,0.9)">IMAGEN DE MUESTRA</text>
  </g>
</svg>`;
await render(texture, "about-texture.jpg", 1000, 1250);

/* ---------------- Galería ---------------- */
// Las imágenes `simulacion-antes-*.jpg` y `simulacion-despues-*.jpg` ya no son
// placeholders: son simulaciones de color sobre fotos de referencia (ver
// docs/CREDITOS-IMAGENES.md). Este script no las genera para no sobrescribirlas.

/* ---------------- Open Graph ---------------- */
const og = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
  ${defs(AFTER)}
  <rect width="1200" height="630" fill="url(#bg)"/>
  <circle cx="1010" cy="180" r="280" fill="url(#sun)"/>
  <rect x="0" y="80" width="1200" height="550" fill="url(#wall)" opacity="0.55"/>
  ${palmShadows(AFTER, 1200, 630)}
  <path d="${archPath(880, 250, 150, 630)}" fill="url(#arch)" opacity="0.9"/>
  <path d="${archPath(904, 202, 176, 630)}" fill="url(#glass)"/>
  <path d="M 1005 276 L 1005 630" stroke="rgba(245,235,215,0.22)" stroke-width="5"/>
  <rect width="1200" height="630" fill="url(#shade)" opacity="0.55"/>
  ${textureNoise(1200, 630)}
  <g>
    <rect x="72" y="70" width="292" height="40" rx="20" fill="rgba(250,246,238,0.75)"/>
    <text x="218" y="96" text-anchor="middle" font-family="Liberation Sans, sans-serif" font-size="14" letter-spacing="3.4" fill="#8c552c">PINTURA A LA CAL · VALENCIA</text>
    <text x="70" y="270" font-family="Liberation Serif, serif" font-size="104" fill="#332a20">Pinturas Bar</text>
    <text x="74" y="344" font-family="Liberation Serif, serif" font-size="42" font-style="italic" fill="#b6753f">Pintura de fachadas con alma de villa.</text>
    <text x="74" y="410" font-family="Liberation Sans, sans-serif" font-size="24" fill="rgba(51,42,32,0.78)">Acabado artesanal, transpirable y resistente a la intemperie.</text>
    <text x="74" y="446" font-family="Liberation Sans, sans-serif" font-size="24" fill="rgba(51,42,32,0.78)">Cotización por m² · Valencia, Venezuela</text>
    <rect x="74" y="500" width="206" height="44" rx="22" fill="#b6753f"/>
    <text x="177" y="528" text-anchor="middle" font-family="Liberation Sans, sans-serif" font-size="17" font-weight="bold" fill="#faf6ee">Cotiza tu fachada</text>
  </g>
  <g>
    <rect x="928" y="566" width="252" height="32" rx="16" fill="rgba(40,32,24,0.55)"/>
    <text x="1054" y="587" text-anchor="middle" font-family="Liberation Sans, sans-serif" font-size="12" letter-spacing="2.2" fill="rgba(250,246,238,0.9)">IMAGEN DE MUESTRA</text>
  </g>
</svg>`;
await render(og, "og-image.jpg", 1200, 630);

console.log("Listo: imágenes de muestra generadas en public/images/");
