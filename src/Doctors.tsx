import React from 'react';
import { Callout, Group, Paragraph, Caption } from '@instinct/files';
import { useApp } from './Store';

type Sub = { name: string; day: string; place: string; dayN: number };
export type Doc = { name: string; subs: Sub[]; check?: string };

// First-year music education timetable, term 1, 2026/2027. Times are not listed (image too blurry to read them reliably).
export const DOCS: Doc[] = [
    { name: 'د/ أشرف رجب', subs: [{ name: 'المناهج وتنظيمها', day: 'الأحد', dayN: 0, place: 'مدرج 10' }] },
    { name: 'د/ مروة عاطف', subs: [{ name: 'تاريخ الموسيقى العالمية', day: 'الأحد', dayN: 0, place: 'قاعة عمار الشريعي' }, { name: 'القضايا المجتمعية', day: 'الأحد', dayN: 0, place: 'قاعة عمار الشريعي' }] },
    { name: 'د/ أحمد قناوي', subs: [{ name: 'قواعد الموسيقى العربية (1)', day: 'الاثنين', dayN: 1, place: 'مدرج 10' }] },
    { name: 'د/ أحمد سعيد', subs: [{ name: 'تدريب سمع (1)', day: 'الاثنين', dayN: 1, place: 'قاعة عمار الشريعي' }] },
    { name: 'د/ سحر برعي', subs: [{ name: 'مدخل إلى العلوم التربوية', day: 'الثلاثاء', dayN: 2, place: 'مدرج 10' }] },
    { name: 'د/ زينب أبو الصفا', subs: [{ name: 'عروض موسيقية', day: 'الثلاثاء', dayN: 2, place: 'مدرج هناء فتحي' }] },
    { name: 'د/ دينا عزت', subs: [{ name: 'قواعد الموسيقى النظرية (1)', day: 'الأربعاء', dayN: 3, place: 'قاعة 402' }] },
];

export function Doctors() {
    const { t } = useApp();
    return <Group label={t('الكلية', 'Faculty')} heading={t('الدكاترة والمواد', 'Doctors and subjects')}>
        <Paragraph>{t('الفرقة الأولى، قسم التربية الموسيقية، الفصل الدراسي الأول 2026/2027. كل دكتور وقدامه المادة بتاعته ومكان المحاضرة.', 'First year, Music Education, term 1 2026/2027. Each doctor with the subject and the lecture place.')}</Paragraph>
        <div className="mu-docs">
            {DOCS.map((d) => <div key={d.name} className="mu-doc">
                <div className="mu-doc-name">{d.name}</div>
                {d.subs.map((s) => <div key={s.name} className="mu-doc-sub"><b>{s.name}</b><span>{s.day} · {s.place}</span></div>)}
                {d.check && <div className="mu-doc-check">⚠️ {d.check}</div>}
            </div>)}
        </div>
        <Callout title={t('محاضرات العملي', 'Practical sessions')} tone="note">{t('بيانو، إكسليفون، كمان، عود، وتدريب سمع عملي: أسماء المشرفين مش مقروءة بوضوح في صورة الجدول، فمش مكتوبة هنا لحد ما تتأكد.', 'Piano, xylophone, violin, oud and practical ear training: the supervisor names are not clear in the timetable image, so they are left out until confirmed.')}</Callout>
        <Caption>{t('الجدول من صورة الجدول الرسمي. الأوقات مش مكتوبة لأنها مش واضحة. لو في اسم غلط ابعتلي على التواصل.', 'Taken from the official timetable image. Times are left out because they are not legible. If a name is wrong, message the developer.')}</Caption>
    </Group>;
}
