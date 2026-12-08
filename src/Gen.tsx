import React from 'react';
import { Callout, ChoiceRow, Facts, Group, Paragraph, Caption, TextField } from '@instinct/files';
import { playChord, playMidiSeq } from './Audio';
import { ROOTS, chordNotes, majorScale, spell, type Root } from './Music';
import { SoundNote } from './Sound';
import { useApp } from './Store';

const SHARP = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
const FLAT = ['C', 'Db', 'D', 'Eb', 'E', 'F', 'Gb', 'G', 'Ab', 'A', 'Bb', 'B'];
const FLAT_KEYS = ['F', 'Bb', 'Eb', 'Ab', 'Db', 'Gb'];
const PC: Record<string, number> = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };

function transposeToken(tok: string, shift: number, flats: boolean): string | null {
    const m = tok.match(/^([A-G])([#b]?)([^/]*)(?:\/([A-G])([#b]?))?$/);
    if (!m) return null;
    const nm = (l: string, a: string) => { const pc = (((PC[l] + (a === '#' ? 1 : a === 'b' ? -1 : 0) + shift) % 12) + 12) % 12; return (flats ? FLAT : SHARP)[pc]; };
    return nm(m[1], m[2]) + m[3] + (m[4] ? '/' + nm(m[4], m[5]) : '');
}

const GROOTS: Root[] = [
    { li: 0, pc: 0, name: 'C' }, { li: 0, pc: 1, name: 'C#' }, { li: 1, pc: 1, name: 'Db' }, { li: 1, pc: 2, name: 'D' }, { li: 1, pc: 3, name: 'D#' }, { li: 2, pc: 3, name: 'Eb' },
    { li: 2, pc: 4, name: 'E' }, { li: 3, pc: 5, name: 'F' }, { li: 3, pc: 6, name: 'F#' }, { li: 4, pc: 6, name: 'Gb' }, { li: 4, pc: 7, name: 'G' }, { li: 4, pc: 8, name: 'G#' },
    { li: 5, pc: 8, name: 'Ab' }, { li: 5, pc: 9, name: 'A' }, { li: 5, pc: 10, name: 'A#' }, { li: 6, pc: 10, name: 'Bb' }, { li: 6, pc: 11, name: 'B' },
];
// [arabic name, semitones from the root, letter steps from the root]
const SCALES: Record<string, [string, number[], number[]]> = {
    major: ['كبير (Major)', [0, 2, 4, 5, 7, 9, 11], [0, 1, 2, 3, 4, 5, 6]],
    minor: ['صغير طبيعي (Natural minor)', [0, 2, 3, 5, 7, 8, 10], [0, 1, 2, 3, 4, 5, 6]],
    harm: ['صغير هارموني', [0, 2, 3, 5, 7, 8, 11], [0, 1, 2, 3, 4, 5, 6]],
    mel: ['صغير ميلودي (صعود)', [0, 2, 3, 5, 7, 9, 11], [0, 1, 2, 3, 4, 5, 6]],
    dorian: ['دوري (Dorian)', [0, 2, 3, 5, 7, 9, 10], [0, 1, 2, 3, 4, 5, 6]],
    mixo: ['ميكسوليديان', [0, 2, 4, 5, 7, 9, 10], [0, 1, 2, 3, 4, 5, 6]],
    pmaj: ['خماسي كبير (Pentatonic)', [0, 2, 4, 7, 9], [0, 1, 2, 4, 5]],
    pmin: ['خماسي صغير', [0, 3, 5, 7, 10], [0, 2, 3, 4, 6]],
};
const ROMAN_MAJ = ['I', 'ii', 'iii', 'IV', 'V', 'vi', 'vii°'];
const ROMAN_MIN = ['i', 'ii°', 'III', 'iv', 'v', 'VI', 'VII'];
const Q_MAJ = ['major', 'minor', 'minor', 'major', 'major', 'minor', 'dim'];
const Q_MIN = ['minor', 'dim', 'major', 'minor', 'minor', 'major', 'major'];
const SUF: Record<string, string> = { major: '', minor: 'm', dim: 'dim' };

export function Transposer() {
    const { t } = useApp();
    const [from, setFrom] = React.useState('C');
    const [to, setTo] = React.useState('G');
    const [txt, setTxt] = React.useState('C Am F G7');
    const f = ROOTS.find((r) => r.name === from)!, tt = ROOTS.find((r) => r.name === to)!;
    const shift = (tt.pc - f.pc + 12) % 12;
    const flats = FLAT_KEYS.includes(to);
    const toks = txt.trim().split(/[\s|,-]+/).filter(Boolean).slice(0, 40);
    const out = toks.map((k) => transposeToken(k, shift, flats));
    const sf = majorScale(f), st = majorScale(tt);
    return <Group label={t('أدوات', 'Tools')} heading={t('تحويل السلم (ترانسبوز)', 'Transpose')}>
        <Paragraph>اكتب أكوردات الأغنية بالحروف (C Am F G7)، واختار السلم الأصلي والسلم الجديد، وهتطلع لك الأكوردات متحوّلة.</Paragraph>
        <ChoiceRow label="من سلم" options={ROOTS.map((x) => ({ value: x.name, label: x.name }))} value={from} onChange={(v: string) => setFrom(v)} />
        <ChoiceRow label="إلى سلم" options={ROOTS.map((x) => ({ value: x.name, label: x.name }))} value={to} onChange={(v: string) => setTo(v)} />
        <TextField label="الأكوردات (مفصولة بمسافات)" value={txt} onChange={(v: string) => setTxt(v.slice(0, 200))} />
        <Facts items={[{ label: 'الفرق', value: shift === 0 ? 'مفيش تحويل' : `${shift} نص تون لفوق (أو ${12 - shift} لتحت)` }, { label: 'الأكوردات الجديدة', value: out.map((o, i) => o ?? `؟${toks[i]}`).join('  ') || '-' }]} />
        <Paragraph><b>درجات السلم:</b></Paragraph>
        <div className="mu-degs" dir="ltr">
            <div className="mu-deg-h">{from}</div>{sf.map((n, i) => <div key={'a' + i}>{n}</div>)}
            <div className="mu-deg-h">{to}</div>{st.map((n, i) => <div key={'b' + i}>{n}</div>)}
        </div>
        {out.some((o) => o === null) && <Callout title="بعض الأكوردات متقرتش" tone="warning">الأكورد لازم يبدأ بحرف من A لـ G (مثلًا C أو F#m أو Bb7). اللي فيه علامة ؟ مش معروف.</Callout>}
        <Caption>الأسماء الجديدة بتستخدم بيمول في السلالم اللي علاماتها بيمول (F وBb وEb وAb وDb وGb) ودييز في الباقي. الأكورد الفوقي بعد / (زي C/E) بيتحول معاه.</Caption>
    </Group>;
}

export function ScaleChordGen() {
    const { t } = useApp();
    const [root, setRoot] = React.useState('C');
    const [type, setType] = React.useState('major');
    const [ok, setOk] = React.useState<boolean | null>(null);
    const r = GROOTS.find((x) => x.name === root)!;
    const [, semis, letters] = SCALES[type];
    const names = semis.map((s, k) => spell(r.li + letters[k], (r.pc + s) % 12));
    const diat = type === 'major' || type === 'minor';
    const q = type === 'major' ? Q_MAJ : Q_MIN;
    const chords = diat ? semis.map((s, k) => {
        const cr: Root = { li: r.li + k, pc: (r.pc + s) % 12, name: '' };
        return { roman: (type === 'major' ? ROMAN_MAJ : ROMAN_MIN)[k], name: names[k] + SUF[q[k]], notes: chordNotes(cr, q[k]), pc: cr.pc, q: q[k] };
    }) : [];
    const playScale = () => { const m = [...semis, 12].map((s) => ({ midi: 60 + r.pc + s })); setOk(playMidiSeq(m, 0.45)); };
    const playCh = (pc: number, semisC: number[]) => setOk(playChord(semisC.map((s) => 60 + pc + s), 1.4));
    return <Group label={t('أدوات', 'Tools')} heading={t('مولّد السلالم والأكوردات', 'Scale and chord generator')}>
        <ChoiceRow label="النغمة الأساسية" options={GROOTS.map((x) => ({ value: x.name, label: x.name }))} value={root} onChange={(v: string) => setRoot(v)} />
        <ChoiceRow label="نوع السلم" options={Object.entries(SCALES).map(([k, v]) => ({ value: k, label: v[0] }))} value={type} onChange={(v: string) => setType(v)} />
        <Facts items={[{ label: 'السلم', value: `${root} ${SCALES[type][0]}` }, { label: 'النغمات', value: names.join(' - ') + ' - ' + names[0] }]} />
        <div className="mu-row"><button type="button" className="file-button" data-variant="primary" onClick={playScale}>اسمع السلم</button></div>
        {diat && <>
            <Paragraph><b>أكوردات السلم (الدرجات السبعة):</b></Paragraph>
            <div className="mu-chords">{chords.map((c, i) => <button key={i} type="button" className="mu-chord" onClick={() => playCh(c.pc, c.notes.semis)} dir="ltr"><span>{c.roman}</span><b>{c.name}</b><small>{c.notes.names.join(' ')}</small></button>)}</div>
            <Caption>اضغط أي أكورد تسمعه. الأرقام الرومانية: كبير بحرف كبير، وصغير بحرف صغير، و° ناقص.</Caption>
        </>}
        <SoundNote ok={ok} />
        <Caption>التهجئة بالدييز والبيمول الصح لكل سلم (حتى لو طلعت علامة مزدوجة زي Bbb في سلالم نادرة). الصوت من المتصفح.</Caption>
    </Group>;
}
