import React from 'react';
import { Callout, ChoiceRow, Group, Paragraph, Caption } from '@instinct/files';
import { BASE, midiToFreq, playChord, playMidiSeq, tone } from './Audio';
import { SoundNote } from './Sound';
import { TrebleG } from './Clefs';
import { useApp } from './Store';

export const letters = ['C', 'D', 'E', 'F', 'G', 'A', 'B'];
export const sol = ['دو', 'ري', 'مي', 'فا', 'صول', 'لا', 'سي'];

function randInt(a: number, b: number) { return a + Math.floor(Math.random() * (b - a + 1)); }

// Treble clef staff. pos 0 = bottom line (E4); each step is half a line gap. pos -2 = C4 (ledger line).
export function Staff({ pos }: { pos: number }) {
    const y = (p: number) => 100 - 6 * p;
    return <svg className="mu-staff" viewBox="0 0 280 140" role="img" aria-label="نوتة على المدرج الموسيقي بمفتاح صول" dir="ltr">
        {[0, 2, 4, 6, 8].map((p) => <line key={p} x1="10" x2="270" y1={y(p)} y2={y(p)} stroke="currentColor" strokeWidth="1" />)}
        {pos <= -2 && <line x1="120" x2="160" y1={y(-2)} y2={y(-2)} stroke="currentColor" strokeWidth="1" />}
        <TrebleG gy={88} x={14} spacing={12} />
        <ellipse cx="140" cy={y(pos)} rx="8" ry="6" fill="currentColor" transform={`rotate(-20 140 ${y(pos)})`} />
    </svg>;
}

export function NoteQuiz() {
    const { rec } = useApp();
    const [pos, setPos] = React.useState(2);
    const [picked, setPicked] = React.useState<string | null>(null);
    const [right, setRight] = React.useState(0);
    const [total, setTotal] = React.useState(0);
    const [sound, setSound] = React.useState<boolean | null>(null);
    const d = pos + 2;
    const midi = 60 + BASE[d % 7] + 12 * Math.floor(d / 7);
    const answer = letters[(pos + 2 + 700) % 7];
    const choose = (v: string) => {
        if (picked) return;
        setPicked(v);
        rec('note', v === answer);
        setTotal(total + 1);
        if (v === answer) setRight(right + 1);
    };
    const next = () => { let p = pos; while (p === pos) p = randInt(-2, 9); setPos(p); setPicked(null); };
    return <Group label="اختبار" heading="اختبار قراءة النوت (مفتاح صول)">
        <Paragraph>اختار اسم النغمة اللي على المدرج. المدى من دو تحت المدرج لحد صول فوقه.</Paragraph>
        <Staff pos={pos} />
        <ChoiceRow label="النغمة دي اسمها إيه؟" options={letters.map((l, i) => ({ value: l, label: `${sol[i]} (${l})` }))} value={picked ?? ''} onChange={(v: string) => choose(v)} />
        {picked && <Callout title={picked === answer ? 'صح' : 'غلط'} tone="note">
            {picked === answer ? `النغمة ${sol[letters.indexOf(answer)]} (${answer}).` : `النغمة كانت ${sol[letters.indexOf(answer)]} (${answer}).`}
        </Callout>}
        <div className="mu-row">
            <button type="button" className="file-button" data-variant="primary" disabled={!picked} onClick={next}>نغمة تانية</button>
            <button type="button" className="file-button" data-variant="secondary" onClick={() => setSound(tone(midiToFreq(midi), 0, 0.9))}>اسمع النغمة</button>
            <button type="button" className="file-button" data-variant="ghost" onClick={() => { setRight(0); setTotal(0); setPicked(null); }}>صفّر النتيجة</button>
        </div>
        <SoundNote ok={sound} />
        <Caption>النتيجة: {right} صح من {total}</Caption>
    </Group>;
}

const base = [0, 2, 4, 5, 7, 9, 11];
export const semis = (i: number) => base[i % 7] + 12 * Math.floor(i / 7);
export function intervalName(d: number, s: number): string {
    const t: Record<string, string> = {
        '1-1': 'ثانية صغيرة', '1-2': 'ثانية كبيرة', '2-3': 'تالتة صغيرة', '2-4': 'تالتة كبيرة',
        '3-5': 'رابعة تامة', '3-6': 'رابعة زائدة', '4-6': 'خامسة ناقصة', '4-7': 'خامسة تامة',
        '5-8': 'سادسة صغيرة', '5-9': 'سادسة كبيرة', '6-10': 'سابعة صغيرة', '6-11': 'سابعة كبيرة', '7-12': 'أوكتاف',
    };
    return t[`${d}-${s}`] ?? '';
}
export const allIntervals = ['ثانية صغيرة', 'ثانية كبيرة', 'تالتة صغيرة', 'تالتة كبيرة', 'رابعة تامة', 'رابعة زائدة', 'خامسة ناقصة', 'خامسة تامة', 'سادسة صغيرة', 'سادسة كبيرة', 'سابعة صغيرة', 'سابعة كبيرة', 'أوكتاف'];

function makeQ() {
    for (;;) {
        const lo = randInt(0, 6);
        const d = randInt(1, 7);
        const hi = lo + d;
        const name = intervalName(d, semis(hi) - semis(lo));
        if (name) return { lo: lo % 7, hi: hi % 7, d, name };
    }
}

const IV: Array<[number, string]> = [[1, 'ثانية صغيرة'], [2, 'ثانية كبيرة'], [3, 'تالتة صغيرة'], [4, 'تالتة كبيرة'], [5, 'رابعة تامة'], [6, 'رابعة زائدة'], [7, 'خامسة تامة'], [8, 'سادسة صغيرة'], [9, 'سادسة كبيرة'], [10, 'سابعة صغيرة'], [11, 'سابعة كبيرة'], [12, 'أوكتاف']];
const ivSteps = (n: number) => (n === 1 ? 'نص تون واحد' : n === 2 ? 'تون كامل (نصفين)' : n % 2 === 0 ? `${n / 2} تون` : `${(n - 1) / 2} تون ونص`);

export function IntervalQuiz() {
    const { rec } = useApp();
    const [mode, setMode] = React.useState('ear');
    const [q, setQ] = React.useState({ lo: 0, hi: 4, d: 4, name: 'خامسة تامة' });
    const [eq, setEq] = React.useState(() => ({ root: 55 + Math.floor(Math.random() * 12), n: IV[Math.floor(Math.random() * IV.length)][0] }));
    const [how, setHow] = React.useState('melodic');
    const [heard, setHeard] = React.useState(false);
    const [snd, setSnd] = React.useState<boolean | null>(null);
    const [picked, setPicked] = React.useState<string | null>(null);
    const [right, setRight] = React.useState(0);
    const [total, setTotal] = React.useState(0);
    const answer = mode === 'ear' ? IV.find((x) => x[0] === eq.n)![1] : q.name;
    const play = (root: number, n: number, h = how) => {
        setSnd(h === 'melodic' ? playMidiSeq([{ midi: root }, { midi: root + n }], 0.8) : playChord([root, root + n], 1.4));
        setHeard(true);
    };
    const choose = (v: string) => { if (picked || (mode === 'ear' && !heard)) return; setPicked(v); rec('interval', v === answer); setTotal(total + 1); if (v === answer) setRight(right + 1); };
    const nextQ = () => { setQ(makeQ()); setEq({ root: 55 + Math.floor(Math.random() * 12), n: IV[Math.floor(Math.random() * IV.length)][0] }); setPicked(null); setHeard(false); };
    const sw = (m: string) => { setMode(m); setPicked(null); setHeard(false); };
    const exp = IV.find((x) => x[1] === answer);
    return <Group label="اختبار" heading="الفواصل بين النغمات">
        <Callout title="يعني إيه فاصلة؟" tone="note">الفاصلة (أو البُعد) هي المسافة بين نغمتين. بنقيسها بالأنصاف: أقرب نغمتين على البيانو بينهم نص تون، وكل تون كامل = نصفين. كل مسافة ليها اسم، زي "تالتة كبيرة" (4 أنصاف) و"خامسة تامة" (7 أنصاف).</Callout>
        <ChoiceRow label="طريقة الاختبار" options={[{ value: 'ear', label: 'بالسمع (اسمع وخمّن)' }, { value: 'names', label: 'بالأسماء (نظري)' }]} value={mode} onChange={(v: string) => sw(v)} />
        {mode === 'ear' ? <>
            <Paragraph>اضغط "اسمع" وهتسمع نغمتين، الأولى بعدها التانية الأعلى. خمّن اسم المسافة بينهم.</Paragraph>
            <ChoiceRow label="الصوت" options={[{ value: 'melodic', label: 'ورا بعض' }, { value: 'harmonic', label: 'مع بعض' }]} value={how} onChange={(v: string) => { setHow(v); }} />
            <div className="mu-row"><button type="button" className="file-button" data-variant="primary" onClick={() => play(eq.root, eq.n)}>{heard ? 'اسمع تاني' : 'اسمع'}</button></div>
            <SoundNote ok={snd} />
            {!heard && <Caption>اضغط "اسمع" الأول.</Caption>}
        </> : <>
            <Paragraph>احسب المسافة بالأسماء، على نغمات بدون دييز أو بيمول.</Paragraph>
            <Paragraph>من <bdi>{sol[q.lo]} ({letters[q.lo]})</bdi> لفوق لحد <bdi>{sol[q.hi]} ({letters[q.hi]})</bdi>{q.d === 7 ? ' (الأوكتاف)' : ''}</Paragraph>
        </>}
        <ChoiceRow label="الفاصلة إيه؟" options={(mode === 'ear' ? IV.map((x) => x[1]) : allIntervals).map((n) => ({ value: n, label: n }))} value={picked ?? ''} onChange={(v: string) => choose(v)} />
        {picked && <Callout title={picked === answer ? 'صح' : 'غلط'} tone="note">{picked === answer ? answer : `الإجابة الصح: ${answer}`}{mode === 'ear' && exp ? ` (${exp[0]} ${exp[0] === 1 ? 'نصف' : 'أنصاف'}، يعني ${ivSteps(exp[0])})` : ''}</Callout>}
        {picked && mode === 'ear' && <div className="mu-row"><button type="button" className="file-button" data-variant="secondary" onClick={() => play(eq.root, eq.n, 'melodic')}>اسمعها تاني</button></div>}
        <div className="mu-row">
            <button type="button" className="file-button" data-variant="primary" disabled={!picked} onClick={nextQ}>سؤال تاني</button>
            <button type="button" className="file-button" data-variant="ghost" onClick={() => { setRight(0); setTotal(0); setPicked(null); }}>صفّر النتيجة</button>
        </div>
        <Caption>النتيجة: {right} صح من {total}. الصوت مولّد بسيط من المتصفح.</Caption>
        <Callout title="اسمع كل فاصلة" tone="note">دوس على أي فاصلة تسمعها من دو الوسط. اتعلمها هنا وبعدين جرّب الاختبار.</Callout>
        <div className="mu-row">{IV.map(([n, nm]) => <button key={n} type="button" className="file-button" data-variant="secondary" onClick={() => play(60, n, 'melodic')}>{nm} ({n})</button>)}</div>
        <Caption>الرقم بين القوسين = عدد الأنصاف. الرابعة الزائدة = 3 تونات كاملة.</Caption>
    </Group>;
}
