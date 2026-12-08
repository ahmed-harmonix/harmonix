// Pitch detection (YIN-style). Returns frequency in Hz, or null when the signal is too quiet or unclear.
export function detectPitch(buf: Float32Array, sr: number): number | null {
    const n = buf.length;
    let rms = 0;
    for (let i = 0; i < n; i++) rms += buf[i] * buf[i];
    rms = Math.sqrt(rms / n);
    if (rms < 0.008) return null;
    const minLag = Math.max(2, Math.floor(sr / 1200));
    const maxLag = Math.min(Math.floor(sr / 60), (n >> 1) - 1);
    const w = n - maxLag;
    const d = new Float32Array(maxLag + 2);
    for (let tau = 1; tau <= maxLag + 1 && tau < w; tau++) {
        let s = 0;
        for (let i = 0; i < w; i++) { const x = buf[i] - buf[i + tau]; s += x * x; }
        d[tau] = s;
    }
    const c = new Float32Array(maxLag + 2);
    let run = 0;
    c[0] = 1;
    for (let tau = 1; tau <= maxLag + 1; tau++) { run += d[tau]; c[tau] = run === 0 ? 1 : (d[tau] * tau) / run; }
    let best = -1;
    for (let tau = minLag; tau <= maxLag; tau++) {
        if (c[tau] < 0.15) {
            while (tau + 1 <= maxLag && c[tau + 1] < c[tau]) tau++;
            best = tau;
            break;
        }
    }
    if (best < 0) return null;
    const a = c[best - 1], b = c[best], e = c[best + 1];
    const den = a - 2 * b + e;
    const shift = den !== 0 ? (a - e) / (2 * den) : 0;
    return sr / (best + shift);
}

export const NOTE_EN = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
export const NOTE_AR = ['دو', 'دو#', 'ري', 'ري#', 'مي', 'فا', 'فا#', 'صول', 'صول#', 'لا', 'لا#', 'سي'];

export function freqToNote(f: number) {
    const m = 69 + 12 * Math.log2(f / 440);
    const r = Math.round(m);
    return { midi: r, cents: Math.round((m - r) * 100), en: NOTE_EN[((r % 12) + 12) % 12] + (Math.floor(r / 12) - 1), ar: NOTE_AR[((r % 12) + 12) % 12] };
}
