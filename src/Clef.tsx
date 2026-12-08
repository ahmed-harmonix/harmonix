import React from 'react';
import { Callout, ChoiceRow, Group, Paragraph, Caption } from '@instinct/files';
import { letters, sol } from './Quiz';
import { midiToFreq, tone } from './Audio';
import { posLetter, posMidi } from './Music';
import { SoundNote } from './Sound';
import { useApp } from './Store';
import { TrebleG } from './Clefs';

export function StaffAny({ pos, clef }: { pos: number; clef: 'treble' | 'bass' }) {
    const y = (p: number) => 130 - 6 * p;
    const ledgers: number[] = [];
    if (pos <= -2) for (let p = -2; p >= pos; p -= 2) ledgers.push(p);
    if (pos >= 10) for (let p = 10; p <= pos; p += 2) ledgers.push(p);
    return <svg className="mu-staff" viewBox="0 0 280 200" role="img" aria-label={clef === 'treble' ? 'treble clef staff' : 'bass clef staff'} dir="ltr">
        {[0, 2, 4, 6, 8].map((p) => <line key={p} x1="10" x2="270" y1={y(p)} y2={y(p)} stroke="currentColor" strokeWidth="1" />)}
        {ledgers.map((p) => <line key={p} x1="120" x2="160" y1={y(p)} y2={y(p)} stroke="currentColor" strokeWidth="1" />)}
        {clef === 'treble' ? <TrebleG gy={118} x={14} spacing={12} /> : <g fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round">
            <path d="M24 94 C24 84 32 78 41 81 C51 84 55 94 52 104 C49 114 40 119 31 118 C26 117 22 115 20 112" />
            <circle cx="24" cy="94" r="3.2" fill="currentColor" stroke="none" />
            <circle cx="60" cy="88" r="2.6" fill="currentColor" stroke="none" />
            <circle cx="60" cy="100" r="2.6" fill="currentColor" stroke="none" />
        </g>}
        <ellipse cx="140" cy={y(pos)} rx="8" ry="6" fill="currentColor" transform={`rotate(-20 140 ${y(pos)})`} />
    </svg>;
}

const rp = (a: number, b: number) => a + Math.floor(Math.random() * (b - a + 1));

export function ClefQuiz() {
    const { t, rec } = useApp();
    const [mode, setMode] = React.useState('bass');
    const [range, setRange] = React.useState('wide');
    const mk = (m: string, r: string) => {
        const clef: 'treble' | 'bass' = m === 'mix' ? (Math.random() < 0.5 ? 'treble' : 'bass') : (m as 'treble' | 'bass');
        const lo = r === 'wide' ? -6 : -2, hi = r === 'wide' ? 14 : 10;
        return { clef, pos: rp(lo, hi) };
    };
    const [q, setQ] = React.useState(() => mk('bass', 'wide'));
    const [picked, setPicked] = React.useState<string | null>(null);
    const [right, setRight] = React.useState(0);
    const [total, setTotal] = React.useState(0);
    const [ok, setOk] = React.useState<boolean | null>(null);
    const answer = posLetter(q.clef, q.pos);
    const choose = (v: string) => { if (picked) return; setPicked(v); setTotal(total + 1); rec('clef', v === answer); if (v === answer) setRight(right + 1); };
    const next = (m = mode, r = range) => { setQ(mk(m, r)); setPicked(null); };
    return <Group label={t('تدرّب', 'Practice')} heading={t('قراءة النوت: مفتاح فا ومدى أوسع', 'Note reading: bass clef and wider range')}>
        <ChoiceRow label={t('المفتاح', 'Clef')} options={[{ value: 'bass', label: t('مفتاح فا', 'Bass clef') }, { value: 'treble', label: t('مفتاح صول', 'Treble clef') }, { value: 'mix', label: t('الاتنين', 'Both') }]} value={mode} onChange={(v: string) => { setMode(v); next(v, range); }} />
        <ChoiceRow label={t('المدى', 'Range')} options={[{ value: 'normal', label: t('عادي', 'Normal') }, { value: 'wide', label: t('أوسع (خطوط إضافية)', 'Wider (ledger lines)') }]} value={range} onChange={(v: string) => { setRange(v); next(mode, v); }} />
        <Paragraph>{q.clef === 'bass' ? t('مفتاح فا: الخط الأول من تحت هو صول (G2).', 'Bass clef: the bottom line is G (G2).') : t('مفتاح صول: الخط الأول من تحت هو مي (E4).', 'Treble clef: the bottom line is E (E4).')}</Paragraph>
        <StaffAny pos={q.pos} clef={q.clef} />
        <ChoiceRow label={t('النغمة دي اسمها إيه؟', 'What is this note?')} options={letters.map((l, i) => ({ value: l, label: `${sol[i]} (${l})` }))} value={picked ?? ''} onChange={(v: string) => choose(v)} />
        {picked && <Callout title={picked === answer ? t('صح', 'Correct') : t('غلط', 'Wrong')} tone="note">{picked === answer ? answer : t('كانت ', 'It was ') + answer}</Callout>}
        <div className="mu-row">
            <button type="button" className="file-button" data-variant="primary" disabled={!picked} onClick={() => next()}>{t('نغمة تانية', 'Next note')}</button>
            <button type="button" className="file-button" data-variant="secondary" onClick={() => setOk(tone(midiToFreq(posMidi(q.clef, q.pos)), 0, 0.9))}>{t('اسمع النغمة', 'Hear the note')}</button>
            <button type="button" className="file-button" data-variant="ghost" onClick={() => { setRight(0); setTotal(0); setPicked(null); }}>{t('صفّر النتيجة', 'Reset score')}</button>
        </div>
        <SoundNote ok={ok} />
        <Caption>{t(`النتيجة: ${right} صح من ${total}`, `Score: ${right} of ${total}`)}</Caption>
    </Group>;
}
