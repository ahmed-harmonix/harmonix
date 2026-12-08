import React from 'react';
import { ChoiceRow, Group, Paragraph, Caption, Facts } from '@instinct/files';
import { midiToFreq, tone } from './Audio';
import { CHORDS, ROOTS, chordNotes } from './Music';
import { SoundNote } from './Sound';
import { useApp } from './Store';

export function ChordLibrary() {
    const { t, lang } = useApp();
    const [root, setRoot] = React.useState('C');
    const [type, setType] = React.useState('major');
    const [ok, setOk] = React.useState<boolean | null>(null);
    const r = ROOTS.find((x) => x.name === root)!;
    const c = chordNotes(r, type);
    const base = 60 + r.pc;
    const block = () => { let good = true; c.semis.forEach((s) => { good = tone(midiToFreq(base + s), 0, 1.4, 0.2) && good; }); setOk(good); };
    const arp = () => { let good = true; c.semis.forEach((s, i) => { good = tone(midiToFreq(base + s), i * 0.35, 0.6, 0.3) && good; }); setOk(good); };
    return <Group label={t('اتعلّم', 'Learn')} heading={t('مكتبة الأكوردات', 'Chord library')}>
        <Paragraph>{t('اختار النغمة الأساسية ونوع الأكورد، وشوف نغماته واسمعه.', 'Pick a root and a chord type to see its notes and hear it.')}</Paragraph>
        <ChoiceRow label={t('النغمة الأساسية', 'Root')} options={ROOTS.map((x) => ({ value: x.name, label: x.name }))} value={root} onChange={(v: string) => setRoot(v)} />
        <ChoiceRow label={t('النوع', 'Type')} options={Object.keys(CHORDS).map((k) => ({ value: k, label: lang === 'ar' ? CHORDS[k].ar : CHORDS[k].en }))} value={type} onChange={(v: string) => setType(v)} />
        <Facts items={[{ label: t('الأكورد', 'Chord'), value: `${root} ${lang === 'ar' ? CHORDS[type].ar : CHORDS[type].en}` }, { label: t('النغمات', 'Notes'), value: c.names.join(' - ') }, { label: t('المسافات (بالنصف تون)', 'Semitones from root'), value: c.semis.join(' - ') }]} />
        <div className="mu-row">
            <button type="button" className="file-button" data-variant="primary" onClick={block}>{t('اسمعه مع بعض', 'Play together')}</button>
            <button type="button" className="file-button" data-variant="secondary" onClick={arp}>{t('اسمعه نغمة نغمة', 'Play as arpeggio')}</button>
        </div>
        <SoundNote ok={ok} />
        <Caption>{t('الأسماء مكتوبة بالحروف اللاتينية والدييز/البيمول الصحيحين (مثلًا Db مش C#). الصوت بسيط ومن أوكتاف الدو الوسط.', 'Notes use correct sharp/flat spelling (for example Db, not C#). Sound is a simple tone, voiced around middle C.')}</Caption>
    </Group>;
}
