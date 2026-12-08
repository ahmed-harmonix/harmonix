import React from 'react';
import { ChoiceRow, Group, Paragraph, Caption, Slider, CopyButton, Callout } from '@instinct/files';
import { useApp } from './Store';

export function PracticeSheet() {
    const { t, lang, data } = useApp();
    const [inst, setInst] = React.useState('piano');
    const [level, setLevel] = React.useState('beg');
    const [bpm, setBpm] = React.useState(70);
    const [total, setTotal] = React.useState(30);
    const names: Record<string, [string, string]> = { piano: ['بيانو', 'Piano'], guitar: ['جيتار', 'Guitar'], violin: ['كمان', 'Violin'], oud: ['عود', 'Oud'], nay: ['ناي', 'Nay'] };
    const scale = level === 'beg' ? t('سلم دو الكبير (C)', 'C major scale') : t('سلم صول الكبير (G) وسلم لا الصغير (Am)', 'G major and A minor scales');
    const warm = Math.round(total * 0.2), tech = Math.round(total * 0.3), piece = Math.round(total * 0.3), ear = Math.round(total * 0.1), rest = total - warm - tech - piece - ear;
    const L = lang === 'ar' ? 0 : 1;
    const goals = data.plan.map((p, i) => (p ? `${['السبت', 'الأحد', 'الإثنين', 'التلات', 'الأربع', 'الخميس', 'الجمعة'][i]}: ${p}` : '')).filter(Boolean);
    const lines = [
        `🎵 ${t('ورقة تمرين', 'Practice sheet')} - ${names[inst][L]}`,
        `${t('المستوى', 'Level')}: ${level === 'beg' ? t('مبتدئ', 'Beginner') : t('متوسط', 'Intermediate')}  |  ${t('الوقت', 'Time')}: ${total} ${t('دقيقة', 'min')}  |  ${t('المترونوم', 'Metronome')}: ${bpm} BPM`,
        '',
        `☐ ${warm} ${t('دقايق: إحماء', 'min: warm-up')} - ${scale}, ${t('ببطء وبنفس السرعة', 'slow and even')}`,
        `☐ ${tech} ${t('دقايق: تكنيك', 'min: technique')} - ${t('تمرين واحد على أصعب حتة، مرات قليلة وبتركيز', 'one exercise on your hardest spot, a few focused repeats')}`,
        `☐ ${piece} ${t('دقايق: المقطوعة', 'min: piece')} - ${t('اللحن الحالي، حتة حتة', 'your current piece, section by section')}`,
        `☐ ${ear} ${t('دقايق: تدريب الأذن', 'min: ear training')} - ${t('3 أسئلة من قسم تدريب الأذن', '3 questions from the Ear training section')}`,
        ...(rest > 0 ? [`☐ ${rest} ${t('دقايق: عزف حر', 'min: free play')}`] : []),
        '',
        t('الأسبوع:', 'Week:'),
        ...[['السبت', 'Sat'], ['الأحد', 'Sun'], ['الإثنين', 'Mon'], ['التلات', 'Tue'], ['الأربع', 'Wed'], ['الخميس', 'Thu'], ['الجمعة', 'Fri']].map((d) => `☐ ${d[L]}`),
        ...(goals.length ? ['', t('أهدافي:', 'My goals:'), ...goals.map((g) => `• ${g}`)] : []),
    ];
    const text = lines.join('\n');
    return <Group label={t('أنا', 'Me')} heading={t('ورقة تمرين', 'Practice sheet')}>
        <Paragraph>{t('بتجهّز ورقة تمرين على مقاسك. الطباعة وحفظ PDF مش بتشتغل من الصفحة دي، فالورقة بتتعرض هنا وتقدر تنسخها كنص وتحطها في ملاحظاتك أو ترسلها، أو تاخد لها سكرين شوت.', 'This builds a practice sheet for you. Printing and saving as PDF do not work from this page, so the sheet is shown here and you can copy it as text into your notes or send it, or take a screenshot.')}</Paragraph>
        <ChoiceRow label={t('الآلة', 'Instrument')} options={Object.keys(names).map((k) => ({ value: k, label: names[k][L] }))} value={inst} onChange={(v: string) => setInst(v)} />
        <ChoiceRow label={t('المستوى', 'Level')} options={[{ value: 'beg', label: t('مبتدئ', 'Beginner') }, { value: 'mid', label: t('متوسط', 'Intermediate') }]} value={level} onChange={(v: string) => setLevel(v)} />
        <Slider label={t('مدة التمرين (دقيقة)', 'Session length (min)')} min={15} max={90} value={total} onChange={(v: number | string) => setTotal(Number(v))} describe={(v: number) => `${v} ${t('دقيقة', 'min')}`} />
        <Slider label={t('سرعة المترونوم', 'Metronome speed')} min={40} max={160} value={bpm} onChange={(v: number | string) => setBpm(Number(v))} describe={(v: number) => `${v} BPM`} />
        <div className="mu-sheet" dir={lang === 'ar' ? 'rtl' : 'ltr'}>{lines.map((l, i) => <div key={i} className={i === 0 ? 'mu-sheet-title' : ''}>{l || '\u00a0'}</div>)}</div>
        <div className="mu-row"><CopyButton text={text} label={t('انسخ الورقة كنص', 'Copy the sheet as text')} variant="primary" /></div>
        <Callout title={t('ملحوظة', 'Note')} tone="note">{t('تقسيم الوقت (إحماء، تكنيك، مقطوعة، أذن) اقتراح عام مني، مش من مصدر.', 'The time split (warm-up, technique, piece, ear) is my own general suggestion, not from a source.')}</Callout>
        <Caption>{t('الأهداف من جدولك الأسبوعي بتظهر هنا لو كتبتها.', 'Goals from your weekly planner appear here if you wrote any.')}</Caption>
    </Group>;
}
