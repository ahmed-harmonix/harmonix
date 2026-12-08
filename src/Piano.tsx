import React from 'react';
import { ChoiceRow, Group, Paragraph, Caption } from '@instinct/files';
import { midiToFreq, tone } from './Audio';
import { NOTE_AR, NOTE_EN } from './Pitch';
import { SoundNote } from './Sound';
import { useApp } from './Store';

const WHITE = [0, 2, 4, 5, 7, 9, 11];
const BLACK_AFTER = [0, 1, 3, 4, 5];
const SOL_WHITE = ['دو', 'ري', 'مي', 'فا', 'صول', 'لا', 'سي'];

export function Piano() {
    const { t, lang } = useApp();
    const [labels, setLabels] = React.useState('solfege');
    const [last, setLast] = React.useState<number | null>(null);
    const [on, setOn] = React.useState<number | null>(null);
    const [ok, setOk] = React.useState<boolean | null>(null);
    const play = (midi: number) => {
        setOk(tone(midiToFreq(midi), 0, 1.1, 0.35));
        setLast(midi);
        setOn(midi);
        window.setTimeout(() => setOn((x) => (x === midi ? null : x)), 180);
    };
    const keys: Array<{ midi: number; idx: number; black: boolean }> = [];
    for (let o = 0; o < 2; o++) {
        WHITE.forEach((w, i) => {
            const idx = o * 7 + i;
            keys.push({ midi: 60 + 12 * o + w, idx, black: false });
            if (BLACK_AFTER.includes(i)) keys.push({ midi: 60 + 12 * o + w + 1, idx, black: true });
        });
    }
    const name = (m: number) => `${lang === 'ar' ? NOTE_AR[m % 12] : NOTE_EN[m % 12]} (${NOTE_EN[m % 12]}${Math.floor(m / 12) - 1})`;
    const W = 100 / 14;
    const keyLabel = (m: number) => labels === 'none' ? '' : labels === 'letters' ? NOTE_EN[m % 12] : SOL_WHITE[WHITE.indexOf(m % 12)];
    return <Group label={t('تدرّب', 'Practice')} heading={t('بيانو تفاعلي', 'Interactive piano')}>
        <Paragraph>{t('اضغط على المفاتيح عشان تسمع النغمات. المفاتيح السودا هي الدييز والبيمول. المدى من دو الوسط (C4) لحد سي (B5).', 'Tap the keys to hear the notes. Black keys are sharps and flats. The range is middle C (C4) to B5.')}</Paragraph>
        <ChoiceRow label={t('كتابة المفاتيح', 'Key labels')} options={[{ value: 'solfege', label: t('نغمات (دو ري مي)', 'Solfege (دو ري مي)') }, { value: 'letters', label: t('حروف (C D E)', 'Letters (C D E)') }, { value: 'none', label: t('بدون', 'None') }]} value={labels} onChange={(v: string) => setLabels(v)} />
        <div className="mu-piano" dir="ltr">
            {keys.filter((k) => !k.black).map((k) => <button key={k.midi} type="button" aria-label={name(k.midi)} className={'mu-w' + (on === k.midi ? ' mu-on' : '')} style={{ left: `${k.idx * W}%`, width: `${W}%` }} onPointerDown={(e) => { e.preventDefault(); play(k.midi); }} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); play(k.midi); } }}>{keyLabel(k.midi)}</button>)}
            {keys.filter((k) => k.black).map((k) => <button key={k.midi} type="button" aria-label={name(k.midi)} className={'mu-b' + (on === k.midi ? ' mu-on' : '')} style={{ left: `${(k.idx + 1) * W - 2.8}%` }} onPointerDown={(e) => { e.preventDefault(); play(k.midi); }} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); play(k.midi); } }} />)}
        </div>
        <SoundNote ok={ok} />
        <Caption>{last === null ? t('لسه معزفتش حاجة.', 'Nothing played yet.') : t('آخر نغمة: ', 'Last note: ') + name(last)}</Caption>
        <Caption>{t('الصوت مولّد بسيط، مش صوت بيانو حقيقي.', 'The sound is a simple synthesized tone, not a real piano.')}</Caption>
    </Group>;
}
