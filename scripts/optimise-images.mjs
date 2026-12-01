// Shrinks the site's images in dist/ after the build, so a large photo
// uploaded through the editor (/admin/) still loads fast. Files keep their
// names and formats, so content paths don't change; the originals in
// public/images/ are untouched. A file is only replaced when the result is
// smaller, and images that are already small enough are left alone.
//
//   uploads/  photos and screenshots: at most 1600 px wide (tiles and
//             splits show them at up to ~800 CSS px, so this covers 2x screens)
//   people/   focal point photos: at most 320 px (shown at 72 px)
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const images = path.join(root, 'dist', 'images');
const MAX = { people: 320 };
const DEFAULT_MAX = 1600;

const encode = {
  '.jpg': (s) => s.jpeg({ quality: 78, mozjpeg: true }),
  '.jpeg': (s) => s.jpeg({ quality: 78, mozjpeg: true }),
  '.png': (s) => s.png({ compressionLevel: 9, palette: true, quality: 85 }),
  '.webp': (s) => s.webp({ quality: 78, effort: 6 }),
};

let before = 0;
let after = 0;
const files = fs.existsSync(images) ? fs.readdirSync(images, { recursive: true }).map(String) : [];
for (const rel of files) {
  const file = path.join(images, rel);
  const ext = path.extname(file).toLowerCase();
  if (!encode[ext] || !fs.statSync(file).isFile()) continue;
  const input = fs.readFileSync(file);
  const max = MAX[rel.split(path.sep)[0]] ?? DEFAULT_MAX;
  const { width = 0, height = 0 } = await sharp(input).metadata();
  // Already the right size and light: leave it, rather than re-encode it again.
  if (width <= max && height <= max && input.length < 200 * 1024) {
    before += input.length;
    after += input.length;
    continue;
  }
  const output = await encode[ext](
    sharp(input).rotate().resize({ width: max, height: max, fit: 'inside', withoutEnlargement: true }),
  ).toBuffer();
  before += input.length;
  if (output.length < input.length) fs.writeFileSync(file, output);
  after += Math.min(output.length, input.length);
}
const kb = (n) => `${Math.round(n / 1024)} KB`;
console.log(`Optimised images: ${kb(before)} -> ${kb(after)}.`);
