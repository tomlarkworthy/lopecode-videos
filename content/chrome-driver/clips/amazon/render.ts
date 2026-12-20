// bun render.ts            writes amazon.mp4
// bun render.ts --stills   writes one picture near the end of each segment to build/stills
import { chromium } from 'playwright';
import { $, Glob } from 'bun';
import { mkdirSync, rmSync, existsSync } from 'node:fs';
import { homedir } from 'node:os';
import { cut, blur, FULL } from './edit.ts';
import { music } from './music.ts';
const D = import.meta.dir, B = `${D}/build`, FPS = 30, stills = process.argv.includes('--stills');
rmSync(`${B}/f`, { recursive: true, force: true }); mkdirSync(`${B}/f`, { recursive: true }); mkdirSync(`${B}/stills`, { recursive: true });
// Constant rate first: the screen recording's is variable, and a seek then lands on the next change.
if (!existsSync(`${B}/cfr.mp4`)) await $`ffmpeg -v error -y -i ${D}/../chromedriveramazon.mov -an -vf fps=60 -c:v libx264 -preset veryfast -crf 12 -g 30 -pix_fmt yuv420p ${B}/cfr.mp4`;
const len = cut.map(s => Math.round(FPS * (s.dur ?? (s.b! - s.a!) / s.speed!)));
const total = len.reduce((a, b) => a + b, 0);
await Promise.all(cut.map(async (s, i) => {
  if (s.card) return;
  const n = s.hold != null ? 1 : len[i], step = (s.speed ?? 1) / FPS;
  await $`ffmpeg -v error -y -ss ${s.hold ?? s.a!} -i ${B}/cfr.mp4 -vf ${`crop=3456:2168:0:66,setpts=PTS/${s.speed ?? 1},fps=${FPS}`} -frames:v ${n} -q:v 2 -start_number 0 ${B}/f/${i}_%04d.jpg`;
}));
const server = Bun.serve({ port: 0, hostname: '127.0.0.1', fetch: r => { const p = new URL(r.url).pathname; if (p === "/favicon.ico") return new Response(null, { status: 404 }); return new Response(Bun.file(p === '/' ? `${D}/page.html` : `${B}/f${p}`)); } });
const exe = [...new Glob('chromium-*/chrome-mac*/*.app/Contents/MacOS/*').scanSync({ cwd: `${homedir()}/Library/Caches/ms-playwright`, absolute: true })].sort().at(-1);
const browser = await chromium.launch({ executablePath: exe });
const page = await browser.newPage(); await page.goto(server.url.href);
const out = `${D}/amazon.mp4`;
const enc = stills ? null : Bun.spawn(['ffmpeg', '-v', 'error', '-y', '-f', 'image2pipe', '-framerate', `${FPS}`, '-c:v', 'mjpeg', '-i', '-', '-c:v', 'libx264', '-preset', 'slow', '-crf', '19', '-vf', 'scale=out_color_matrix=bt709:out_range=tv,format=yuv420p', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', `${B}/silent.mp4`], { stdin: 'pipe', stdout: 'inherit', stderr: 'inherit' });
let from = FULL, t0 = 0, textStart = 0, lastText = '';
for (let i = 0; i < cut.length; i++) {
  const s = cut[i];
  if ((s.text ?? '') !== lastText) { textStart = t0; lastText = s.text ?? ''; }
  console.log(`${t0.toFixed(1).padStart(5)}s  ${s.card ?? (s.hold != null ? `hold ${s.hold}` : `${s.a}-${s.b} at ${s.speed}x`)}  ${s.text ?? ''}`);
  for (let k = stills ? Math.max(0, len[i] - 12) : 0; k < len[i]; k++) {
    const t = k / FPS, src = s.hold ?? (s.a ?? 0) + t * (s.speed ?? 1);
    const url = await page.evaluate((f: any) => (window as any).draw(f), {
      card: s.card, t, left: s.card ? (len[i] - k) / FPS : 9, seg: i, src: `/${i}_${String(s.hold != null ? 0 : k).padStart(4, '0')}.jpg`,
      from, cam: s.cam, text: s.text, textT: t0 + t - textStart, speed: s.speed ?? 1, marks: s.marks ?? [], blur: blur.filter(b => src >= b[0] && src <= b[1]),
    });
    const jpg = Buffer.from(url.split(',')[1], 'base64');
    if (stills) { await Bun.write(`${B}/stills/${String(i).padStart(2, '0')}.jpg`, jpg); break; }
    enc!.stdin.write(jpg); await enc!.stdin.flush();
  }
  if (s.cam) from = s.cam; t0 += len[i] / FPS;
}
await browser.close(); server.stop(true);
console.log('total', (total / FPS).toFixed(1));
if (enc) {
  enc.stdin.end(); if (await enc.exited) throw new Error('ffmpeg failed');
  await music(total / FPS, `${B}/music.wav`);
  await $`ffmpeg -v error -y -i ${B}/silent.mp4 -i ${B}/music.wav -c:v copy -af loudnorm=I=-27:TP=-6:LRA=7,aresample=48000 -c:a aac -b:a 160k -shortest -movflags +faststart ${out}`;
}
