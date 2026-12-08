import React from 'react';
import { Callout, ChoiceRow, Group, Paragraph, Caption, CopyButton } from '@instinct/files';
import { allIntervals, intervalName, letters, semis, sol } from './Quiz';
import { terms } from './Theory';
import { playMidiSeq } from './Audio';
import { posLetter } from './Music';
import { StaffAny } from './Clef';
import { SoundNote } from './Sound';
import { SITE_URL, useApp } from './Store';

type Q =
    | { k: 'note'; clef: 'treble' | 'bass'; pos: number; ans: string }
    | { k: 'interval'; lo: number; hi: number; d: number; ans: string }
    | { k: 'term'; term: number; opts: number[]; ans: string }
    | { k: 'ear'; root: number; s: number; ans: string };
const ri = (a: number, b: number) => a + Math.floor(Math.random() * (b - a + 1));

function gen(n: number): Q[] {
    const out: Q[] = [];
    for (let i = 0; i < n; i++) {
        const k = ['note', 'note', 'interval', 'term', 'ear'][i % 5];
        if (k === 'note') { const clef = Math.random() < 0.5 ? 'treble' : 'bass'; const pos = ri(-4, 12); out.push({ k: 'note', clef, pos, ans: posLetter(clef, pos) }); }
        else if (k === 'interval') { for (;;) { const lo = ri(0, 6), d = ri(1, 7), hi = lo + d; const nm = intervalName(d, semis(hi) - semis(lo)); if (nm) { out.push({ k: 'interval', lo: lo % 7, hi: hi % 7, d, ans: nm }); break; } } }
        else if (k === 'term') { const term = ri(0, terms.length - 1); const opts = [term]; while (opts.length < 4) { const o = ri(0, terms.length - 1); if (!opts.includes(o) && terms[o].a !== terms[term].a) opts.push(o); } opts.sort(() => Math.random() - 0.5); out.push({ k: 'term', term, opts, ans: String(term) }); }
        else { const s = ri(1, 9) * (Math.random() < 0.5 ? 1 : -1); out.push({ k: 'ear', root: ri(55, 70), s, ans: s > 0 ? 'up' : 'down' }); }
    }
    return out.sort(() => Math.random() - 0.5);
}
const fmt = (s: number) => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;

export function Exam() {
    const { t, rec, data, set } = useApp();
    const [n, setN] = React.useState('10');
    const [mins, setMins] = React.useState('5');
    const [phase, setPhase] = React.useState<'setup' | 'run' | 'done'>('setup');
    const [qs, setQs] = React.useState<Q[]>([]);
    const [step, setStep] = React.useState(0);
    const [ans, setAns] = React.useState<string[]>([]);
    const [sel, setSel] = React.useState<string | null>(null);
    const [left, setLeft] = React.useState(300);
    const [heard, setHeard] = React.useState(false);
    const [snd, setSnd] = React.useState<boolean | null>(null);
    const [timedOut, setTimedOut] = React.useState(false);
    React.useEffect(() => {
        if (phase !== 'run') return;
        const id = window.setInterval(() => setLeft((l) => l - 1), 1000);
        return () => window.clearInterval(id);
    }, [phase]);
    React.useEffect(() => { if (phase === 'run' && left <= 0) finish(selAns(), true); }, [left, phase]);
    const selAns = () => (sel !== null ? [...ans, sel] : ans);
    const finish = (a: string[], to = false) => {
        setAns(a); setTimedOut(to); setPhase('done');
        a.forEach((x, i) => rec('exam', x === qs[i].ans));
        const pc = Math.round((100 * a.filter((x, i) => x === qs[i].ans).length) / qs.length);
        if (pc > (data.bests.exam ?? -1)) set({ bests: { ...data.bests, exam: pc } });
    };
    const start = () => { const q = gen(Number(n)); setQs(q); setStep(0); setAns([]); setSel(null); setHeard(false); setLeft(Number(mins) * 60); setTimedOut(false); setPhase('run'); };
    const q = qs[step];
    const opts = !q ? [] : q.k === 'note' ? letters.map((l, i) => ({ value: l, label: `${sol[i]} (${l})` }))
        : q.k === 'interval' ? allIntervals.map((x) => ({ value: x, label: x }))
            : q.k === 'term' ? q.opts.map((o) => ({ value: String(o), label: terms[o].a }))
                : [{ value: 'up', label: t('التانية أعلى', 'Second is higher') }, { value: 'down', label: t('التانية أوطى', 'Second is lower') }];
    const next = () => { const a = [...ans, sel as string]; if (step + 1 >= qs.length) { finish(a); } else { setAns(a); setStep(step + 1); setSel(null); setHeard(false); } };
    const score = ans.filter((a, i) => a === qs[i]?.ans).length;
    const pct = qs.length ? Math.round((100 * score) / qs.length) : 0;
    const grade = pct >= 90 ? t('ممتاز', 'Excellent') : pct >= 80 ? t('جيد جدًا', 'Very good') : pct >= 65 ? t('جيد', 'Good') : t('محتاج مراجعة', 'Needs review');
    const shareText = t(`🎓 امتحان الموسيقى: ${score}/${qs.length} (${pct}%) - ${grade}. جرّب: ${SITE_URL}`, `🎓 Music exam: ${score}/${qs.length} (${pct}%) - ${grade}. Try it: ${SITE_URL}`);
    return <Group label={t('تدرّب', 'Practice')} heading={t('وضع الامتحان', 'Exam mode')}>
        {phase === 'setup' && <>
            <Paragraph>{t('أسئلة متنوعة (قراءة نوت بمفتاحي صول وفا، فواصل، مصطلحات، سمع) بوقت محدد. مفيش إجابات بتظهر لحد ما تخلص.', 'Mixed questions (reading in treble and bass clef, intervals, terms, ear) against the clock. Answers are only shown at the end.')}</Paragraph>
            <ChoiceRow label={t('عدد الأسئلة', 'Questions')} options={['10', '20'].map((x) => ({ value: x, label: x }))} value={n} onChange={(v: string) => setN(v)} />
            <ChoiceRow label={t('الوقت (دقايق)', 'Time (minutes)')} options={['3', '5', '10', '15'].map((x) => ({ value: x, label: x }))} value={mins} onChange={(v: string) => setMins(v)} />
            <div className="mu-row"><button type="button" className="file-button" data-variant="primary" onClick={start}>{t('ابدأ الامتحان', 'Start the exam')}</button></div>
        </>}
        {phase === 'run' && q && <>
            <Caption>{t(`السؤال ${step + 1} من ${qs.length}`, `Question ${step + 1} of ${qs.length}`)} · <span className="mu-timer-s" dir="ltr">{fmt(Math.max(left, 0))}</span></Caption>
            {q.k === 'note' && <><Paragraph>{q.clef === 'bass' ? t('النغمة دي (مفتاح فا) اسمها إيه؟', 'What is this note (bass clef)?') : t('النغمة دي (مفتاح صول) اسمها إيه؟', 'What is this note (treble clef)?')}</Paragraph><StaffAny pos={q.pos} clef={q.clef} /></>}
            {q.k === 'interval' && <Paragraph>{t('الفاصلة من', 'The interval from')} <bdi>{sol[q.lo]} ({letters[q.lo]})</bdi> {t('لفوق لحد', 'up to')} <bdi>{sol[q.hi]} ({letters[q.hi]})</bdi>{q.d === 7 ? t(' (الأوكتاف)', ' (the octave)') : ''}{t(' إيه؟', '?')}</Paragraph>}
            {q.k === 'term' && <Paragraph>{t('معنى', 'Meaning of')} <bdi dir="ltr"><b>{terms[q.term].t}</b></bdi> {t('إيه؟', '?')}</Paragraph>}
            {q.k === 'ear' && <><Paragraph>{t('اسمع النغمتين. التانية أعلى ولا أوطى؟', 'Listen. Is the second note higher or lower?')}</Paragraph><div className="mu-row"><button type="button" className="file-button" data-variant="secondary" onClick={() => { setSnd(playMidiSeq([{ midi: q.root }, { midi: q.root + q.s }], 0.8)); setHeard(true); }}>{heard ? t('اسمع تاني', 'Again') : t('اسمع', 'Listen')}</button></div><SoundNote ok={snd} /></>}
            <ChoiceRow label={t('إجابتك', 'Your answer')} options={opts} value={sel ?? ''} onChange={(v: string) => setSel(v)} />
            <div className="mu-row"><button type="button" className="file-button" data-variant="primary" disabled={sel === null} onClick={next}>{step + 1 >= qs.length ? t('انهي الامتحان', 'Finish') : t('التالي', 'Next')}</button></div>
        </>}
        {phase === 'done' && <>
            <div className="mu-card" dir={t('rtl', 'ltr')}><div className="mu-card-term">{score} / {qs.length}</div><div className="mu-card-hint">{pct}% · {grade}{timedOut ? t(' (الوقت خلص)', ' (time ran out)') : ''}</div></div>
            {qs.length > ans.length && <Caption>{t(`${qs.length - ans.length} سؤال متجاوبش عليهم وبيتحسبوا غلط.`, `${qs.length - ans.length} unanswered, counted as wrong.`)}</Caption>}
            <Callout title={t('المراجعة', 'Review')} tone="note">{qs.map((x, i) => `${i + 1}. ${ans[i] === undefined ? '–' : ans[i] === x.ans ? '✓' : '✗'}`).join('   ')}</Callout>
            <div className="mu-row">
                <button type="button" className="file-button" data-variant="primary" onClick={() => setPhase('setup')}>{t('امتحان جديد', 'New exam')}</button>
                <CopyButton text={shareText} label={t('انسخ النتيجة', 'Copy result')} variant="secondary" />
            </div>
        </>}
    </Group>;
}
