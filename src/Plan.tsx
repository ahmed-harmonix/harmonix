import React from 'react';
import { ChoiceRow, Group, Paragraph, Caption, TextField, Callout } from '@instinct/files';
import { tone } from './Audio';
import { SoundNote } from './Sound';
import { useApp } from './Store';

const DAYS: Array<[string, string]> = [['السبت', 'Saturday'], ['الأحد', 'Sunday'], ['الإثنين', 'Monday'], ['التلات', 'Tuesday'], ['الأربع', 'Wednesday'], ['الخميس', 'Thursday'], ['الجمعة', 'Friday']];
const fmt = (s: number) => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;

export function Planner() {
    const { t, lang, data, set } = useApp();
    const today = (new Date().getDay() + 1) % 7;
    const [mins, setMins] = React.useState('10');
    const [left, setLeft] = React.useState(600);
    const [run, setRun] = React.useState(false);
    const [ok, setOk] = React.useState<boolean | null>(null);
    const [finished, setFinished] = React.useState(false);
    const dataRef = React.useRef(data); dataRef.current = data;
    const minsRef = React.useRef(mins); minsRef.current = mins;
    React.useEffect(() => {
        if (!run) return;
        const id = window.setInterval(() => setLeft((l) => l - 1), 1000);
        return () => window.clearInterval(id);
    }, [run]);
    React.useEffect(() => {
        if (run && left <= 0) {
            setRun(false); setFinished(true);
            let g = true;
            for (let i = 0; i < 3; i++) g = tone(880, i * 0.4, 0.25, 0.4) && g;
            setOk(g);
            set({ minutes: (dataRef.current.minutes || 0) + Number(minsRef.current) });
        }
    }, [left, run]);
    const plan = data.plan, done = data.done;
    return <Group label={t('أنا', 'Me')} heading={t('جدول التمرين الأسبوعي والمؤقت', 'Weekly practice planner and timer')}>
        <Paragraph>{t('اكتب هدفك لكل يوم (مثلًا: سلم دو كبير 10 دقايق)، وعلّم لما تخلص. الأسبوع بيبدأ السبت.', 'Write a goal for each day (for example: C major scale, 10 minutes) and tick it off. The week starts on Saturday.')}</Paragraph>
        {DAYS.map(([ar, en], i) => <div key={i} className={'mu-day' + (i === today ? ' mu-today' : '')}>
            <TextField label={`${lang === 'ar' ? ar : en}${i === today ? t(' (النهاردة)', ' (today)') : ''}`} value={plan[i] ?? ''} onChange={(v: string) => { const p = [...plan]; p[i] = v.slice(0, 80); set({ plan: p }); }} />
            <button type="button" className={'file-button'} data-variant={done[i] ? 'primary' : 'secondary'} aria-pressed={!!done[i]} onClick={() => { const d = [...done]; d[i] = !d[i]; set({ done: d }); }}>{done[i] ? t('خلصت ✓', 'Done ✓') : t('علّم', 'Mark done')}</button>
        </div>)}
        <Caption>{t(`خلصت ${done.filter(Boolean).length} من 7 أيام.`, `${done.filter(Boolean).length} of 7 days done.`)}</Caption>
        <div className="mu-row"><button type="button" className="file-button" data-variant="ghost" onClick={() => set({ plan: Array(7).fill(''), done: Array(7).fill(false) })}>{t('امسح الجدول', 'Clear the plan')}</button></div>
        <Paragraph><b>{t('مؤقت التمرين', 'Practice timer')}</b></Paragraph>
        <ChoiceRow label={t('المدة (دقايق)', 'Minutes')} options={['5', '10', '15', '25', '45'].map((m) => ({ value: m, label: m }))} value={mins} onChange={(v: string) => { setMins(v); setLeft(Number(v) * 60); setRun(false); setFinished(false); }} />
        <div className="mu-timer" dir="ltr">{fmt(Math.max(left, 0))}</div>
        <div className="mu-row">
            <button type="button" className="file-button" data-variant="primary" onClick={() => { if (left <= 0) setLeft(Number(mins) * 60); setFinished(false); setRun(!run); }}>{run ? t('وقّف', 'Pause') : t('ابدأ', 'Start')}</button>
            <button type="button" className="file-button" data-variant="ghost" onClick={() => { setRun(false); setLeft(Number(mins) * 60); setFinished(false); }}>{t('من الأول', 'Reset')}</button>
        </div>
        {finished && <Callout title={t('خلص الوقت 🎉', 'Time is up 🎉')} tone="note">{t('اتسجلت الدقايق في تقدمك.', 'The minutes were added to your progress.')}</Callout>}
        <SoundNote ok={ok} />
        <Caption>{t(`إجمالي دقايق التمرين المسجلة: ${data.minutes || 0}. المؤقت بيعدّ طول ما الصفحة مفتوحة وظاهرة. لو قفلت التاب أو قفلت الشاشة ممكن يتأخر.`, `Total practice minutes logged: ${data.minutes || 0}. The timer counts while the page is open and visible. If the tab is hidden or the screen locks it can fall behind.`)}</Caption>
    </Group>;
}
