import React from 'react';
import { Group, Paragraph, Caption, Row, Rows } from '@instinct/files';
import { useApp } from './Store';

export const NEWS: Array<{ date: string; ar: string; en: string; items: Array<[string, string]> }> = [
    { date: '2026-12-04', ar: 'أدوات الدراسة', en: 'Study tools', items: [['عدّاد أيام الامتحانات مثبّت في الرئيسية مع جدول الامتحانات كامل', 'Exam countdown pinned on home with the full timetable'], ['جدول المحاضرات الأسبوعي، وبنك أسئلة (نظرية، عربي، تاريخ)', 'Weekly timetable and a question bank'], ['بطاقات للمصطلحات والمقامات والنظرية، ومؤقت بومودورو مع أيام المذاكرة', 'Flashcards decks and a Pomodoro timer with study days'], ['ترانسبوز ومولّد سلالم وأكوردات لأي نغمة، وأعلى نتيجة لكل اختبار', 'Transpose, scale and chord generator, best scores']] },
    { date: '2026-12-04', ar: 'تعلّم قراءة النوتة', en: 'Learn to read notes', items: [['درس للمبتدئين: المدرج والمفتاح وأسماء النغمات والخطوط والفراغات ومدة النوتة والدييز والبيمول، مع نغمات تسمعها', 'Beginner lesson: staff, clef, note names, lines and spaces, durations and sharps/flats, with notes you can hear']] },
    { date: '2026-12-04', ar: 'قسم الدكاترة والمواد', en: 'Doctors and subjects', items: [['قسم جديد بأسماء الدكاترة ومادة كل واحد ومكان المحاضرة، من جدول الفرقة الأولى', 'New section: doctors, their subjects and lecture places from the first-year timetable']] },
    { date: '2026-12-04', ar: 'شكل جديد كليًا', en: 'A whole new look', items: [['تصميم جديد من جوه، مفاتيح صول وفا حقيقية على المدرج، دائرة خامسات صاعدة وهابطة، وكل قسم بيظهر لوحده', 'New interior design, real treble and bass clefs, two-way circle of fifths, each section shows alone']] },
    { date: '2026-12-04', ar: 'تحسينات', en: 'Polish', items: [['بيانو أقرب للحقيقي مع 3 طرق لكتابة المفاتيح، دائرة الخامسات بالنغمات، والتحدي بيوضح المفتاح', 'Realer piano with 3 label modes, solfege circle of fifths, daily challenge shows the clef']] },
    { date: '2026-12-04', ar: 'شكل ملكي وشعار AH', en: 'Royal look and the AH logo', items: [['تصميم فخم بالذهبي وأزرار جديدة', 'Premium gold design and new buttons']] },
    { date: '2026-12-04', ar: '9 مميزات جديدة', en: '9 new features', items: [['امتحان، مفتاح فا، لعبة إيقاع، قياس سرعة، أكوردات، دائرة خامسات، جدول ومؤقت، ورقة تمرين، 4 مقامات', 'Exam, bass clef, rhythm game, tap tempo, chords, circle of fifths, planner and timer, practice sheet, 4 maqamat']] },
    { date: '2026-12-04', ar: 'الموقع اتعمل', en: 'The site launched', items: [['ألحان وسلالم ومقامات ومترونوم وتدريب أذن واختبارات وبطاقات', 'Songs, scales, maqamat, metronome, ear training, quizzes and flashcards']] },
];

export function WhatsNew() {
    const { t, lang } = useApp();
    return <Group label={t('جديد', 'New')} heading={t('إيه الجديد', "What's new")}>
        <Paragraph>{t('هنا بنسجل كل إضافة بتاريخها. مفيش إشعارات بتوصلك، فارجع هنا لما تحب تشوف الجديد.', 'Every addition is logged here with its date. There are no push notifications, so check back here to see what is new.')}</Paragraph>
        {NEWS.map((n, i) => <div key={i} className="mu-news">
            <div className="mu-news-head"><span className="mu-news-date" dir="ltr">{n.date}</span><b>{lang === 'ar' ? n.ar : n.en}</b></div>
            <Rows>{n.items.map((it, j) => <Row key={j} name={lang === 'ar' ? it[0] : it[1]} />)}</Rows>
        </div>)}
        <Caption>{t('التواريخ بتوقيت يوم الإضافة. الصفحة بتتحدث على نفس اللينك.', 'Dates are the day each change was added. The page updates on the same link.')}</Caption>
    </Group>;
}
