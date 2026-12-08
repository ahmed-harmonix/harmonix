let ctx: AudioContext | null = null;
let master: GainNode | null = null;
let analyser: AnalyserNode | null = null;

export const BASE = [0, 2, 4, 5, 7, 9, 11];

export function getCtx(): AudioContext | null {
    try {
        if (!ctx) {
            const C = (window as any).AudioContext || (window as any).webkitAudioContext;
            if (!C) return null;
            ctx = new C() as AudioContext;
            master = ctx.createGain();
            master.gain.value = 0.8;
            analyser = ctx.createAnalyser();
            analyser.fftSize = 1024;
            master.connect(analyser);
            analyser.connect(ctx.destination);
        }
        if (ctx.state === 'suspended') void ctx.resume();
        return ctx;
    } catch {
        return null;
    }
}

export function midiToFreq(midi: number, cents = 0) {
    return 440 * Math.pow(2, (midi - 69 + cents / 100) / 12);
}

export function noteMidi(key: string): number {
    const letter = 'CDEFGAB'.indexOf(key[0]);
    const oct = Number(key.slice(1));
    return 12 * (oct + 1) + BASE[letter];
}

// Schedules one note. Returns false when sound is not available.
export function tone(freq: number, startOffset: number, dur: number, vol = 0.3, type: OscillatorType = 'triangle'): boolean {
    const c = getCtx();
    if (!c || !master) return false;
    const t0 = c.currentTime + startOffset;
    const osc = c.createOscillator();
    const g = c.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(vol, t0 + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(g);
    g.connect(master);
    osc.start(t0);
    osc.stop(t0 + dur + 0.05);
    return true;
}

export function click(accent: boolean): boolean {
    return tone(accent ? 1500 : 1000, 0, 0.06, accent ? 0.6 : 0.4, 'square');
}

export function playMidiSeq(midis: Array<{ midi: number; cents?: number }>, step = 0.5): boolean {
    let ok = true;
    midis.forEach((m, i) => { ok = tone(midiToFreq(m.midi, m.cents ?? 0), i * step, step * 0.95) && ok; });
    return ok;
}

export function playChord(midis: number[], dur = 1.2): boolean {
    let ok = true;
    midis.forEach((m) => { ok = tone(midiToFreq(m), 0, dur, 0.2) && ok; });
    return ok;
}

export function peakLevel(): number {
    if (!analyser) return 0;
    const buf = new Uint8Array(analyser.fftSize);
    analyser.getByteTimeDomainData(buf);
    let peak = 0;
    for (let i = 0; i < buf.length; i++) peak = Math.max(peak, Math.abs(buf[i] - 128) / 128);
    return peak;
}

export function ctxState(): string {
    return ctx ? ctx.state : 'none';
}
