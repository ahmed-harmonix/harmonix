import React from 'react';
import { Callout, ChoiceRow, Group, Paragraph, Caption, CopyButton } from '@instinct/files';
import { allIntervals, intervalName, letters, semis, sol } from './Quiz';
import { StaffAny } from './Clef';
import { posLetter } from './Music';
import { terms } from './Theory';
import { midiToFreq, playMidiSeq } from './Audio';
import { SoundNote } from './Sound';
import { SITE_URL, useApp } from './Store';

function hash(s: string) { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
function rng(seed: number) { let a = seed; return () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const dstr = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

type DQ =
    | { k: 'note'; pos: number; clef: 'treble' | 'bass'; ans: string }
    | { k: 'interval'; lo: number; hi: number; d: number; ans: string }
    | { k: 'term'; term: number; opts: number[]; ans: number }
    | { k: 'ear'; root: number; s: number; ans: string };

export function makeDaily(date: string): DQ[] {
    const r = rng(hash('music-' + date));
    const ri = (a: number, b: number) => a + Math.floor(r() * (b - a + 1));
    const qs: DQ[] = [];
    for (let i = 0; i < 2; i++) { const pos = ri(-2, 9); const clef: 'treble' | 'bass' = r() < 0.5 ? 'treble' : 'bass'; qs.push({ k: 'note', pos, clef, ans: posLetter(clef, pos) }); }
    for (;;) {
        const lo = ri(0, 6), d = ri(1, 7), hi = lo + d;
        const name = intervalName(d, semis(hi) - semis(lo));
        if (name) { qs.push({ k: 'interval', lo: lo % 7, hi: hi % 7, d, ans: name }); break; }
    }
    const term = ri(0, terms.length - 1);
    const opts = [term];
    while (opts.length < 4) { const o = ri(0, terms.length - 1); if (!opts.includes(o) && terms[o].a !== terms[term].a) opts.push(o); }
    for (let i = opts.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [opts[i], opts[j]] = [opts[j], opts[i]]; }
    qs.push({ k: 'term', term, opts, ans: term });
    const s = ri(1, 9) * (r() < 0.5 ? 1 : -1);
    qs.push({ k: 'ear', root: ri(55, 70), s, ans: s > 0 ? 'up' : 'down' });
    return qs;
}

export function Daily() {
    const { t, data, set, rec } = useApp();
    const today = dstr(new Date());
    const qs = React.useMemo(() => makeDaily(today), [today]);
    const already = data.daily.last === today;
    const [step, setStep] = React.useState(0);
    const [answers, setAnswers] = React.useState<string[]>([]);
    const [picked, setPicked] = React.useState<string | null>(null);
    const [heard, setHeard] = React.useState(false);
    const [snd, setSnd] = React.useState<boolean | null>(null);
    const [practice, setPractice] = React.useState(false);
    const finished = step >= qs.length;
    const correct = (q: DQ, a: string) => String(q.ans) === a;
    const score = answers.filter((a, i) => correct(qs[i], a)).length;
    const q = qs[Math.min(step, qs.length - 1)];
    const pick = (v: string) => {
        if (picked || (q.k === 'ear' && !heard)) return;
        setPicked(v);
        rec('daily', correct(q, v));
    };
    const next = () => {
        const na = [...answers, picked as string];
        setAnswers(na);
        setPicked(null);
        setHeard(false);
        const ns = step + 1;
        setStep(ns);
        if (ns >= qs.length && !already && !practice) {
            const sc = na.filter((a, i) => correct(qs[i], a)).length;
            const y = new Date(); y.setDate(y.getDate() - 1);
            const streak = data.daily.last === dstr(y) ? data.daily.streak + 1 : 1;
            set({ daily: { last: today, score: sc, streak } });
        }
    };
    const restart = () => { setStep(0); setAnswers([]); setPicked(null); setHeard(false); setPractice(true); };
    const shown = already && !practice && step === 0 ? data.daily.score : score;
    const shareText = t(`🎵 تحدي النهاردة (${today}): ${shown}/5${data.daily.streak > 1 ? ` · ${data.daily.streak} أيام ورا بعض` : ''}. جرّب انت كمان: ${SITE_URL}`, `🎵 Today's challenge (${today}): ${shown}/5${data.daily.streak > 1 ? ` · ${data.daily.streak}-day streak` : ''}. Try it: ${SITE_URL}`);
    const play = () => { setSnd(q.k === 'ear' ? playMidiSeq([{ midi: q.root }, { midi: q.root + q.s }], 0.8) : null); setHeard(true); };
    const options = q.k === 'note' ? letters.map((l, i) => ({ value: l, label: `${sol[i]} (${l})` }))
        : q.k === 'interval' ? allIntervals.map((n) => ({ value: n, label: n }))
            : q.k === 'term' ? q.opts.map((o) => ({ value: String(o), label: terms[o].a }))
                : [{ value: 'up', label: t('التانية أعلى', 'Second is higher') }, { value: 'down', label: t('التانية أوطى', 'Second is lower') }];
    const lab = (v: string) => options.find((o) => o.value === v)?.label ?? v;
    if (already && !practice && step === 0) {
        return <Group label={t('تحدي اليوم', 'Daily challenge')} heading={t('خلصت تحدي النهاردة ✓', "Today's challenge is done ✓")}>
            <div className="mu-card" dir={t('rtl', 'ltr')}><div className="mu-card-term">{data.daily.score} / 5</div><div className="mu-card-hint">{t(`سلسلة: ${data.daily.streak} يوم. تحدي جديد بكرة.`, `Streak: ${data.daily.streak} day(s). A new challenge tomorrow.`)}</div></div>
            <div className="mu-row">
                <CopyButton text={shareText} label={t('انسخ النتيجة للمشاركة', 'Copy result to share')} variant="primary" />
                <button type="button" className="file-button" data-variant="secondary" onClick={restart}>{t('العب تاني للتدريب (مش بيتحسب)', 'Play again for practice (not counted)')}</button>
            </div>
        </Group>;
    }
    return <Group label={t('تحدي اليوم', 'Daily challenge')} heading={t('تحدي يومي: 5 أسئلة', 'Daily challenge: 5 questions')}>
        <Paragraph>{t('نفس الأسئلة لكل الناس النهاردة، فتقدر تقارن نتيجتك مع صحابك. تحدي جديد كل يوم.', 'Everyone gets the same questions today, so you can compare scores with friends. A new one every day.')} {practice ? t('(وضع التدريب، مش بيتسجل)', '(practice mode, not recorded)') : ''}</Paragraph>
        {!finished && <>
            <Caption>{t(`السؤال ${step + 1} من 5`, `Question ${step + 1} of 5`)}</Caption>
            {q.k === 'note' && <><Paragraph>{q.clef === 'bass' ? t('النغمة دي (مفتاح فا) اسمها إيه؟', 'What is this note (bass clef)?') : t('النغمة دي (مفتاح صول) اسمها إيه؟', 'What is this note (treble clef)?')}</Paragraph><StaffAny pos={q.pos} clef={q.clef} /></>}
            {q.k === 'interval' && <Paragraph>{t('الفاصلة من', 'The interval from')} <bdi>{sol[q.lo]} ({letters[q.lo]})</bdi> {t('لفوق لحد', 'up to')} <bdi>{sol[q.hi]} ({letters[q.hi]})</bdi>{q.d === 7 ? t(' (الأوكتاف)', ' (the octave)') : ''}{t(' إيه؟', '?')}</Paragraph>}
            {q.k === 'term' && <Paragraph>{t('معنى المصطلح', 'Meaning of the term')} <bdi dir="ltr"><b>{terms[q.term].t}</b></bdi> {t('إيه؟', '?')}</Paragraph>}
            {q.k === 'ear' && <><Paragraph>{t('اسمع النغمتين. التانية أعلى ولا أوطى؟', 'Listen to the two notes. Is the second higher or lower?')}</Paragraph>
                <div className="mu-row"><button type="button" className="file-button" data-variant="primary" onClick={play}>{heard ? t('اسمع تاني', 'Listen again') : t('اسمع', 'Listen')}</button></div><SoundNote ok={snd} /></>}
            <ChoiceRow label={t('إجابتك', 'Your answer')} options={options} value={picked ?? ''} onChange={(v: string) => pick(v)} />
            {picked && <Callout title={correct(q, picked) ? t('صح', 'Correct') : t('غلط', 'Wrong')} tone="note">{correct(q, picked) ? lab(picked) : t('الإجابة الصح: ', 'Correct answer: ') + lab(String(q.ans))}</Callout>}
            <div className="mu-row"><button type="button" className="file-button" data-variant="primary" disabled={!picked} onClick={next}>{step === 4 ? t('شوف النتيجة', 'See result') : t('السؤال اللي بعده', 'Next question')}</button></div>
        </>}
        {finished && <>
            <div className="mu-card" dir={t('rtl', 'ltr')}><div className="mu-card-term">{score} / 5</div><div className="mu-card-hint">{practice ? t('تدريب', 'Practice') : t(`سلسلة: ${data.daily.streak} يوم`, `Streak: ${data.daily.streak} day(s)`)}</div></div>
            <div className="mu-row">
                <CopyButton text={shareText} label={t('انسخ النتيجة للمشاركة', 'Copy result to share')} variant="primary" />
                <button type="button" className="file-button" data-variant="secondary" onClick={restart}>{t('العب تاني للتدريب', 'Play again for practice')}</button>
            </div>
        </>}
    </Group>;
}
