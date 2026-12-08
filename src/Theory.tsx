import React from 'react';
import { Callout, ChoiceRow, Facts, Group, Paragraph, Row, Rows, Caption, Slider, TextField, TextLink } from '@instinct/files';
import { letters, sol } from './Quiz';
import { BASE, click, playMidiSeq } from './Audio';
import { SoundNote } from './Sound';

const sharpsOrder = ['F', 'C', 'G', 'D', 'A', 'E', 'B'];
const flatsOrder = ['B', 'E', 'A', 'D', 'G', 'C', 'F'];

// tonic letter, accidental of tonic, signed count of accidentals (+ sharps, - flats)
const majorKeys = [
    { id: 'C', letter: 'C', acc: '', n: 0 }, { id: 'G', letter: 'G', acc: '', n: 1 }, { id: 'D', letter: 'D', acc: '', n: 2 },
    { id: 'A', letter: 'A', acc: '', n: 3 }, { id: 'E', letter: 'E', acc: '', n: 4 }, { id: 'B', letter: 'B', acc: '', n: 5 },
    { id: 'F♯', letter: 'F', acc: '♯', n: 6 }, { id: 'F', letter: 'F', acc: '', n: -1 }, { id: 'B♭', letter: 'B', acc: '♭', n: -2 },
    { id: 'E♭', letter: 'E', acc: '♭', n: -3 }, { id: 'A♭', letter: 'A', acc: '♭', n: -4 }, { id: 'D♭', letter: 'D', acc: '♭', n: -5 },
    { id: 'G♭', letter: 'G', acc: '♭', n: -6 },
];

function accOf(letter: string, n: number): string {
    if (n > 0 && sharpsOrder.slice(0, n).includes(letter)) return '♯';
    if (n < 0 && flatsOrder.slice(0, -n).includes(letter)) return '♭';
    return '';
}
function arabic(letter: string, acc: string) {
    return `${sol[letters.indexOf(letter)]}${acc === '♯' ? ' دييز' : acc === '♭' ? ' بيمول' : ''}`;
}

export function Scales() {
    const [key, setKey] = React.useState('C');
    const [mode, setMode] = React.useState('major');
    const k = majorKeys.find((x) => x.id === key)!;
    const start = letters.indexOf(k.letter);
    const majorNotes = [0, 1, 2, 3, 4, 5, 6].map((i) => { const l = letters[(start + i) % 7]; return { l, a: accOf(l, k.n) }; });
    const notes = mode === 'major' ? majorNotes : [...majorNotes.slice(5), ...majorNotes.slice(0, 5)];
    const tonic = notes[0];
    const sigList = k.n > 0 ? sharpsOrder.slice(0, k.n).map((l) => `${l}♯`) : k.n < 0 ? flatsOrder.slice(0, -k.n).map((l) => `${l}♭`) : [];
    const sigText = k.n === 0 ? 'مفيش دييز ولا بيمول' : `${Math.abs(k.n)} ${k.n > 0 ? 'دييز' : 'بيمول'}: ${sigList.join(' ')}`;
    const pattern = mode === 'major' ? 'تون، تون، نص تون، تون، تون، تون، نص تون' : 'تون، نص تون، تون، تون، نص تون، تون، تون';
    const label = (n: { l: string; a: string }) => `${n.l}${n.a}`;
    const [sound, setSound] = React.useState<boolean | null>(null);
    const playScale = () => {
        const seq: Array<{ midi: number }> = [];
        let oct = 4;
        let prev = -1;
        [...notes, tonic].forEach((n, i) => {
            const li = letters.indexOf(n.l);
            if (i > 0 && li < prev) oct += 1;
            prev = li;
            seq.push({ midi: 12 * (oct + 1) + BASE[li] + (n.a === '♯' ? 1 : n.a === '♭' ? -1 : 0) });
        });
        setSound(playMidiSeq(seq, 0.45));
    };
    return <Group label="النظرية" heading="السلالم وعلامات التحويل">
        <ChoiceRow label="النوع" options={[{ value: 'major', label: 'سلم كبير' }, { value: 'minor', label: 'سلم صغير طبيعي' }]} value={mode} onChange={(v: string) => setMode(v)} />
        <ChoiceRow label="السلم الكبير اللي بتختاره (والصغير النسيب بتاعه)" options={majorKeys.map((x) => ({ value: x.id, label: x.id }))} value={key} onChange={(v: string) => setKey(v)} />
        <Facts items={[
            { label: 'السلم', value: `${label(tonic)} ${mode === 'major' ? 'كبير' : 'صغير'}` },
            { label: 'العلامات في الإشارة', value: sigText },
            { label: 'ترتيب الأبعاد', value: pattern },
        ]} />
        <Paragraph><bdi>{notes.map(label).join(' ')} {label(tonic)}</bdi></Paragraph>
        <Paragraph>{[...notes, tonic].map((n) => arabic(n.l, n.a)).join(' - ')}</Paragraph>
        <div className="mu-row">
            <button type="button" className="file-button" data-variant="secondary" onClick={playScale}>اسمع السلم</button>
        </div>
        <SoundNote ok={sound} />
        <Caption>السلم الصغير هنا هو النسيب (relative) للسلم الكبير اللي فوق: بيبدأ من الدرجة السادسة منه وإشارته نفسها. الدييز يرفع النغمة نص تون، والبيمول ينزلها نص تون.</Caption>
    </Group>;
}

const values = [
    { name: 'دائرة (whole note)', beats: '4 أرباع' },
    { name: 'بيضاء (half note)', beats: '2 أرباع' },
    { name: 'سوداء (quarter note)', beats: 'ربع واحد' },
    { name: 'ني (eighth note)', beats: 'نص ربع' },
    { name: 'سيمي كروما (sixteenth note)', beats: 'ربع الربع' },
];

const meters = [
    { id: '4/4', beats: 4, strong: [0, 2], text: '4 نبضات في الميزان، كل نبضة سوداء. النبضة 1 أقوى نبضة، والنبضة 3 قوية شوية.' },
    { id: '3/4', beats: 3, strong: [0], text: '3 نبضات في الميزان، كل نبضة سوداء. النبضة 1 هي القوية، زي الفالس.' },
    { id: '2/4', beats: 2, strong: [0], text: 'نبضتين في الميزان، كل نبضة سوداء. النبضة 1 قوية.' },
    { id: '6/8', beats: 6, strong: [0, 3], text: '6 نبضات في الميزان، كل نبضة نِي. بتتحس كمجموعتين من 3: النبضة 1 قوية والنبضة 4 قوية شوية.' },
];

export function Rhythm() {
    const [m, setM] = React.useState('4/4');
    const meter = meters.find((x) => x.id === m)!;
    return <Group label="النظرية" heading="الإيقاعات والموازين">
        <ChoiceRow label="الميزان" options={meters.map((x) => ({ value: x.id, label: x.id }))} value={m} onChange={(v: string) => setM(v)} />
        <div className="mu-beats" dir="ltr">
            {Array.from({ length: meter.beats }, (_, i) => <span key={i} className={meter.strong.includes(i) ? 'mu-beat mu-strong' : 'mu-beat'}>{i + 1}</span>)}
        </div>
        <Paragraph>{meter.text}</Paragraph>
        <Caption>الرقم اللي فوق في الميزان هو عدد النبضات، واللي تحت هو نوع النوتة اللي بتساوي نبضة (4 = سوداء، 8 = ني).</Caption>
        <Rows>
            {values.map((v, i) => <Row key={v.name} number={i + 1} name={v.name} detail="بالنسبة للسوداء" value={v.beats} />)}
        </Rows>
        <Caption>النقطة بعد النوتة بتزود نص قيمتها. مثال: بيضاء منقوطة = 3 أرباع.</Caption>
    </Group>;
}

export const terms = [
    { t: 'Allegro', a: 'سريع ومبهج' }, { t: 'Andante', a: 'بسرعة المشي، هادي' }, { t: 'Adagio', a: 'بطيء' },
    { t: 'Largo', a: 'بطيء جدًا وعريض' }, { t: 'Presto', a: 'سريع جدًا' }, { t: 'Moderato', a: 'متوسط السرعة' },
    { t: 'Piano (p)', a: 'بصوت هادي' }, { t: 'Forte (f)', a: 'بصوت عالي' }, { t: 'Pianissimo (pp)', a: 'هادي جدًا' },
    { t: 'Fortissimo (ff)', a: 'عالي جدًا' }, { t: 'Mezzo piano (mp)', a: 'نص هادي' }, { t: 'Mezzo forte (mf)', a: 'نص عالي' },
    { t: 'Crescendo', a: 'زيادة الصوت بالتدريج' }, { t: 'Diminuendo', a: 'نقص الصوت بالتدريج' },
    { t: 'Legato', a: 'نغمات متصلة وسلسة' }, { t: 'Staccato', a: 'نغمات قصيرة ومنفصلة' },
    { t: 'Ritardando (rit.)', a: 'إبطاء السرعة بالتدريج' }, { t: 'Accelerando', a: 'زيادة السرعة بالتدريج' },
    { t: 'A tempo', a: 'ارجع للسرعة الأصلية' }, { t: 'Fermata', a: 'أطّل النغمة أكتر من قيمتها' },
    { t: 'Dolce', a: 'بحنية وعذوبة' }, { t: 'Cantabile', a: 'بأسلوب الغنا' }, { t: 'Rubato', a: 'سرعة مرنة، تاخد وتدي بحرية' },
    { t: 'Da capo (D.C.)', a: 'ارجع للأول' }, { t: 'Fine', a: 'النهاية' }, { t: 'Sforzando (sfz)', a: 'نبرة قوية مفاجئة' },
    { t: 'Tempo', a: 'سرعة المقطوعة' }, { t: 'Octave', a: 'ثمانية: نفس النغمة بعد 8 درجات' },
];

export function Glossary() {
    const [q, setQ] = React.useState('');
    const f = terms.filter((x) => (x.t + ' ' + x.a).toLowerCase().includes(q.trim().toLowerCase()));
    return <Group label="مرجع" heading="مصطلحات موسيقية">
        <TextField label="دوّر على مصطلح" value={q} onChange={(v: string) => setQ(v)} />
        {f.length === 0 ? <Paragraph>مفيش مصطلح بالاسم ده هنا.</Paragraph> : <Rows>{f.map((x) => <Row key={x.t} name={x.t} detail={x.a} />)}</Rows>}
        <Caption>{f.length} من {terms.length} مصطلح</Caption>
    </Group>;
}

// midi, cents offset (half-flat = -50 cents), approximate 24-step quarter-tone
const maqamAudio: Record<string, Array<{ midi: number; cents?: number }>> = {
    rast: [60, 62, { midi: 64, cents: -50 }, 65, 67, 69, { midi: 71, cents: -50 }, 72].map((x) => typeof x === 'number' ? { midi: x } : x),
    bayati: [62, { midi: 64, cents: -50 }, 65, 67, 69, 70, 72, 74].map((x) => typeof x === 'number' ? { midi: x } : x),
    hijaz: [62, 63, 66, 67, 69, 70, 72, 74].map((x) => ({ midi: x })),
    kurd: [62, 63, 65, 67, 69, 70, 72, 74].map((x) => ({ midi: x })),
    saba: [{ midi: 62 }, { midi: 64, cents: -50 }, { midi: 65 }, { midi: 66 }, { midi: 69 }, { midi: 70 }, { midi: 72 }, { midi: 74 }],
    nahawand: [60, 62, 63, 65, 67, 68, 71, 72].map((x) => ({ midi: x })),
    sikah: [{ midi: 64, cents: -50 }, { midi: 65 }, { midi: 67 }, { midi: 69 }, { midi: 71, cents: -50 }, { midi: 72 }, { midi: 74 }, { midi: 76, cents: -50 }],
    ajam: [60, 62, 64, 65, 67, 69, 71, 72].map((x) => ({ midi: x })),
};

export const maqamat = [
    { id: 'rast', name: 'راست', on: 'دو (C)', notes: 'C D E½♭ F G A B½♭ C', ar: 'دو - ري - مي نص بيمول - فا - صول - لا - سي نص بيمول - دو', note: 'بيتقال إنه المقام الأساسي في الموسيقى الشرقية.' },
    { id: 'bayati', name: 'بياتي', on: 'ري (D)', notes: 'D E½♭ F G A B♭ C D', ar: 'ري - مي نص بيمول - فا - صول - لا - سي بيمول - دو - ري', note: 'طابعه حنين وشجن.' },
    { id: 'hijaz', name: 'حجاز', on: 'ري (D)', notes: 'D E♭ F♯ G A B♭ C D', ar: 'ري - مي بيمول - فا دييز - صول - لا - سي بيمول - دو - ري', note: 'مميز بالمسافة الكبيرة بين الدرجة التانية والتالتة.' },
    { id: 'kurd', name: 'كُرد', on: 'ري (D)', notes: 'D E♭ F G A B♭ C D', ar: 'ري - مي بيمول - فا - صول - لا - سي بيمول - دو - ري', note: 'من غير أرباع تون، وبيتعزف على البيانو عادي.' },
    { id: 'saba', name: 'صبا', on: 'ري (D)', notes: 'D E½♭ F G♭ A B♭ C D', ar: 'ري - مي نص بيمول - فا - صول بيمول - لا - سي بيمول - دو - ري', note: 'طابعه حزين وعميق (حسب مصدر kurdnote).' },
    { id: 'nahawand', name: 'نهاوند', on: 'دو (C)', notes: 'C D E♭ F G A♭ B C', ar: 'دو - ري - مي بيمول - فا - صول - لا بيمول - سي - دو', note: 'من غير أرباع تون، شبه السلم الصغير الغربي. الدرجة السابعة بتتغير في النزول حسب المصدر (سي طبيعي أو بيمول). الأمثلة هنا في الصعود بس.' },
    { id: 'sikah', name: 'سيكا', on: 'مي نص بيمول (E½♭)', notes: 'E½♭ F G A B½♭ C D E½♭', ar: 'مي نص بيمول - فا - صول - لا - سي نص بيمول - دو - ري - مي نص بيمول', note: 'بيبدأ على نغمة فيها ربع تون، فالقرار نفسه نص بيمول.' },
    { id: 'ajam', name: 'عجم', on: 'دو (C)', notes: 'C D E F G A B C', ar: 'دو - ري - مي - فا - صول - لا - سي - دو', note: 'نفس السلم الكبير الغربي. وفي مصادر بيتعزف على سي بيمول (عجم عشيران).' },
];

export function Maqamat() {
    const [id, setId] = React.useState('rast');
    const m = maqamat.find((x) => x.id === id)!;
    const [sound, setSound] = React.useState<boolean | null>(null);
    return <Group label="مقامات" heading="مقامات شرقية">
        <ChoiceRow label="المقام" options={maqamat.map((x) => ({ value: x.id, label: x.name }))} value={id} onChange={(v: string) => setId(v)} />
        <Facts items={[{ label: 'المقام', value: m.name }, { label: 'على نغمة', value: m.on }]} />
        <Paragraph><bdi>{m.notes}</bdi></Paragraph>
        <Paragraph>{m.ar}</Paragraph>
        <Caption>{m.note}</Caption>
        <div className="mu-row">
            <button type="button" className="file-button" data-variant="secondary" onClick={() => setSound(playMidiSeq(maqamAudio[m.id], 0.5))}>اسمع المقام (صعود)</button>
        </div>
        <SoundNote ok={sound} />
        <Caption>الصوت هنا تقريبي: نص بيمول متحسب ربع تون بالظبط، لكن في الغنا والعزف الفعلي مكانه بيختلف حسب المقام والمنطقة.</Caption>
        <Callout title="نص بيمول (½♭)" tone="warning">
            علامة نص بيمول معناها ربع تون: نغمة بين المفتاح الأبيض والأسود في البيانو. البيانو مفيهاش النغمة دي، فبتتعزف على العود والكمان والناي أو بالصوت. مكانها بالظبط بيتغير شوية من مقام لمقام ومن منطقة لمنطقة، فأحسن تتعلمها بالسمع مع مدرس.
        </Callout>
        <Caption>المصادر: <TextLink href="https://kurdnote.com/en/theory/">kurdnote.com/en/theory</TextLink> (راست، بياتي، حجاز، كرد، صبا)، <TextLink href="https://www.turath.org/Resources/MaqamTrans.htm">turath.org (جدول المقامات)</TextLink> (نهاوند، سيكا، عجم)، <TextLink href="https://www.maqamworld.com/en/maqam/sikah.php">maqamworld.com/sikah</TextLink>، <TextLink href="https://worldscalesatlas.com/scales/maqam-nahawand/">worldscalesatlas.com/nahawand</TextLink>، <TextLink href="https://en.wikipedia.org/wiki/Ajam_(maqam)">ويكيبيديا: عجم</TextLink>. المقامات بتختلف حسب المدرسة والمنطقة، وده شكلها المبسط.</Caption>
    </Group>;
}

const ranges = [
    { id: 'piano', name: 'بيانو', facts: [{ label: 'عدد المفاتيح', value: '88 مفتاح' }, { label: 'المدى', value: 'من A0 لـ C8' }, { label: 'تبدأ بإيه', value: 'دو الوسط (C4) بالإبهام اليمين، وسلم دو الكبير بدون علامات' }] },
    { id: 'guitar', name: 'جيتار', facts: [{ label: 'الأوتار', value: '6' }, { label: 'الدوزان العادي (من الأغلظ للأرفع)', value: 'E2 A2 D3 G3 B3 E4' }, { label: 'تبدأ بإيه', value: 'نغمات الأوتار الفاضية، وبعدها الحز 1 و2 و3' }] },
    { id: 'violin', name: 'كمان', facts: [{ label: 'الأوتار', value: '4' }, { label: 'الدوزان (من الأغلظ للأرفع)', value: 'G3 D4 A4 E5' }, { label: 'تبدأ بإيه', value: 'الأوتار الفاضية، وبعدها الصباع 1 و2 و3 على وتر لا' }, { label: 'ملاحظة', value: 'مفيش دساتين، فالسمع هو اللي بيظبط النغمة' }] },
    { id: 'oud', name: 'عود', facts: [{ label: 'الدوزان الشائع', value: 'دو فا لا ري صول دو (من الأغلظ للأرفع)، وبيختلف حسب المدرسة' }, { label: 'الأوتار', value: 'غالبًا 5 أزواج ووتر مفرد' }, { label: 'ملاحظة', value: 'بدون دساتين، فبتتعلم المواضع بالسمع' }] },
    { id: 'nay', name: 'ناي', facts: [{ label: 'الشكل', value: 'قصبة مفتوحة من الطرفين وبتتنفخ من طرفها' }, { label: 'الفتحات', value: '6 فتحات قدام وفتحة للإبهام ورا' }, { label: 'الأحجام', value: 'متعددة، وكل حجم له نغمة أساسية وسلم أصابع بتاعه' }] },
];

export function Ranges() {
    const [id, setId] = React.useState('piano');
    const r = ranges.find((x) => x.id === id)!;
    return <Group label="مرجع" heading="نغمات وبيانات كل آلة">
        <ChoiceRow label="الآلة" options={ranges.map((x) => ({ value: x.id, label: x.name }))} value={id} onChange={(v: string) => setId(v)} />
        <Facts items={r.facts} />
        <Caption>المعلومات دي من معرفتي العامة، مش من مصدر فتحته. الأرقام بتاعة البيانو والجيتار والكمان معروفة. دوزان العود بيختلف.</Caption>
    </Group>;
}

export function Metronome() {
    const [bpm, setBpm] = React.useState(80);
    const [beats, setBeats] = React.useState('4');
    const [on, setOn] = React.useState(false);
    const [beat, setBeat] = React.useState(0);
    const n = Number(beats);
    const [sound, setSound] = React.useState<boolean | null>(null);
    const [mute, setMute] = React.useState('on');
    const beatRef = React.useRef(0);
    const muteRef = React.useRef(mute);
    muteRef.current = mute;
    React.useEffect(() => {
        if (!on) return;
        const fire = () => {
            const b = beatRef.current;
            setBeat(b);
            if (muteRef.current === 'on') setSound(click(b === 0));
            beatRef.current = (b + 1) % n;
        };
        beatRef.current = 0;
        fire();
        const id = window.setInterval(fire, 60000 / bpm);
        return () => window.clearInterval(id);
    }, [on, bpm, n]);
    return <Group label="تدريب" heading="مترونوم (مسطرة إيقاع)">
        <Callout title="صوت وإضاءة" tone="note">كل نبضة بتنور الدايرة وبتعمل نقرة. النبضة الأولى بلون ونقرة أعلى.</Callout>
        <ChoiceRow label="الصوت" options={[{ value: 'on', label: 'شغّال' }, { value: 'off', label: 'مقفول (إضاءة بس)' }]} value={mute} onChange={(v: string) => setMute(v)} />
        <SoundNote ok={sound} />
        <Slider label="السرعة (نبضة في الدقيقة)" min={40} max={208} value={bpm} onChange={(v: number | string) => setBpm(Number(v))} describe={(v: number) => `${v} نبضة في الدقيقة`} />
        <ChoiceRow label="عدد النبضات في الميزان" options={[{ value: '2', label: '2' }, { value: '3', label: '3' }, { value: '4', label: '4' }, { value: '6', label: '6' }]} value={beats} onChange={(v: string) => { setBeats(v); setBeat(0); }} />
        <div className="mu-beats" dir="ltr" aria-live="off">
            {Array.from({ length: n }, (_, i) => <span key={i} className={'mu-beat' + (on && beat === i ? (i === 0 ? ' mu-hit-first' : ' mu-hit') : '')}>{i + 1}</span>)}
        </div>
        <div className="mu-row">
            <button type="button" className="file-button" data-variant="primary" onClick={() => { setOn(!on); }}>{on ? 'وقّف' : 'ابدأ'}</button>
        </div>
    </Group>;
}
