/**
 * Generates PWA / favicon PNGs from the LittleTalk logo mark.
 * Run with: npm run icons
 */
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

const outDir = path.join(process.cwd(), "public", "icons");

/** The logo mark on an ivory tile. `scale` controls padding (maskable icons need a safe zone). */
function iconSvg({ size, scale, rounded }) {
  const mark = size * scale;
  const offset = (size - mark) / 2;
  const radius = rounded ? size * 0.22 : 0;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">
  <rect width="${size}" height="${size}" rx="${radius}" fill="#FAF8F4"/>
  <g transform="translate(${offset} ${offset}) scale(${mark / 40})">
    <rect x="2" y="4" width="27" height="21" rx="9" fill="#A58BC7"/>
    <path d="M8.5 21.5 7 31.5l9.5-8z" fill="#A58BC7"/>
    <rect x="19" y="16.5" width="19" height="15" rx="7.5" fill="#F2C9B5" stroke="#FAF8F4" stroke-width="2.5" paint-order="stroke"/>
    <path d="M30.5 29 35 36.5 26 30z" fill="#F2C9B5"/>
    <circle cx="10.5" cy="14.5" r="1.9" fill="#fff"/>
    <circle cx="16.5" cy="14.5" r="1.9" fill="#fff"/>
  </g>
</svg>`;
}

const targets = [
  { file: "icon-192.png", size: 192, scale: 0.72, rounded: false },
  { file: "icon-512.png", size: 512, scale: 0.72, rounded: false },
  { file: "maskable-512.png", size: 512, scale: 0.56, rounded: false },
  { file: "apple-touch-icon.png", size: 180, scale: 0.68, rounded: false },
  { file: "favicon-32.png", size: 32, scale: 0.94, rounded: true },
];

await mkdir(outDir, { recursive: true });
for (const target of targets) {
  const svg = Buffer.from(iconSvg(target));
  await sharp(svg).png({ compressionLevel: 9 }).toFile(path.join(outDir, target.file));
  console.log("✓", target.file);
}
await writeFile(path.join(outDir, "icon.svg"), iconSvg({ size: 512, scale: 0.72, rounded: true }));
console.log("✓ icon.svg");
