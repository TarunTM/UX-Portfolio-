#!/usr/bin/env node
// Removes a green-screen background from a video and writes a ProRes 4444 .mov
// with real transparency, ready for scripts/encode-agent-video.sh.
//
// Usage: node scripts/key-green-screen.mjs <input> <output.mov> [--key=RRGGBB]
//
// Why not ffmpeg's chromakey: it can only cut green out. Half-transparent things
// over the green (wind wisps, glows, motion blur) keep the green that showed
// through them, and despill then turns them grey. This keyer estimates each
// pixel's opacity from how much greener it is than its red/blue, then subtracts
// the background's contribution ("unmixing"), so a white wisp over green comes
// out as a white wisp at partial opacity.
import { spawn, spawnSync } from 'node:child_process';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const FFMPEG = process.env.FFMPEG || require('ffmpeg-static');

const args = process.argv.slice(2);
const [input, output] = args.filter((a) => !a.startsWith('--'));
if (!input || !output) {
  console.error('usage: node scripts/key-green-screen.mjs <input> <output.mov> [--key=RRGGBB]');
  process.exit(1);
}

// Probe size and frame rate.
const probe = spawnSync(FFMPEG, ['-hide_banner', '-i', input], { encoding: 'utf8' }).stderr;
const video = probe.match(/Video:.*?(\d{2,5})x(\d{2,5})/);
if (!video) throw new Error(`could not read video size from ${input}`);
const W = +video[1];
const H = +video[2];
const fps = Math.round(+(probe.match(/(\d+(?:\.\d+)?) tbr/)?.[1] ?? 24)) || 24;
const hasAudio = /Audio:/.test(probe);

const FRAME = W * H * 3;

// Background color: sampled from the first frame's corners unless given.
const keyArg = args.find((a) => a.startsWith('--key='));
let key;
if (keyArg) {
  const hex = keyArg.slice(6);
  key = [0, 2, 4].map((i) => parseInt(hex.slice(i, i + 2), 16));
} else {
  const first = spawnSync(
    FFMPEG,
    ['-v', 'error', '-i', input, '-frames:v', '1', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'],
    { maxBuffer: FRAME * 2 }
  ).stdout;
  const samples = [];
  for (const [x, y] of [[4, 4], [W - 5, 4], [4, H - 5], [W - 5, H - 5], [4, H >> 1], [W - 5, H >> 1]]) {
    const i = (y * W + x) * 3;
    samples.push([first[i], first[i + 1], first[i + 2]]);
  }
  key = [0, 1, 2].map((c) => {
    const v = samples.map((s) => s[c]).sort((a, b) => a - b);
    return v[v.length >> 1];
  });
}
const keyExcess = key[1] - Math.max(key[0], key[2]);
if (keyExcess < 60) throw new Error(`background ${key} doesn't look like a green screen`);

// Opacity ramp on "green excess" (g - max(r, b)): at or below LO the pixel is
// fully the subject, at or above HI it is fully background.
const LO = 18;
const HI = keyExcess * 0.78;

console.log(`keying ${W}x${H} @ ${fps}fps, background rgb(${key.join(', ')})`);

const dec = spawn(FFMPEG, [
  '-v', 'error', '-i', input, '-fps_mode', 'cfr', '-r', String(fps),
  '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-',
]);
const enc = spawn(
  FFMPEG,
  [
    '-v', 'error', '-y',
    '-f', 'rawvideo', '-pix_fmt', 'rgba', '-s', `${W}x${H}`, '-framerate', String(fps), '-i', '-',
    ...(hasAudio ? ['-i', input, '-map', '0:v', '-map', '1:a', '-c:a', 'pcm_s16le'] : []),
    '-c:v', 'prores_ks', '-profile:v', '4444', '-pix_fmt', 'yuva444p10le', '-alpha_bits', '16',
    output,
  ],
  { stdio: ['pipe', 'inherit', 'inherit'] }
);

let pending = Buffer.alloc(0);
let frames = 0;
const [kr, kg, kb] = key;

dec.stdout.on('data', (chunk) => {
  pending = pending.length ? Buffer.concat([pending, chunk]) : chunk;
  while (pending.length >= FRAME) {
    const src = pending.subarray(0, FRAME);
    pending = pending.subarray(FRAME);
    const out = Buffer.alloc(W * H * 4);
    for (let p = 0, q = 0; p < FRAME; p += 3, q += 4) {
      const r = src[p];
      const g = src[p + 1];
      const b = src[p + 2];
      const excess = g - (r > b ? r : b);
      let a = 1 - (excess - LO) / (HI - LO);
      if (a >= 1) {
        // Opaque: only limit green spill (green may not exceed both red and blue).
        const cap = r > b ? r : b;
        out[q] = r;
        out[q + 1] = g > cap ? cap : g;
        out[q + 2] = b;
        out[q + 3] = 255;
        continue;
      }
      if (a <= 0.02) continue; // background: leave fully transparent
      // Unmix: remove the background's share, then despill what's left.
      const k = 1 - a;
      let fr = (r - k * kr) / a;
      let fg = (g - k * kg) / a;
      let fb = (b - k * kb) / a;
      fr = fr < 0 ? 0 : fr > 255 ? 255 : fr;
      fb = fb < 0 ? 0 : fb > 255 ? 255 : fb;
      const cap = fr > fb ? fr : fb;
      fg = fg < 0 ? 0 : fg > cap ? cap : fg;
      out[q] = fr;
      out[q + 1] = fg;
      out[q + 2] = fb;
      out[q + 3] = Math.round(a * 255);
    }
    if (!enc.stdin.write(out)) {
      dec.stdout.pause();
      enc.stdin.once('drain', () => dec.stdout.resume());
    }
    frames++;
  }
});
dec.stdout.on('end', () => enc.stdin.end());
dec.stderr.on('data', (d) => process.stderr.write(d));
enc.on('close', (code) => {
  if (code !== 0) process.exit(code ?? 1);
  console.log(`wrote ${frames} frames to ${output}`);
});
