import React from 'react';
import { Callout, Group, Paragraph, Caption, CopyButton, Row, Rows, TextField } from '@instinct/files';
import { terms } from './Theory';
import { INIT, SITE_URL, useApp, type Data } from './Store';

const CATS: Array<[string, string, string]> = [
    ['daily', 'تحدي اليوم', 'Daily challenge'], ['game', 'لعبة قراءة النوت السريعة', 'Note sprint'], ['note', 'اختبار قراءة النوت', 'Note-reading quiz'],
    ['interval', 'اختبار الفواصل', 'Intervals quiz'], ['ear-dir', 'أذن: أعلى ولا أوطى', 'Ear: higher or lower'], ['ear-int', 'أذن: الفاصلة', 'Ear: intervals'], ['ear-chord', 'أذن: كورد كبير ولا صغير', 'Ear: major or minor chord'], ['clef', 'قراءة النوت: فا ومدى أوسع', 'Bass clef and wide range'], ['rhythm', 'لعبة تكرار الإيقاع', 'Rhythm repeat'], ['exam', 'وضع الامتحان', 'Exam mode'], ['bank-theory', 'بنك الأسئلة: نظرية الموسيقى', 'Question bank: theory'], ['bank-arabic', 'بنك الأسئلة: الموسيقى العربية', 'Question bank: Arabic music'], ['bank-history', 'بنك الأسئلة: تاريخ الموسيقى', 'Question bank: history'],
];

function encode(d: Data) { return 'MU1.' + btoa(unescape(encodeURIComponent(JSON.stringify({ s: d.stats, k: d.known, d: d.daily, b: d.best, p: d.plan, n: d.done, m: d.minutes, x: d.knownX, bs: d.bests, sd: d.studyDays, pm: d.pomo })))); }
function decode(code: string): Partial<Data> | null {
    try {
        if (!code.trim().startsWith('MU1.')) return null;
        const o = JSON.parse(decodeURIComponent(escape(atob(code.trim().slice(4)))));
        if (typeof o !== 'object' || o === null) return null;
        return { stats: o.s ?? {}, known: Array.isArray(o.k) ? o.k.filter((x: unknown) => typeof x === 'number' && x >= 0 && x < terms.length) : [], daily: o.d ?? INIT.daily, best: Number(o.b) || 0, plan: Array.isArray(o.p) ? o.p.slice(0, 7).map((x: unknown) => String(x).slice(0, 80)) : INIT.plan, done: Array.isArray(o.n) ? o.n.slice(0, 7).map(Boolean) : INIT.done, minutes: Number(o.m) || 0, knownX: Array.isArray(o.x) ? o.x.filter((v: unknown) => typeof v === 'string').slice(0, 300) : [], bests: typeof o.bs === 'object' && o.bs ? o.bs : {}, studyDays: Array.isArray(o.sd) ? o.sd.filter((v: unknown) => typeof v === 'string').slice(-400) : [], pomo: typeof o.pm === 'object' && o.pm ? o.pm : {} };
    } catch { return null; }
}

export function Progress() {
    const { t, lang, data, set } = useApp();
    const [code, setCode] = React.useState('');
    const [msg, setMsg] = React.useState('');
    const [confirm, setConfirm] = React.useState(false);
    const total = Object.values(data.stats).reduce((a, b) => a + b[1], 0);
    const right = Object.values(data.stats).reduce((a, b) => a + b[0], 0);
    const summary = t(`🎵 تقدمي في تعلّم الموسيقى: ${right} إجابة صح من ${total}، عارف ${data.known.length}/${terms.length} مصطلح، أفضل نتيجة في لعبة النوت ${data.best}. ${SITE_URL}`, `🎵 My music learning progress: ${right} correct out of ${total}, ${data.known.length}/${terms.length} terms known, best note sprint ${data.best}. ${SITE_URL}`);
    return <Group label={t('تقدمي', 'My progress')} heading={t('تتبع التقدم', 'Progress tracking')}>
        <Rows>
            {CATS.map(([k, ar, en]) => { const s = data.stats[k] ?? [0, 0]; return <Row key={k} name={lang === 'ar' ? ar : en} detail={s[1] ? `${s[0]} / ${s[1]} (${Math.round((100 * s[0]) / s[1])}%)` : t('لسه', 'not yet')} />; })}
            <Row name={t('مصطلحات حفظتها', 'Terms learned')} detail={`${data.known.length} / ${terms.length}`} />
            <Row name={t('سلسلة التحدي اليومي', 'Daily streak')} detail={t(`${data.daily.streak} يوم`, `${data.daily.streak} day(s)`)} />
            <Row name={t('دقايق التمرين المسجلة', 'Practice minutes logged')} detail={String(data.minutes || 0)} />
            {Object.entries(data.bests).map(([k, v]) => <Row key={'b' + k} name={t('أعلى نتيجة: ', 'Best: ') + (CATS.find((c) => c[0] === k)?.[lang === 'ar' ? 1 : 2] ?? k)} detail={`${v}%`} />)}
            <Row name={t('أيام المذاكرة', 'Study days')} detail={String(data.studyDays.length)} />
            <Row name={t('جلسات بومودورو', 'Pomodoro sessions')} detail={String(Object.values(data.pomo).reduce((a, b) => a + b, 0))} />
            <Row name={t('أفضل نتيجة في لعبة النوت', 'Best note sprint')} detail={String(data.best)} />
        </Rows>
        <Callout title={t('إزاي بيتحفظ تقدمك؟', 'How is progress saved?')} tone="note">{t('التقدم بيتحفظ على جهازك لو فاتح الصفحة بحساب. لو فاتحها كزائر، بيفضل لحد ما تقفل الصفحة بس. عشان تحتفظ بيه أو تنقله لجهاز تاني، انسخ "كود التقدم" واحتفظ بيه، وبعدين الصقه تحت لما ترجع.', 'Progress is saved on this device if you are signed in. As an anonymous visitor it lasts only until you close the page. To keep it or move it to another device, copy the progress code and paste it back below later.')}</Callout>
        <div className="mu-row">
            <CopyButton text={encode(data)} label={t('انسخ كود التقدم', 'Copy progress code')} variant="primary" />
            <CopyButton text={summary} label={t('انسخ ملخص للمشاركة', 'Copy summary to share')} variant="secondary" />
        </div>
        <TextField label={t('الصق كود التقدم هنا', 'Paste a progress code here')} value={code} onChange={(v: string) => setCode(v)} />
        <div className="mu-row">
            <button type="button" className="file-button" data-variant="secondary" disabled={!code.trim()} onClick={() => { const p = decode(code); if (p) { set(p); setMsg(t('اتسترجع التقدم ✓', 'Progress restored ✓')); setCode(''); } else setMsg(t('الكود مش صحيح.', 'That code is not valid.')); }}>{t('استرجع', 'Restore')}</button>
            {!confirm && <button type="button" className="file-button" data-variant="ghost" onClick={() => setConfirm(true)}>{t('امسح التقدم', 'Reset progress')}</button>}
            {confirm && <button type="button" className="file-button" data-variant="secondary" onClick={() => { set({ stats: {}, known: [], daily: INIT.daily, best: 0, plan: INIT.plan, done: INIT.done, minutes: 0, bests: {}, studyDays: [], pomo: {}, knownX: [] }); setConfirm(false); setMsg(t('اتمسح.', 'Cleared.')); }}>{t('أكيد؟ اضغط تاني للمسح', 'Sure? Press again to reset')}</button>}
        </div>
        {msg && <Caption>{msg}</Caption>}
        <Paragraph>{t('التقدم مرتبط بالأقسام اللي فيها اختبارات ونتيجة، مش بقراءة المحتوى.', 'Progress counts quizzes, games and flashcards, not reading the content.')}</Paragraph>
    </Group>;
}
