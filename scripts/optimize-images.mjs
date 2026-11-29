// Author-time image pipeline: grades each source photograph toward the FOREST
// palette and writes AVIF / WebP / JPEG at several widths into public/images.
// Run with `npm run images`. Sources live in assets-src/ (see CREDITS.md).
import sharp from 'sharp';
import { mkdir, stat } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const srcDir = path.join(root, 'assets-src');
const outDir = path.join(root, 'public', 'images');

const WIDTHS = [640, 1024, 1600, 2400];
// Portrait crops for phones: a landscape frame covering a tall screen would
// otherwise be upscaled. Their crop is narrower, so they ship two widths.
const TALL_WIDTHS = [720, 1100];
const TALL = 0.6; // width / height

// Each grade is a gentle colour correction toward deep greens and blacks.
// `recomb` is a 3x3 channel mix (rows = output R,G,B), `modulate` trims
// brightness/saturation, `linear` lifts or crushes contrast (a*x + b).
const images = {
  edge: {
    unsplash: 'photo-1440581572325-0bea30075d9d',
    recomb: [
      [0.94, 0.04, 0.0],
      [0.0, 1.0, 0.02],
      [0.0, 0.06, 0.92],
    ],
    modulate: { brightness: 0.86, saturation: 0.9 },
    linear: [1.06, -8],
  },
  'threshold-path': {
    unsplash: 'photo-1507041957456-9c397ce39c97',
    modulate: { brightness: 0.9, saturation: 0.86 },
    linear: [1.05, -6],
  },
  'threshold-mist': {
    unsplash: 'photo-1448375240586-882707db888b',
    // The original carries a magenta cast in its shadows; pull it to green-grey.
    recomb: [
      [0.8, 0.16, 0.0],
      [0.0, 1.0, 0.0],
      [0.0, 0.16, 0.74],
    ],
    modulate: { brightness: 0.96, saturation: 0.72 },
    // Per-channel offsets crush the red/blue lift that makes the blacks plum.
    linear: [[1.14, 1.08, 1.12], [-28, -10, -24]],
  },
  light: {
    unsplash: 'photo-1425913397330-cf8af2ff40a1',
    modulate: { brightness: 0.9, saturation: 0.88 },
    linear: [1.06, -8],
  },
  // Red borrows a little from green and blue is trimmed, so the sky seams
  // read pale rather than teal; extra contrast keeps them bright.
  canopy: {
    unsplash: 'photo-1513836279014-a89f7a76ae86',
    recomb: [
      [0.84, 0.18, 0.0],
      [0.02, 0.96, 0.01],
      [0.01, 0.24, 0.56],
    ],
    modulate: { brightness: 0.86, saturation: 0.64 },
    linear: [1.14, -14],
    quality: 44,
  },
  // Landscape crop of the same frame for landscape screens: the portrait
  // original wastes most of its decoded pixels when cropped to 16:9.
  'canopy-wide': {
    source: 'canopy',
    crop: 1.6,
    unsplash: 'photo-1513836279014-a89f7a76ae86',
    recomb: [
      [0.84, 0.18, 0.0],
      [0.02, 0.96, 0.01],
      [0.01, 0.24, 0.56],
    ],
    modulate: { brightness: 0.86, saturation: 0.64 },
    linear: [1.14, -14],
    quality: 46,
  },
  understory: {
    unsplash: 'photo-1453791052107-5c843da62d97',
    modulate: { brightness: 0.88, saturation: 0.92 },
    linear: [1.06, -8],
  },
  // The raw ferns are emerald; pull them toward moss so they sit with the
  // spruce and the canopy.
  floor: {
    unsplash: 'photo-1500829243541-74b677fecc30',
    recomb: [
      [0.86, 0.2, 0.0],
      [0.04, 0.86, 0.02],
      [0.0, 0.16, 0.56],
    ],
    modulate: { brightness: 0.92, saturation: 0.55, hue: -8 },
    linear: [1.04, -4],
  },
  'mist-wide': {
    unsplash: 'photo-1542273917363-3b1817f69a2d',
    modulate: { brightness: 0.98, saturation: 0.86 },
  },
  'mist-tall': {
    unsplash: 'photo-1509316975850-ff9c5deb0cd9',
    modulate: { brightness: 0.98, saturation: 0.86 },
  },
};

// Portrait crops share their landscape frame's grade, cropped to TALL around a
// horizontal focus (0 = flush with the frame's left edge, 1 = its right edge).
// A crop can override the grade where it keeps a brighter part of the frame.
const tall = {
  edge: { focus: 0.727 }, // keeps the sun glow on the right of the frame
  light: { focus: 0.945 }, // holds the sunlit gap between two dark trunks (frame x ~0.80)
  // The old tree's trunk. The crop is mostly sunlit limbs, so it is graded
  // darker to match the landscape frame and carry text mid-frame.
  understory: { focus: 0.5, modulate: { brightness: 0.78, saturation: 0.86 }, linear: [1.06, -10] },
  floor: { focus: 0.58 }, // the centre of the fern spiral
};
for (const [name, crop] of Object.entries(tall)) {
  images[`${name}-tall`] = { ...images[name], ...crop, source: name, crop: TALL, widths: TALL_WIDTHS };
}

// The region a grade keeps: the whole frame, or a crop to `crop` (width/height)
// placed by `focus` along the axis that gets trimmed (0.5 = centred).
function region(grade, meta) {
  const ratio = meta.width / meta.height;
  if (!grade.crop) return { left: 0, top: 0, width: meta.width, height: meta.height };
  const focus = grade.focus ?? 0.5;
  if (grade.crop < ratio) {
    const width = Math.round(meta.height * grade.crop);
    return { left: Math.round((meta.width - width) * focus), top: 0, width, height: meta.height };
  }
  const height = Math.round(meta.width / grade.crop);
  return { left: 0, top: Math.round((meta.height - height) * focus), width: meta.width, height };
}

function graded(file, grade, meta) {
  let img = sharp(file).rotate();
  if (grade.crop) img = img.extract(region(grade, meta));
  if (grade.recomb) img = img.recomb(grade.recomb);
  if (grade.modulate) img = img.modulate(grade.modulate);
  if (grade.linear) img = img.linear(grade.linear[0], grade.linear[1]);
  return img;
}

await mkdir(outDir, { recursive: true });

const only = process.argv.slice(2);
for (const [name, grade] of Object.entries(images)) {
  if (only.length && !only.includes(name)) continue;
  const file = path.join(srcDir, `${grade.source ?? name}.jpg`);
  const meta = await sharp(file).metadata();
  const origin = `Origin: https://images.unsplash.com/${grade.unsplash} (Unsplash License). Colour-graded for FOREST.`;
  const exif = { IFD0: { ImageDescription: origin, Copyright: 'Unsplash License' } };

  const box = region(grade, meta);
  const widths = grade.widths ?? WIDTHS;
  for (const w of widths) {
    if (w > box.width) continue;
    const base = graded(file, grade, meta).resize({ width: w, withoutEnlargement: true });
    await base.clone().withExif(exif).avif({ quality: grade.quality ?? 52, effort: 5 }).toFile(path.join(outDir, `${name}-${w}.avif`));
    await base.clone().withExif(exif).webp({ quality: 74, effort: 5 }).toFile(path.join(outDir, `${name}-${w}.webp`));
    if (w === 1600) {
      await base.clone().withExif(exif).jpeg({ quality: 76, mozjpeg: true }).toFile(path.join(outDir, `${name}-${w}.jpg`));
    }
  }
  const largest = widths.filter((w) => w <= box.width).at(-1);
  const { size } = await stat(path.join(outDir, `${name}-${largest}.avif`));
  console.log(`${name.padEnd(16)} ${box.width}x${box.height}  ${largest}.avif ${(size / 1024).toFixed(0)} KB`);
}
