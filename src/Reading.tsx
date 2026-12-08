import React from 'react';
import { Callout, ChoiceRow, Group, Paragraph, Caption } from '@instinct/files';
import { BASE, midiToFreq, tone } from './Audio';
import { letters, sol, Staff } from './Quiz';
import { SoundNote } from './Sound';
import { useApp } from './Store';

function Glyph({ kind }: { kind: 'whole' | 'half' | 'quarter' | 'eighth' }) {
    const filled = kind === 'quarter' || kind === 'eighth';
    const stem = kind !== 'whole';
    return <svg viewBox="0 0 60 70" width="60" height="70" aria-hidden="true" dir="ltr">
        <ellipse cx="26" cy="54" rx="11" ry="8" transform="rotate(-20 26 54)" fill={filled ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="3" />
        {stem && <line x1="36" y1="52" x2="36" y2="10" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />}
        {kind === 'eighth' && <path d="M36 10 C40 22 54 24 50 40" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />}
    </svg>;
}

const LESSONS: Array<[string, string]> = [['1', '1. المدرج والمفتاح'], ['2', '2. أسماء النغمات'], ['3', '3. خطوط وفراغات'], ['4', '4. مدة النوتة'], ['5', '5. دييز وبيمول']];
const NOTES = [-2, -1, 0, 1, 2, 3, 4, 5];

export function ReadingLesson() {
    const { t } = useApp();
    const [lesson, setLesson] = React.useState('1');
    const [pos, setPos] = React.useState(-2);
    const [snd, setSnd] = React.useState<boolean | null>(null);
    const d = pos + 2;
    const midi = 60 + BASE[((d % 7) + 7) % 7] + 12 * Math.floor(d / 7);
    const li = ((d % 7) + 7) % 7;
    const play = (p: number) => { setPos(p); const dd = p + 2; setSnd(tone(midiToFreq(60 + BASE[((dd % 7) + 7) % 7] + 12 * Math.floor(dd / 7)), 0, 0.9)); };
    return <Group label={t('اتعلّم', 'Learn')} heading={t('تعلّم قراءة النوتة', 'Learn to read notes')}>
        <Paragraph>{t('الدرس ده للمبتدئين: من الصفر لحد ما تقدر تقرأ نوتة بسيطة. اختار درس واقرا، وبعدين جرّب بنفسك.', 'A beginner lesson: from zero to reading a simple note. Pick a lesson, read it, then try it yourself.')}</Paragraph>
        <ChoiceRow label={t('الدرس', 'Lesson')} options={LESSONS.map(([v, l]) => ({ value: v, label: l }))} value={lesson} onChange={(v: string) => setLesson(v)} />
        {lesson === '1' && <>
            <Callout title="المدرج" tone="note">النوتة بتتكتب على 5 خطوط أفقية اسمها المدرج. بنعدّ الخطوط من تحت لفوق: الأول هو اللي تحت خالص. النوتة ممكن تقعد على خط أو في الفراغ اللي بين خطين.</Callout>
            <Paragraph>العلامة المرسومة في أول المدرج اسمها المفتاح. مفتاح صول (اللي شبه اللفة) بيقول إن الخط التاني من تحت هو نغمة صول. ومنه بنعرف أسماء باقي الخطوط والفراغات. فيه كمان مفتاح فا (للنغمات الغليظة).</Paragraph>
            <Staff pos={2} />
            <Caption>النوتة دي على الخط التاني من تحت: صول.</Caption>
        </>}
        {lesson === '2' && <>
            <Paragraph>فيه 7 أسماء للنغمات وبتتكرر: دو ري مي فا صول لا سي، وبعدها دو تاني. بالحروف: C D E F G A B.</Paragraph>
            <Callout title="دو الوسط" tone="note">النغمة اللي تحت المدرج وعليها خط صغير قصير اسمها دو الوسط (C4). كل ما النوتة تطلع على المدرج، النغمة بتبقى أحدّ.</Callout>
            <Paragraph>جرّب: اختار نغمة وشوف مكانها على المدرج واسمعها.</Paragraph>
            <Staff pos={pos} />
            <ChoiceRow label="النغمة" options={NOTES.map((p) => { const i = ((p + 2) % 7 + 7) % 7; return { value: String(p), label: `${sol[i]} (${letters[i]})` }; })} value={String(pos)} onChange={(v: string) => play(Number(v))} />
            <SoundNote ok={snd} />
            <Caption>النغمة المختارة: {sol[li]} ({letters[li]}).</Caption>
        </>}
        {lesson === '3' && <>
            <Paragraph>الخطوط الخمسة من تحت لفوق بتبقى: مي، صول، سي، ري، فا (E G B D F).</Paragraph>
            <Paragraph>والفراغات الأربعة من تحت لفوق: فا، لا، دو، مي (F A C E). والكلمة "فاكم" بالإنجليزي FACE بتفكّرك بيها.</Paragraph>
            <Callout title="حفظ الخطوط" tone="note">اتحفظ الخطوط الأول: مي صول سي ري فا. أي نوتة بين خطين، هي النغمة اللي بينهم في الترتيب (بين مي وصول هي فا).</Callout>
            <Paragraph>جرّب نغمات الخطوط والفراغات هنا:</Paragraph>
            <Staff pos={pos} />
            <ChoiceRow label="اختار" options={NOTES.map((p) => { const i = ((p + 2) % 7 + 7) % 7; return { value: String(p), label: `${sol[i]}${p >= 0 && p % 2 === 0 ? ' (خط)' : p >= 0 ? ' (فراغ)' : ''}` }; })} value={String(pos)} onChange={(v: string) => play(Number(v))} />
            <SoundNote ok={snd} />
        </>}
        {lesson === '4' && <>
            <Paragraph>شكل النوتة بيقولك تفضل شغالة قد إيه. على إيقاع 4/4 (أربع نبضات في الميزان):</Paragraph>
            <div className="mu-glyphs">
                <div><Glyph kind="whole" /><b>دائرة</b><span>4 نبضات</span></div>
                <div><Glyph kind="half" /><b>بيضاء</b><span>نبضتين</span></div>
                <div><Glyph kind="quarter" /><b>سوداء</b><span>نبضة</span></div>
                <div><Glyph kind="eighth" /><b>ثُمن</b><span>نص نبضة</span></div>
            </div>
            <Callout title="الفكرة" tone="note">كل نوتة أطول بـ"ضعف" اللي بعدها: الدائرة = بيضاءين = 4 سوداوات = 8 أثمان. للتدريب العملي، افتح قسم المترونوم أو لعبة الإيقاع.</Callout>
        </>}
        {lesson === '5' && <>
            <Paragraph>الدييز (♯) قبل النوتة بيرفعها نص تون. البيمول (♭) بينزلها نص تون. والبيكار (♮) بيلغي اللي قبله.</Paragraph>
            <Paragraph>على البيانو: دو♯ هي المفتاح الأسود على يمين دو، ومي♭ هي الأسود على شمال مي. النغمة نفسها ممكن تتكتب بالاتنين: دو♯ = ري♭.</Paragraph>
            <Callout title="جرّب" tone="note">افتح قسم البيانو، وشوف المفاتيح السودا بين البيض. كل واحد بينهم نص تون عن اللي جنبه.</Callout>
        </>}
        <Callout title="بعد ما تخلص" tone="note">جرّب "اختبار قراءة النوت" و"لعبة النوت السريعة" من القايمة الجانبية عشان تثبّت اللي اتعلمته.</Callout>
    </Group>;
}
