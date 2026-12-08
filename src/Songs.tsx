import React from 'react';
import { Callout, ChoiceRow, Facts, Group, Paragraph, Row, Rows, Caption } from '@instinct/files';
import { midiToFreq, noteMidi, playMidiSeq, tone } from './Audio';
import { SoundNote } from './Sound';

type NoteKey = 'C4' | 'D4' | 'E4' | 'F4' | 'G4' | 'A4' | 'B4' | 'C5';

const solfege: Record<NoteKey, string> = {
    C4: 'دو', D4: 'ري', E4: 'مي', F4: 'فا', G4: 'صول', A4: 'لا', B4: 'سي', C5: 'دو عالي',
};

const instruments = [
    { value: 'piano', label: 'بيانو / أورج' },
    { value: 'guitar', label: 'جيتار' },
    { value: 'violin', label: 'كمان' },
    { value: 'oud', label: 'عود' },
    { value: 'nay', label: 'ناي' },
];

const where: Record<string, Partial<Record<NoteKey, string>> | null> = {
    piano: {
        C4: 'المفتاح الأبيض على يسار مجموعة المفتاحين الأسودين',
        D4: 'الأبيض اللي بين المفتاحين الأسودين',
        E4: 'الأبيض على يمين المفتاحين الأسودين',
        F4: 'الأبيض على يسار مجموعة التلات مفاتيح سودا',
        G4: 'الأبيض بين الأسود الأول والتاني في التلاتة',
        A4: 'الأبيض بين الأسود التاني والتالت في التلاتة',
        B4: 'الأبيض على يمين التلاتة سودا',
        C5: 'الأبيض اللي بعده، على يسار المفتاحين الأسودين اللي بعده',
    },
    guitar: {
        C4: 'وتر سي (التاني)، الحز 1',
        D4: 'وتر سي (التاني)، الحز 3',
        E4: 'وتر مي الرفيع (الأول)، فاضي',
        F4: 'وتر مي الرفيع، الحز 1',
        G4: 'وتر مي الرفيع، الحز 3',
        A4: 'وتر مي الرفيع، الحز 5',
        B4: 'وتر مي الرفيع، الحز 7',
        C5: 'وتر مي الرفيع، الحز 8',
    },
    violin: {
        C4: 'وتر صول، صباع 3',
        D4: 'وتر ري، فاضي',
        E4: 'وتر ري، صباع 1',
        F4: 'وتر ري، صباع 2 (قريب من الأول)',
        G4: 'وتر ري، صباع 3',
        A4: 'وتر لا، فاضي',
        B4: 'وتر لا، صباع 1',
        C5: 'وتر لا، صباع 2 (قريب من الأول)',
    },
    oud: null,
    nay: null,
};

const songs = [
    { number: 1, name: 'Twinkle Twinkle Little Star', detail: 'لحن تقليدي، أول جملة', notes: ['C4', 'C4', 'G4', 'G4', 'A4', 'A4', 'G4'] as NoteKey[] },
    { number: 2, name: 'نشيد الفرح (Ode to Joy)', detail: 'بيتهوفن، أول جملة', notes: ['E4', 'E4', 'F4', 'G4', 'G4', 'F4', 'E4', 'D4', 'C4', 'C4', 'D4', 'E4', 'E4', 'D4', 'D4'] as NoteKey[] },
    { number: 3, name: 'Frère Jacques', detail: 'لحن تقليدي، أول جملة', notes: ['C4', 'D4', 'E4', 'C4', 'C4', 'D4', 'E4', 'C4'] as NoteKey[] },
    { number: 4, name: 'Jingle Bells', detail: 'لحن تقليدي، أول جملة من الكورس', notes: ['E4', 'E4', 'E4', 'E4', 'E4', 'E4', 'E4', 'G4', 'C4', 'D4', 'E4'] as NoteKey[] },
];

export function Songs() {
    const [songNo, setSongNo] = React.useState(1);
    const [inst, setInst] = React.useState('piano');
    const [step, setStep] = React.useState(0);
    const song = songs.find((s) => s.number === songNo)!;
    const guide = where[inst];
    const uniq = Array.from(new Set(song.notes));
    const order: NoteKey[] = ['C4', 'D4', 'E4', 'F4', 'G4', 'A4', 'B4', 'C5'];
    const sortedUniq = order.filter((n) => uniq.includes(n));
    const [sound, setSound] = React.useState<boolean | null>(null);
    const cur = song.notes[Math.min(step, song.notes.length - 1)];

    return <>
        <Group label="اختار" heading="١. اللحن والآلة">
            <ChoiceRow label="اللحن" options={songs.map((s) => ({ value: String(s.number), label: s.name }))} value={String(songNo)} onChange={(v: string) => { setSongNo(Number(v)); setStep(0); }} />
            <ChoiceRow label="الآلة" options={instruments} value={inst} onChange={(v: string) => setInst(v)} />
            <Paragraph>{song.detail}.</Paragraph>
        </Group>
        <Group label="النوتات" heading="٢. النغمات بالترتيب">
            <Paragraph>{song.notes.map((n) => solfege[n]).join(' - ')}</Paragraph>
            <Caption>بالحروف: <bdi>{song.notes.map((n) => n.replace(/\d/, '')).join(' ')}</bdi></Caption>
        </Group>
        <Group label="تدريب" heading="٣. اعزف نغمة نغمة">
            <Facts items={[
                { label: 'النغمة', value: `${solfege[cur]} (${cur.replace(/\d/, '')})` },
                { label: 'رقمها', value: `${Math.min(step, song.notes.length - 1) + 1} من ${song.notes.length}` },
                { label: 'مكانها', value: guide ? (guide[cur] ?? '') : 'شوف الملاحظة تحت' },
            ]} />
            <div className="mu-row">
                <button type="button" className="file-button" data-variant="secondary" disabled={step === 0} onClick={() => setStep(Math.max(0, step - 1))}>السابقة</button>
                <button type="button" className="file-button" data-variant="primary" disabled={step >= song.notes.length - 1} onClick={() => setStep(Math.min(song.notes.length - 1, step + 1))}>التالية</button>
                <button type="button" className="file-button" data-variant="ghost" onClick={() => setStep(0)}>من الأول</button>
            </div>
            <div className="mu-row">
                <button type="button" className="file-button" data-variant="secondary" onClick={() => setSound(tone(midiToFreq(noteMidi(cur)), 0, 0.8))}>اسمع النغمة دي</button>
                <button type="button" className="file-button" data-variant="secondary" onClick={() => setSound(playMidiSeq(song.notes.map((n) => ({ midi: noteMidi(n) })), 0.5))}>اسمع اللحن كله</button>
            </div>
            <SoundNote ok={sound} />
            {!guide && <Callout title="ملاحظة عن الآلة دي" tone="note">
                {inst === 'oud' ? 'العود بدون دساتين، فمكان الصباع بيتظبط بالودن. هنا الأسماء بس، من غير مواضع.' : 'مكان الصباع على الناي بيختلف حسب حجم الناي والدرجة. هنا الأسماء بس، من غير مواضع.'}
            </Callout>}
        </Group>
        <Group label="الجدول" heading="٤. كل نغمة في اللحن">
            <Rows>
                {sortedUniq.map((n, i) => <Row key={n} number={i + 1} name={`${solfege[n]} (${n.replace(/\d/, '')})`} detail={guide ? guide[n] : 'الاسم بس لهذه الآلة'} />)}
            </Rows>
        </Group>
        <Group label="نوتتك" heading="٥. نوتة من عندك">
            <Callout title="تحليل صور النوتة مش متاح في الصفحة دي" tone="warning">
                الصفحة دي ثابتة، مفيهاش ذكاء اصطناعي ولا رفع صور. الألحان والنغمات اللي فيها جاهزة من قبل.
            </Callout>
        </Group>
    </>;
}
