import sharp from "sharp";
import { writeFileSync } from "fs";
import { join } from "path";

const PUBLIC = join(import.meta.dir, "..", "public");
const APP = join(import.meta.dir, "..", "app");

// Brand palette
const BG = "#1a1a1e";
const CARD = "#222228";
const FG = "#f0f0f0";
const MUTED = "#666670";
const BLUE = "#2a3fff";
const RED = "#cc2233";
const GREEN = "#33cc66";
const VIOLET = "#7744aa";
const YELLOW = "#cccc44";

// --- Glitch blocks generator ---
function glitchBlocks(
  count: number,
  canvasW: number,
  canvasH: number,
  seed: number
): string {
  const colors = [BLUE, RED, GREEN, VIOLET, YELLOW, "#ffffff"];
  let svg = "";
  const rng = (i: number) => {
    const x = Math.sin(seed + i * 127.1) * 43758.5453;
    return x - Math.floor(x);
  };

  for (let i = 0; i < count; i++) {
    const x = Math.floor(rng(i * 3) * canvasW * 0.7 + canvasW * 0.25);
    const y = Math.floor(rng(i * 3 + 1) * canvasH * 0.6 + canvasH * 0.2);
    const w = Math.floor(rng(i * 3 + 2) * 120 + 20);
    const h = Math.floor(rng(i * 7) * 40 + 8);
    const color = colors[Math.floor(rng(i * 5) * colors.length)];
    const opacity = (rng(i * 11) * 0.5 + 0.1).toFixed(2);

    svg += `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${color}" opacity="${opacity}" />`;

    // Chromatic offset
    if (rng(i * 13) > 0.5) {
      svg += `<rect x="${x + 3}" y="${y + 1}" width="${w}" height="${h}" fill="${RED}" opacity="${(Number(opacity) * 0.4).toFixed(2)}" />`;
      svg += `<rect x="${x - 2}" y="${y - 1}" width="${w}" height="${h}" fill="${BLUE}" opacity="${(Number(opacity) * 0.3).toFixed(2)}" />`;
    }
  }
  return svg;
}

// --- Noise texture ---
function noiseFilter(): string {
  return `
    <filter id="noise">
      <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="4" stitchTiles="stitch" />
    </filter>
    <rect width="100%" height="100%" filter="url(#noise)" opacity="0.04" />
  `;
}

// --- Scanlines ---
function scanlines(h: number): string {
  let svg = "";
  for (let y = 0; y < h; y += 4) {
    svg += `<rect x="0" y="${y}" width="100%" height="1" fill="white" opacity="0.008" />`;
  }
  return svg;
}

// --- OG Image ---
async function generateOG(width: number, height: number, filename: string) {
  const svg = `
<svg width="${width}" height="${height}" xmlns="http://www.w3.org/2000/svg">
  <rect width="100%" height="100%" fill="${BG}" />

  <!-- Glitch blocks -->
  ${glitchBlocks(35, width, height, 42)}

  <!-- Noise overlay -->
  ${noiseFilter()}

  <!-- Scanlines -->
  ${scanlines(height)}

  <!-- Bottom dark gradient for text readability -->
  <defs>
    <linearGradient id="textBg" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="${BG}" stop-opacity="0" />
      <stop offset="0.5" stop-color="${BG}" stop-opacity="0.7" />
      <stop offset="1" stop-color="${BG}" stop-opacity="0.95" />
    </linearGradient>
  </defs>
  <rect x="0" y="${height * 0.35}" width="100%" height="${height * 0.65}" fill="url(#textBg)" />

  <!-- SJ mark -->
  <rect x="80" y="${height - 200}" width="48" height="48" fill="${BLUE}" />
  <text x="104" y="${height - 168}" text-anchor="middle" font-family="monospace" font-weight="bold" font-size="20" fill="${FG}">SJ</text>

  <!-- Title -->
  <text x="80" y="${height - 120}" font-family="system-ui, -apple-system, sans-serif" font-weight="700" font-size="52" fill="${FG}" letter-spacing="-1">Speech to Jira</text>

  <!-- Subtitle -->
  <text x="82" y="${height - 80}" font-family="monospace" font-size="16" fill="${MUTED}" letter-spacing="2">SPEAK YOUR TASKS. WATCH THE BOARD BUILD ITSELF.</text>

  <!-- Accent line -->
  <rect x="80" y="${height - 60}" width="200" height="2" fill="${BLUE}" />

  <!-- URL -->
  <text x="80" y="${height - 36}" font-family="monospace" font-size="13" fill="${MUTED}" opacity="0.5">speech-to-jira</text>
</svg>`;

  await sharp(Buffer.from(svg)).png({ quality: 95 }).toFile(join(PUBLIC, filename));
  console.log(`Generated ${filename} (${width}x${height})`);
}

// --- Favicon ---
async function generateFavicon() {
  const sizes = [48, 32, 16];
  const pngs: Buffer[] = [];

  for (const size of sizes) {
    const svg = `
<svg width="${size}" height="${size}" xmlns="http://www.w3.org/2000/svg">
  <rect width="100%" height="100%" fill="${BLUE}" />
  <text
    x="50%"
    y="54%"
    text-anchor="middle"
    dominant-baseline="middle"
    font-family="monospace"
    font-weight="bold"
    font-size="${size * 0.42}"
    fill="${FG}"
    letter-spacing="-0.5"
  >SJ</text>
  <!-- Corner glitch accent -->
  <rect x="0" y="0" width="${Math.max(2, size * 0.08)}" height="${size}" fill="${RED}" opacity="0.6" />
</svg>`;

    const png = await sharp(Buffer.from(svg)).png().toBuffer();
    pngs.push(png);
  }

  // Build ICO manually
  // ICO format: header (6 bytes) + entries (16 bytes each) + PNG data
  const header = Buffer.alloc(6);
  header.writeUInt16LE(0, 0); // reserved
  header.writeUInt16LE(1, 2); // type: icon
  header.writeUInt16LE(sizes.length, 4); // count

  const entries: Buffer[] = [];
  let dataOffset = 6 + sizes.length * 16;

  for (let i = 0; i < sizes.length; i++) {
    const entry = Buffer.alloc(16);
    entry.writeUInt8(sizes[i] === 256 ? 0 : sizes[i], 0); // width
    entry.writeUInt8(sizes[i] === 256 ? 0 : sizes[i], 1); // height
    entry.writeUInt8(0, 2); // color palette
    entry.writeUInt8(0, 3); // reserved
    entry.writeUInt16LE(1, 4); // color planes
    entry.writeUInt16LE(32, 6); // bits per pixel
    entry.writeUInt32LE(pngs[i].length, 8); // data size
    entry.writeUInt32LE(dataOffset, 12); // data offset
    entries.push(entry);
    dataOffset += pngs[i].length;
  }

  const ico = Buffer.concat([header, ...entries, ...pngs]);
  writeFileSync(join(APP, "favicon.ico"), ico);
  console.log(`Generated app/favicon.ico (${sizes.join(", ")}px)`);
}

// --- Apple touch icon ---
async function generateAppleTouchIcon() {
  const size = 180;
  const svg = `
<svg width="${size}" height="${size}" xmlns="http://www.w3.org/2000/svg">
  <rect width="100%" height="100%" fill="${BLUE}" />
  <text
    x="50%"
    y="52%"
    text-anchor="middle"
    dominant-baseline="middle"
    font-family="monospace"
    font-weight="bold"
    font-size="72"
    fill="${FG}"
    letter-spacing="-2"
  >SJ</text>
  <rect x="0" y="0" width="4" height="${size}" fill="${RED}" opacity="0.5" />
  <rect x="0" y="${size - 4}" width="${size}" height="4" fill="${GREEN}" opacity="0.3" />
</svg>`;

  await sharp(Buffer.from(svg)).png().toFile(join(PUBLIC, "apple-touch-icon.png"));
  console.log(`Generated apple-touch-icon.png (${size}x${size})`);
}

// --- Run ---
async function main() {
  console.log("Generating brand assets...\n");

  await generateOG(1200, 630, "og.png");
  await generateOG(1200, 600, "og-twitter.png");
  await generateFavicon();
  await generateAppleTouchIcon();

  console.log("\nDone.");
}

main().catch(console.error);
