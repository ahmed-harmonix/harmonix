import React from 'react';
import { Callout, Group, Paragraph, Caption } from '@instinct/files';
import { DOCS } from './Doctors';
import { cairoToday, cairoWeekday, dayDiff, useApp } from './Store';

// First-year music education theory exams, term 1, 2026/2027 (read from the official exam timetable image).
// Exam time from the table note: starts 1 PM and ends 3 PM. The hall is not listed.
export const EXAMS: Array<{ date: string; day: string; name: string }> = [
    { date: '2026-12-31', day: 'الخميس', name: 'مدخل إلى العلوم التربوية' },
    { date: '2027-01-03', day: 'الأحد', name: 'المناهج وتنظيماتها' },
    { date: '2027-01-05', day: 'الثلاثاء', name: 'قواعد الموسيقى النظرية (1)' },
    { date: '2027-01-10', day: 'الأحد', name: 'عروض موسيقى' },
    { date: '2027-01-12', day: 'الثلاثاء', name: 'قواعد الموسيقى العربية (1)' },
    { date: '2027-01-14', day: 'الخميس', name: 'تاريخ الموسيقى العالمية' },
    { date: '2027-01-17', day: 'الأحد', name: 'تدريب سمع (1)' },
];
const MONTHS = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];
const dLabel = (d: string) => { const [, m, dd] = d.split('-').map(Number); return `${dd} ${MONTHS[m - 1]}`; };
const plural = (n: number) => (n === 1 ? 'يوم' : n === 2 ? 'يومين' : n <= 10 ? 'أيام' : 'يوم');

export function useNextExam() {
    const [today, setToday] = React.useState(cairoToday());
    React.useEffect(() => { const id = window.setInterval(() => setToday(cairoToday()), 60000); return () => window.clearInterval(id); }, []);
    const upcoming = EXAMS.filter((e) => dayDiff(today, e.date) >= 0);
    const next = upcoming[0];
    return { today, next, left: next ? dayDiff(today, next.date) : -1, count: upcoming.length };
}

export function CountdownCard({ onOpen }: { onOpen?: () => void }) {
    const { t, lang } = useApp();
    const { next, left, count } = useNextExam();
    if (lang === 'en') return null;
    return <div className="mu-cd" role="group" aria-label="عداد الامتحانات">
        <div className="mu-cd-top">⏳ عداد الامتحانات</div>
        {next ? <>
            <div className="mu-cd-num">{left === 0 ? 'النهاردة' : left}</div>
            <div className="mu-cd-unit">{left === 0 ? 'الامتحان الساعة 1 الضهر' : left === 1 ? 'يوم واحد (بكرة)' : plural(left)}{left > 1 ? ' على أول امتحان' : ''}</div>
            <div className="mu-cd-next"><b>{next.name}</b><span>{next.day} {dLabel(next.date)}، 1 الضهر لـ 3 العصر</span></div>
            <div className="mu-cd-foot">باقي {count} من 7 امتحانات</div>
        </> : <div className="mu-cd-unit">امتحانات الترم الأول خلصت. بالتوفيق 🎉</div>}
        {onOpen && <button type="button" className="file-button" data-variant="secondary" onClick={onOpen}>جدول الامتحانات كامل</button>}
    </div>;
}

export function ExamTable() {
    const { t } = useApp();
    const { today, next, left } = useNextExam();
    return <Group label={t('الدراسة', 'Study')} heading={t('جدول الامتحانات وعدّاد الأيام', 'Exam timetable and countdown')}>
        <CountdownCard />
        <Paragraph>امتحانات المواد النظرية للفرقة الأولى، الفصل الدراسي الأول 2026/2027. ميعاد الامتحان من الساعة 1 الضهر لحد 3 العصر (من ملحوظة الجدول).</Paragraph>
        <div className="mu-exams">
            {EXAMS.map((e, i) => {
                const d = dayDiff(today, e.date);
                const isNext = next && next.date === e.date;
                return <div key={e.date} className={'mu-exrow' + (d < 0 ? ' mu-past' : '') + (isNext ? ' mu-nextex' : '')}>
                    <div className="mu-exnum">{i + 1}</div>
                    <div className="mu-exmain"><b>{e.name}</b><span>{e.day} {dLabel(e.date)} {e.date.slice(0, 4)}</span></div>
                    <div className="mu-exleft">{d < 0 ? 'خلص ✓' : d === 0 ? 'النهاردة' : `${d} ${plural(d)}`}</div>
                </div>;
            })}
        </div>
        <Callout title="ملاحظات على الجدول" tone="note">مادة "عروض موسيقى" مكتوبة في الجدول كده، وفي قسم الدكاترة "عروض موسيقية". يوم 21 يناير خانة تربية موسيقية رمادية في الجدول يعني مفيش امتحان ليها. القاعة مش مكتوبة في الصورة، وجزء من ملحوظة الجدول اللي تحت مقطوع في الصورة، فراجع إعلان الكلية. امتحانات العملي مش في الجدول ده.</Callout>
        <Caption>الأيام محسوبة بتوقيت القاهرة. التواريخ من صورة جدول الامتحانات الرسمي، راجعها مع إعلان الكلية قبل الامتحان.</Caption>
    </Group>;
}

const WEEK: Array<[number, string]> = [[6, 'السبت'], [0, 'الأحد'], [1, 'الاثنين'], [2, 'الثلاثاء'], [3, 'الأربعاء'], [4, 'الخميس']];
export function WeekSchedule() {
    const { t } = useApp();
    const [wd, setWd] = React.useState(cairoWeekday());
    React.useEffect(() => { const id = window.setInterval(() => setWd(cairoWeekday()), 60000); return () => window.clearInterval(id); }, []);
    return <Group label={t('الدراسة', 'Study')} heading={t('جدول المحاضرات الأسبوعي', 'Weekly lecture timetable')}>
        <Paragraph>محاضرات الفرقة الأولى، قسم التربية الموسيقية، الفصل الأول 2026/2027. اليوم الحالي متلوّن.</Paragraph>
        <div className="mu-week">
            {WEEK.map(([n, name]) => {
                const items = DOCS.flatMap((d) => d.subs.filter((s) => s.dayN === n).map((s) => ({ ...s, doc: d.name })));
                return <div key={n} className={'mu-wk' + (wd === n ? ' mu-wk-today' : '')}>
                    <div className="mu-wk-day">{name}{wd === n ? ' · النهاردة' : ''}</div>
                    {items.length === 0 ? <div className="mu-wk-none">مفيش محاضرات نظرية في الجدول</div> : items.map((s) => <div key={s.name} className="mu-wk-it"><b>{s.name}</b><span>{s.doc} · {s.place}</span></div>)}
                </div>;
            })}
        </div>
        <Callout title="مش مكتوب هنا" tone="note">أوقات المحاضرات مش واضحة في صورة الجدول فمش مكتوبة. محاضرات العملي (بيانو، إكسليفون، كمان، عود، سمع عملي) مش في الجدول ده لحد ما تبعت أسماء المشرفين وأيامها.</Callout>
    </Group>;
}
