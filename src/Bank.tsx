import React from 'react';
import { Callout, ChoiceRow, Group, Paragraph, Caption, CopyButton } from '@instinct/files';
import { ARABIC, HISTORY, THEORY, type BQ } from './BankData';
import { SITE_URL, useApp } from './Store';

const SUBJECTS: Array<{ id: string; name: string; rec: string; qs: BQ[]; note: string }> = [
    { id: 'theory', name: 'قواعد الموسيقى النظرية (1)', rec: 'bank-theory', qs: THEORY, note: 'أسئلة أساسيات النظرية العامة (مدرج، مدد، فواصل، سلالم، أكوردات، موازين). مش من كتابك، فتأكد إن منهج الدكتورة بيغطيها.' },
    { id: 'arabic', name: 'قواعد الموسيقى العربية (1)', rec: 'bank-arabic', qs: ARABIC, note: 'من مقامات الموقع ومصادرها (راست، بياتي، حجاز، كرد، صبا، نهاوند، سيكا، عجم) والآلات. مش بالضرورة كل منهج الدكتور، محتاج كتابه.' },
    { id: 'history', name: 'تاريخ الموسيقى العالمية', rec: 'bank-history', qs: HISTORY, note: 'أسئلة معلومات عامة معروفة عن العصور والمؤلفين. منهج الدكتورة أوسع، محتاج كتابها.' },
];
const NEED_BOOKS = ['مدخل إلى العلوم التربوية', 'المناهج وتنظيماتها', 'عروض موسيقى', 'القضايا المجتمعية'];

function shuffle<T>(a: T[]): T[] { const r = [...a]; for (let i = r.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [r[i], r[j]] = [r[j], r[i]]; } return r; }
type Item = { q: string; opts: string[]; ans: string; why: string };
const build = (qs: BQ[], n: number): Item[] => shuffle(qs).slice(0, n).map(([q, a, w, why]) => ({ q, opts: shuffle([a, ...w]), ans: a, why }));

export function Bank() {
    const { t, rec, data, set } = useApp();
    const [sid, setSid] = React.useState('theory');
    const [n, setN] = React.useState('10');
    const [items, setItems] = React.useState<Item[] | null>(null);
    const [step, setStep] = React.useState(0);
    const [sel, setSel] = React.useState<string | null>(null);
    const [checked, setChecked] = React.useState(false);
    const [score, setScore] = React.useState(0);
    const [wrong, setWrong] = React.useState<string[]>([]);
    const sub = SUBJECTS.find((s) => s.id === sid)!;
    const start = () => { setItems(build(sub.qs, n === 'all' ? sub.qs.length : Number(n))); setStep(0); setSel(null); setChecked(false); setScore(0); setWrong([]); };
    const cur = items ? items[step] : null;
    const finished = items !== null && step >= items.length;
    const check = () => {
        if (!cur || sel === null) return;
        const ok = sel === cur.ans;
        setChecked(true); if (ok) setScore(score + 1); else setWrong([...wrong, cur.q]);
        rec(sub.rec, ok);
    };
    const next = () => {
        if (!items) return;
        const last = step + 1 >= items.length;
        setStep(step + 1); setSel(null); setChecked(false);
        if (last) { const pc = Math.round((100 * score) / items.length); if (pc > (data.bests[sub.rec] ?? -1)) set({ bests: { ...data.bests, [sub.rec]: pc } }); }
    };
    const pcFinal = items ? Math.round((100 * score) / items.length) : 0;
    return <Group label={t('الدراسة', 'Study')} heading={t('بنك الأسئلة', 'Question bank')}>
        <ChoiceRow label={t('المادة', 'Subject')} options={SUBJECTS.map((s) => ({ value: s.id, label: s.name }))} value={sid} onChange={(v: string) => { setSid(v); setItems(null); }} />
        {!items && <>
            <Paragraph>{sub.qs.length} سؤال اختيار من متعدد، والتصحيح والشرح بعد كل سؤال. أعلى نتيجة ليك: {data.bests[sub.rec] !== undefined ? `${data.bests[sub.rec]}%` : 'لسه'}.</Paragraph>
            <Callout title="عن المادة دي" tone="note">{sub.note}</Callout>
            <ChoiceRow label={t('عدد الأسئلة', 'Questions')} options={[{ value: '10', label: '10' }, { value: '20', label: '20' }, { value: 'all', label: 'كلها' }]} value={n} onChange={(v: string) => setN(v)} />
            <div className="mu-row"><button type="button" className="file-button" data-variant="primary" onClick={start}>ابدأ</button></div>
            <Callout title="مواد محتاجة كتابك" tone="warning">{NEED_BOOKS.join('، ')}: مش هقدر أكتب أسئلة صح فيها من غير الكتاب أو الملخص. ابعتهم وأعمل لكل مادة بنك أسئلة. وتدريب سمع (1) موجود في قسم "تدريب الأذن".</Callout>
        </>}
        {items && !finished && cur && <>
            <Caption>السؤال {step + 1} من {items.length} · الصح لحد دلوقتي: {score}</Caption>
            <Paragraph><b>{cur.q}</b></Paragraph>
            <div className="mu-opts">{cur.opts.map((o) => {
                const cls = 'mu-opt' + (checked ? (o === cur.ans ? ' mu-opt-ok' : o === sel ? ' mu-opt-no' : '') : o === sel ? ' mu-opt-sel' : '');
                return <button key={o} type="button" className={cls} disabled={checked} onClick={() => setSel(o)}>{o}</button>;
            })}</div>
            {checked && <Callout title={sel === cur.ans ? 'صح ✓' : 'غلط ✗'} tone={sel === cur.ans ? 'note' : 'warning'}>{sel === cur.ans ? '' : `الإجابة الصح: ${cur.ans}. `}{cur.why}</Callout>}
            <div className="mu-row">
                {!checked && <button type="button" className="file-button" data-variant="primary" disabled={sel === null} onClick={check}>تأكيد الإجابة</button>}
                {checked && <button type="button" className="file-button" data-variant="primary" onClick={next}>{step + 1 >= items.length ? 'النتيجة' : 'التالي'}</button>}
            </div>
        </>}
        {finished && items && <>
            <div className="mu-card"><div className="mu-card-term">{score} / {items.length}</div><div className="mu-card-hint">{pcFinal}% · {pcFinal >= 90 ? 'ممتاز' : pcFinal >= 75 ? 'جيد جدًا' : pcFinal >= 60 ? 'جيد' : 'محتاج مراجعة'}</div></div>
            {wrong.length > 0 && <Callout title="راجع الأسئلة دي" tone="note">{wrong.join(' | ')}</Callout>}
            <div className="mu-row">
                <button type="button" className="file-button" data-variant="primary" onClick={start}>جرّب تاني</button>
                <button type="button" className="file-button" data-variant="ghost" onClick={() => setItems(null)}>رجوع</button>
                <CopyButton text={`📝 ${sub.name}: ${score}/${items.length} (${pcFinal}%) على Harmonix ${SITE_URL}`} label="انسخ النتيجة" variant="secondary" />
            </div>
        </>}
    </Group>;
}
