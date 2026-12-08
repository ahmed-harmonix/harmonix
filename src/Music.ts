export const LET = ['C', 'D', 'E', 'F', 'G', 'A', 'B'];
const LS = [0, 2, 4, 5, 7, 9, 11];
export const MAJ = [0, 2, 4, 5, 7, 9, 11];

// Name of the note with letter index li (0=C) and pitch class pc, with the right sharp or flat.
export function spell(li: number, pc: number): string {
    let diff = (((pc - LS[li % 7]) % 12) + 12) % 12;
    if (diff > 6) diff -= 12;
    return LET[li % 7] + (diff === 0 ? '' : diff > 0 ? '#'.repeat(diff) : 'b'.repeat(-diff));
}

export type Root = { li: number; pc: number; name: string };
export const ROOTS: Root[] = [
    { li: 0, pc: 0, name: 'C' }, { li: 1, pc: 1, name: 'Db' }, { li: 1, pc: 2, name: 'D' }, { li: 2, pc: 3, name: 'Eb' },
    { li: 2, pc: 4, name: 'E' }, { li: 3, pc: 5, name: 'F' }, { li: 3, pc: 6, name: 'F#' }, { li: 4, pc: 7, name: 'G' },
    { li: 5, pc: 8, name: 'Ab' }, { li: 5, pc: 9, name: 'A' }, { li: 6, pc: 10, name: 'Bb' }, { li: 6, pc: 11, name: 'B' },
];

export function majorScale(r: { li: number; pc: number }): string[] {
    return MAJ.map((s, k) => spell(r.li + k, (r.pc + s) % 12));
}

// [semitones from root, letter steps from root]
export const CHORDS: Record<string, { ar: string; en: string; parts: Array<[number, number]> }> = {
    major: { ar: 'كبير (ميجر)', en: 'Major', parts: [[0, 0], [4, 2], [7, 4]] },
    minor: { ar: 'صغير (ماينر)', en: 'Minor', parts: [[0, 0], [3, 2], [7, 4]] },
    dim: { ar: 'ناقص (دايمنشد)', en: 'Diminished', parts: [[0, 0], [3, 2], [6, 4]] },
    aug: { ar: 'زائد (أوجمنتد)', en: 'Augmented', parts: [[0, 0], [4, 2], [8, 4]] },
    sus2: { ar: 'sus2', en: 'Sus2', parts: [[0, 0], [2, 1], [7, 4]] },
    sus4: { ar: 'sus4', en: 'Sus4', parts: [[0, 0], [5, 3], [7, 4]] },
    maj7: { ar: 'كبير سابع (maj7)', en: 'Major 7th', parts: [[0, 0], [4, 2], [7, 4], [11, 6]] },
    dom7: { ar: 'سابع (7)', en: 'Dominant 7th', parts: [[0, 0], [4, 2], [7, 4], [10, 6]] },
    min7: { ar: 'صغير سابع (m7)', en: 'Minor 7th', parts: [[0, 0], [3, 2], [7, 4], [10, 6]] },
};

export function chordNotes(r: Root, type: string): { names: string[]; semis: number[] } {
    const p = CHORDS[type].parts;
    return { names: p.map(([s, l]) => spell(r.li + l, (r.pc + s) % 12)), semis: p.map(([s]) => s) };
}

// Staff position helpers. pos 0 = bottom line. Treble: E4. Bass: G2.
export function posLetter(clef: 'treble' | 'bass', pos: number) { return LET[(((pos + (clef === 'treble' ? 2 : 4)) % 7) + 7) % 7]; }
export function posMidi(clef: 'treble' | 'bass', pos: number) {
    const d = pos + (clef === 'treble' ? 30 : 18);
    return 12 * (1 + Math.floor(d / 7)) + MAJ[d % 7];
}
