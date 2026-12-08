import React from 'react';
import { Callout, ChoiceRow, Group, Paragraph, Caption } from '@instinct/files';
import { tone } from './Audio';
import { SoundNote } from './Sound';
import { cairoToday, useApp } from './Store';

const fmt = (s: number) => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
function shiftDay(today: string, back: number): string {
    const [y, m, d] = today.split('-').map(Number);
    const x = new Date(Date.UTC(y, m - 1, d) - back * 86400000);
    return `${x.getUTCFullYear()}-${String(x.getUTCMonth() + 1).padStart(2, '0')}-${String(x.getUTCDate()).padStart(2, '0')}`;
}
const MODES: Record<string, [string, number]> = { focus: ['مذاكرة', 25], short: ['راحة قصيرة', 5], long: ['راحة طويلة', 15] };

export function Pomodoro() {
    const { t, data, set } = useApp();
    const dataRef = React.useRef(data); dataRef.current = data;
    const [mode, setMode] = React.useState('focus');
    const [left, setLeft] = React.useState(25 * 60);
    const [endAt, setEndAt] = React.useState<number | null>(null);
    const [ok, setOk] = React.useState<boolean | null>(null);
    const [msg, setMsg] = React.useState('');
    const today = cairoToday();
    const todayCount = data.pomo[today] ?? 0;
    const markDay = () => { const d = dataRef.current; if (!d.studyDays.includes(today)) set({ studyDays: [...d.studyDays, today].slice(-400) }); };
    React.useEffect(() => {
        if (endAt === null) return;
        const id = window.setInterval(() => {
            const l = Math.max(0, Math.round((endAt - Date.now()) / 1000));
            setLeft(l);
            if (l <= 0) {
                setEndAt(null);
                let g = true; for (let i = 0; i < 3; i++) g = tone(880, i * 0.4, 0.25, 0.4) && g; setOk(g);
                if (mode === 'focus') {
                    const d = dataRef.current; const c = (d.pomo[today] ?? 0) + 1;
                    set({ pomo: { ...d.pomo, [today]: c }, studyDays: d.studyDays.includes(today) ? d.studyDays : [...d.studyDays, today].slice(-400), minutes: (d.minutes || 0) + 25 });
                    const nm = c % 4 === 0 ? 'long' : 'short';
                    setMsg(c % 4 === 0 ? 'خلصت 4 جلسات. خد راحة طويلة 15 دقيقة.' : 'خلصت جلسة مذاكرة. خد راحة 5 دقايق.');
                    setMode(nm); setLeft(MODES[nm][1] * 60);
                } else { setMsg('الراحة خلصت. ارجع للمذاكرة.'); setMode('focus'); setLeft(25 * 60); }
            }
        }, 500);
        return () => window.clearInterval(id);
    }, [endAt, mode]);
    const pick = (m: string) => { setMode(m); setEndAt(null); setLeft(MODES[m][1] * 60); setMsg(''); };
    const toggle = () => { if (endAt === null) { setEndAt(Date.now() + left * 1000); setMsg(''); } else { setLeft(Math.max(0, Math.round((endAt - Date.now()) / 1000))); setEndAt(null); } };
    const sd = new Set(data.studyDays);
    let streak = 0;
    for (let i = sd.has(today) ? 0 : 1; i < 400; i++) { if (sd.has(shiftDay(today, i))) streak++; else break; }
    const strip = Array.from({ length: 14 }, (_, i) => shiftDay(today, 13 - i));
    return <Group label={t('الدراسة', 'Study')} heading={t('مؤقت المذاكرة (بومودورو)', 'Study timer (Pomodoro)')}>
        <Paragraph>ذاكر 25 دقيقة، وبعدها راحة 5 دقايق. كل 4 جلسات خد راحة طويلة 15 دقيقة. كل جلسة مذاكرة كاملة بتتحسب وبتسجّل اليوم كيوم مذاكرة.</Paragraph>
        <ChoiceRow label="النوع" options={Object.entries(MODES).map(([k, v]) => ({ value: k, label: `${v[0]} ${v[1]}` }))} value={mode} onChange={pick} />
        <div className="mu-timer" dir="ltr">{fmt(left)}</div>
        <div className="mu-row">
            <button type="button" className="file-button" data-variant="primary" onClick={toggle}>{endAt !== null ? 'وقّف' : 'ابدأ'}</button>
            <button type="button" className="file-button" data-variant="ghost" onClick={() => pick(mode)}>من الأول</button>
            <button type="button" className="file-button" data-variant={sd.has(today) ? 'primary' : 'secondary'} aria-pressed={sd.has(today)} onClick={() => { if (sd.has(today)) set({ studyDays: data.studyDays.filter((x) => x !== today) }); else markDay(); }}>{sd.has(today) ? 'ذاكرت النهاردة ✓' : 'علّم إني ذاكرت النهاردة'}</button>
        </div>
        {msg && <Callout title="جلسة خلصت 🎉" tone="note">{msg}</Callout>}
        <SoundNote ok={ok} />
        <div className="mu-stats">
            <div><b>{todayCount}</b><span>جلسات النهاردة</span></div>
            <div><b>{streak}</b><span>أيام متتالية</span></div>
            <div><b>{data.studyDays.length}</b><span>إجمالي أيام المذاكرة</span></div>
        </div>
        <div className="mu-strip" dir="ltr" aria-label="آخر 14 يوم">{strip.map((d) => <span key={d} className={'mu-dot' + (sd.has(d) ? ' mu-dot-on' : '') + (d === today ? ' mu-dot-today' : '')} title={d} />)}</div>
        <Caption>آخر 14 يوم (الأخير هو النهاردة بتوقيت القاهرة). المؤقت بيحسب بالساعة فمش بيتأخر لو الصفحة اتأخرت، لكن لو قفلت التاب أو الشاشة مش هتسمع التنبيه.</Caption>
    </Group>;
}
