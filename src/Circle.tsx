import React from 'react';
import { ChoiceRow, Group, Paragraph, Caption, Facts } from '@instinct/files';
import { midiToFreq, playMidiSeq } from './Audio';
import { ROOTS, majorScale, spell } from './Music';
import { SoundNote } from './Sound';
import { useApp } from './Store';

const ORDER = [['C', 0, 0], ['G', 4, 7], ['D', 1, 2], ['A', 5, 9], ['E', 2, 4], ['B', 6, 11], ['F#', 3, 6], ['Db', 1, 1], ['Ab', 5, 8], ['Eb', 2, 3], ['Bb', 6, 10], ['F', 3, 5]] as Array<[string, number, number]>;
const SOLF: Record<string, string> = { C: 'دو', D: 'ري', E: 'مي', F: 'فا', G: 'صول', A: 'لا', B: 'سي' };
const DOWN = [['C', 0, 0], ['F', 3, 5], ['Bb', 6, 10], ['Eb', 2, 3], ['Ab', 5, 8], ['Db', 1, 1], ['Gb', 4, 6], ['B', 6, 11], ['E', 2, 4], ['A', 5, 9], ['D', 1, 2], ['G', 4, 7]] as Array<[string, number, number]>;

export function Circle() {
    const { t, lang } = useApp();
    const [i, setI] = React.useState(0);
    const [dir, setDir] = React.useState('up');
    const [ok, setOk] = React.useState<boolean | null>(null);
    const WHEEL = dir === 'up' ? ORDER : DOWN;
    const [name, li, pc] = WHEEL[i];
    const scale = majorScale({ li, pc });
    const sig = i <= 6 ? i : 12 - i;
    const kind = (dir === 'up') === (i <= 6) ? t('دييز', 'sharps') : t('بيمول', 'flats');
    const minor = spell(li + 5, (pc + 9) % 12) + 'm';
    const sn = (n: string) => (lang === 'ar' ? SOLF[n[0]] + n.slice(1).replace(/b/g, '♭') : n);
    const mn = (n: string) => (lang === 'ar' ? SOLF[n[0]] + n.slice(1, -1).replace(/b/g, '♭') + 'م' : n);
    const cx = 150, cy = 150;
    const pos = (k: number, rad: number) => { const a = (k * 30 - 90) * Math.PI / 180; return [cx + rad * Math.cos(a), cy + rad * Math.sin(a)]; };
    const play = () => {
        const base = 60 + pc;
        const m = [0, 2, 4, 5, 7, 9, 11, 12].map((s) => ({ midi: base + s }));
        setOk(playMidiSeq(m, 0.4));
    };
    void midiToFreq; void ROOTS;
    return <Group label={t('اتعلّم', 'Learn')} heading={t('دائرة الخامسات', 'Circle of fifths')}>
        <Paragraph>{dir === 'up' ? t('صاعدة: كل خطوة مع عقارب الساعة هي خامسة لفوق، وبتضيف دييز واحد. دوس على أي مقام.', 'Ascending: each step clockwise goes up a fifth and adds one sharp. Tap any key.') : t('هابطة: كل خطوة مع عقارب الساعة هي رابعة لفوق (خامسة لتحت)، وبتضيف بيمول واحد. دوس على أي مقام.', 'Descending: each step clockwise goes up a fourth (down a fifth) and adds one flat. Tap any key.')}</Paragraph>
        <ChoiceRow label={t('الاتجاه', 'Direction')} options={[{ value: 'up', label: t('صاعدة (دييز)', 'Ascending (sharps)') }, { value: 'down', label: t('هابطة (بيمول)', 'Descending (flats)') }]} value={dir} onChange={(v: string) => { setDir(v); setI(0); }} />
        <svg viewBox="0 0 300 300" className="mu-circle" role="img" aria-label={t('دائرة الخامسات', 'Circle of fifths')} dir="ltr">
            <circle cx={cx} cy={cy} r="140" fill="none" stroke="var(--ds-hairline)" />
            <circle cx={cx} cy={cy} r="88" fill="none" stroke="var(--ds-hairline)" />
            {WHEEL.map(([n, l, p], k) => {
                const [x, y] = pos(k, 114); const [x2, y2] = pos(k, 64);
                const sel = k === i;
                return <g key={n} className="mu-cg" onClick={() => setI(k)} style={{ cursor: 'pointer' }}>
                    <circle cx={x} cy={y} r="23" fill={sel ? 'var(--mu-a, #6c4cf0)' : 'var(--ds-muted)'} stroke="var(--ds-hairline)" />
                    <text x={x} y={y + 5} textAnchor="middle" fontSize="16" fontWeight="700" fill={sel ? '#fff' : 'var(--ds-ink)'}>{sn(n)}</text>
                    <text x={x2} y={y2 + 4} textAnchor="middle" fontSize="12" fill="var(--ds-ink-2)">{mn(spell(l + 5, (p + 9) % 12) + 'm')}</text>
                </g>;
            })}
        </svg>
        <Facts items={[
            { label: t('المقام الكبير', 'Major key'), value: sn(name) },
            { label: t('العلامات', 'Key signature'), value: sig === 0 ? t('من غير علامات', 'none') : `${sig} ${kind}` },
            { label: t('نغمات السلم', 'Scale notes'), value: scale.map(sn).join(' ') },
            { label: t('الصغير المرتبط (نفس العلامات)', 'Relative minor (same signature)'), value: lang === 'ar' ? sn(minor.slice(0, -1)) + ' الصغير' : minor },
        ]} />
        <div className="mu-row"><button type="button" className="file-button" data-variant="primary" onClick={play}>{t('اسمع السلم', 'Play the scale')}</button></div>
        <SoundNote ok={ok} />
        <Caption>{t('ترتيب الدييز: فا دو صول ري لا مي سي. ترتيب البيمول عكسه: سي مي لا ري صول دو فا. الدائرة الداخلية هي المقام الصغير المرتبط. F# و Gb نفس النغمة، وعرضنا F# بس.', 'Order of sharps: F C G D A E B. Flats go the other way: B E A D G C F. The inner ring shows the relative minor. F# and Gb are the same pitch; only F# is shown.')}</Caption>
    </Group>;
}
