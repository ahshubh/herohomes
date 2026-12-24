// Turns the supplied logo (flat white ground) into two transparent WebPs. Needs ffmpeg.
// The second, for dark scenes, is identical except that the black ink is white.
// Solid pixels keep the exact values of the original; only edge pixels are separated
// from the white they were blended with, which is what prevents a pale halo.
import {execFileSync} from 'node:child_process';
const SRC = 'Hero Homes Logo/hero-homes-logo-original.webp';
const [W, H, WHITE] = [1280, 704, 253];
const src = execFileSync('ffmpeg', ['-v', 'error', '-i', SRC, '-vf', `crop=${W}:${H}:132:126`, '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], {maxBuffer: 1e8});

// Average the solid pixels of each ink.
const sum = {red: [0, 0, 0, 0], black: [0, 0, 0, 0]};
for (let i = 0; i < src.length; i += 3) {
  const [r, g, b] = [src[i], src[i + 1], src[i + 2]];
  const s = r > 215 && g < 30 && b < 40 ? sum.red : r < 12 && g < 12 && b < 12 ? sum.black : null;
  if (s) [r, g, b, 1].forEach((v, k) => (s[k] += v));
}
const ink = Object.fromEntries(Object.entries(sum).map(([k, s]) => [k, s.slice(0, 3).map((v) => v / s[3])]));

for (const [file, onDark] of [['hero-homes-logo', false], ['hero-homes-logo-on-dark', true]]) {
const px = new Float64Array(W * H * 4); // premultiplied
for (let n = 0; n < W * H; n++) {
  const c = [src[n * 3], src[n * 3 + 1], src[n * 3 + 2]];
  const isBlack = (WHITE - c[0]) / Math.max(1, WHITE - c[1]) > 0.5;
  const k = isBlack ? ink.black : ink.red;
  let a = (WHITE - c[1]) / (WHITE - k[1]);
  a = a < 0.05 ? 0 : a > 0.97 ? 1 : a;
  const colour = isBlack && onDark ? [255, 255, 255] : a === 1 ? c : k;
  for (let j = 0; j < 3; j++) px[n * 4 + j] = colour[j] * a;
  px[n * 4 + 3] = a;
}
// Exact half size, averaged in premultiplied space so edges stay clean.
const out = Buffer.alloc((W / 2) * (H / 2) * 4);
for (let y = 0; y < H / 2; y++)
  for (let x = 0; x < W / 2; x++) {
    const p = [0, 0, 0, 0];
    for (const [dx, dy] of [[0, 0], [1, 0], [0, 1], [1, 1]]) for (let j = 0; j < 4; j++) p[j] += px[((y * 2 + dy) * W + x * 2 + dx) * 4 + j] / 4;
    const o = (y * (W / 2) + x) * 4;
    for (let j = 0; j < 3; j++) out[o + j] = p[3] ? Math.round(p[j] / p[3]) : 0;
    out[o + 3] = Math.round(p[3] * 255);
  }
execFileSync('ffmpeg', ['-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgba', '-s', `${W / 2}x${H / 2}`, '-i', '-', '-c:v', 'libwebp', '-lossless', '1', '-compression_level', '6', `public/images/${file}.webp`], {input: out});
}
console.log('inks', ink);
