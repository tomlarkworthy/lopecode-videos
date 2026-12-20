// A quiet pad and a few soft plucks, synthesised here, so there is no licence to clear.
export async function music(seconds: number, file: string) {
  const R = 44100, n = Math.ceil(seconds * R), L = new Float32Array(n), Q = new Float32Array(n);
  const hz = (m: number) => 440 * 2 ** ((m - 69) / 12), BAR = 6;
  const chords = [[41, 57, 60, 64], [48, 55, 59, 64], [45, 57, 60, 67], [43, 55, 59, 62]];
  const add = (t0: number, len: number, f: number, amp: number, pan: number, env: (t: number) => number, bright: number) => {
    const a = Math.floor(t0 * R), z = Math.min(n, a + Math.floor(len * R));
    for (let i = Math.max(0, a); i < z; i++) {
      const t = (i - a) / R, w = 2 * Math.PI * f * t;
      const s = amp * env(t) * (Math.sin(w) + bright * Math.sin(2 * w) + bright * 0.4 * Math.sin(3 * w));
      L[i] += s * (1 - pan); Q[i] += s * pan;
    }
  };
  for (let b = 0; b * BAR < seconds; b++) {
    const len = BAR + 3, env = (t: number) => Math.sin(Math.PI * Math.min(1, t / len)) ** 1.4;
    chords[b % 4].forEach((m, i) => { add(b * BAR - 1, len, hz(m) * 1.0015, 0.1, 0.3 + i * 0.1, env, 0.12); add(b * BAR - 1, len, hz(m) * 0.9985, 0.1, 0.7 - i * 0.1, env, 0.12); });
    [[0.75, 2], [2.25, 3], [3.75, 1]].forEach(([at, i], j) => {
      for (let e = 0; e < 4; e++) add(b * BAR + at + e * 0.45, 2.2, hz(chords[b % 4][i] + 12), 0.055 * 0.45 ** e, (j + e) % 2 ? 0.7 : 0.3, t => Math.min(1, t / 0.012) * Math.exp(-t * 2.6), 0.15);
    });
  }
  const buf = Buffer.alloc(44 + n * 4); buf.write('RIFF', 0); buf.writeUInt32LE(36 + n * 4, 4); buf.write('WAVEfmt ', 8); buf.writeUInt32LE(16, 16); buf.writeUInt16LE(1, 20); buf.writeUInt16LE(2, 22);
  buf.writeUInt32LE(R, 24); buf.writeUInt32LE(R * 4, 28); buf.writeUInt16LE(4, 32); buf.writeUInt16LE(16, 34); buf.write('data', 36); buf.writeUInt32LE(n * 4, 40);
  for (let i = 0; i < n; i++) { const f = Math.min(1, i / R / 2, (n - i) / R / 3); buf.writeInt16LE(Math.tanh(L[i] * f) * 32000 | 0, 44 + i * 4); buf.writeInt16LE(Math.tanh(Q[i] * f) * 32000 | 0, 46 + i * 4); }
  await Bun.write(file, buf);
}
