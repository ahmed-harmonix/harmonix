import React from 'react';
import { CloseButton, Callout, ChoiceRow, Closing, FileCard, Group } from '@instinct/files';
import { Songs } from './Songs';
import { IntervalQuiz, NoteQuiz } from './Quiz';
import { EarTraining } from './Ear';
import { SoundCheck } from './Sound';
import { Glossary, Maqamat, Metronome, Ranges, Rhythm, Scales } from './Theory';
import { Piano } from './Piano';
import { Tuner } from './Tuner';
import { Flashcards } from './Flash';
import { NoteSprint } from './Game';
import { Daily } from './Daily';
import { Progress } from './Progress';
import { StoreProvider, useApp } from './Store';
import { ChordLibrary } from './Chords';
import { Circle } from './Circle';
import { ClefQuiz } from './Clef';
import { RhythmGame } from './Rhythm';
import { TapTempo } from './Tap';
import { Planner } from './Plan';
import { PracticeSheet } from './Sheet';
import { Exam } from './Exam';
import { WhatsNew } from './News';
import { Contact, Logo } from './Brand';
import { Doctors } from './Doctors';
import { ReadingLesson } from './Reading';
import { TrebleG } from './Clefs';
import { Bank } from './Bank';
import { CountdownCard, ExamTable, WeekSchedule } from './Exams';
import { Pomodoro } from './Study';
import { ScaleChordGen, Transposer } from './Gen';

// [id, arabic label, english label, group, arabic-only content]
type G = 'study' | 'practice' | 'learn' | 'tools' | 'me';
const defs: Array<[string, string, string, G, boolean]> = [
    ['exams', 'جدول الامتحانات وعدّاد الأيام', 'Exam timetable and countdown', 'study', true],
    ['week', 'جدول المحاضرات الأسبوعي', 'Weekly lectures', 'study', true],
    ['docs', 'الدكاترة والمواد', 'Doctors and subjects', 'study', true],
    ['bank', 'بنك الأسئلة', 'Question bank', 'study', true],
    ['flash', 'بطاقات المراجعة', 'Flashcards', 'study', false],
    ['pomo', 'مؤقت المذاكرة (بومودورو)', 'Study timer', 'study', true],
    ['exam', 'وضع الامتحان', 'Exam mode', 'study', false],
    ['progress', 'تقدمي', 'My progress', 'study', false],
    ['daily', 'تحدي اليوم', 'Daily challenge', 'practice', false],
    ['game', 'لعبة النوت السريعة', 'Note sprint', 'practice', false],
    ['quiz', 'اختبار قراءة النوت', 'Note-reading quiz', 'practice', true],
    ['clef', 'مفتاح فا ومدى أوسع', 'Bass clef and wider range', 'practice', false],
    ['intervals', 'اختبار الفواصل', 'Intervals quiz', 'practice', true],
    ['ear', 'تدريب الأذن', 'Ear training', 'practice', true],
    ['rgame', 'لعبة الإيقاع', 'Rhythm game', 'practice', false],
    ['read', 'تعلّم قراءة النوتة', 'Learn to read notes', 'learn', false],
    ['scales', 'السلالم', 'Scales', 'learn', true],
    ['rhythm', 'الإيقاع والموازين', 'Rhythm', 'learn', true],
    ['chords', 'مكتبة الأكوردات', 'Chord library', 'learn', false],
    ['circle', 'دائرة الخامسات', 'Circle of fifths', 'learn', false],
    ['terms', 'المصطلحات', 'Terms', 'learn', true],
    ['maqam', 'المقامات', 'Maqamat', 'learn', true],
    ['ranges', 'الآلات', 'Instruments', 'learn', true],
    ['songs', 'ألحان وآلات', 'Songs and instruments', 'learn', true],
    ['gen', 'مولّد السلالم والأكوردات', 'Scale and chord generator', 'tools', true],
    ['transpose', 'تحويل السلم (ترانسبوز)', 'Transpose', 'tools', true],
    ['piano', 'بيانو', 'Piano', 'tools', false],
    ['tuner', 'مدوّزن', 'Tuner', 'tools', false],
    ['metro', 'المترونوم', 'Metronome', 'tools', true],
    ['tap', 'قياس السرعة بالنقر', 'Tap tempo', 'tools', false],
    ['plan', 'جدول التمرين والمؤقت', 'Planner and timer', 'tools', false],
    ['sheet', 'ورقة تمرين', 'Practice sheet', 'tools', false],
    ['news', 'جديد', "What's new", 'me', false],
    ['contact', 'التواصل مع المطور', 'Contact the developer', 'me', false],
];

const icons: Record<string, string> = { daily: '🔥', game: '⚡', quiz: '🎼', intervals: '↕️', ear: '👂', flash: '🃏', piano: '🎹', tuner: '🎸', metro: '🥁', songs: '🎵', scales: '🪜', rhythm: '🕒', terms: '📖', maqam: '🌙', ranges: '🎻', progress: '📈', exam: '🎓', clef: '𝄢', rgame: '🥁', tap: '👆', chords: '🎶', circle: '⭕', news: '✨', plan: '🗓️', sheet: '📝', contact: '✉️', docs: '👩‍🏫', read: '🎼', exams: '⏳', week: '📅', bank: '📝', pomo: '🍅', gen: '🎛️', transpose: '🔁' };

function Sidebar({ open, onClose, sec, onPick }: { open: boolean; onClose: () => void; sec: string; onPick: (v: string) => void }) {
    const { t, lang } = useApp();
    const groups: Array<[G, string, string]> = [['study', 'الدراسة والكلية', 'Study'], ['practice', 'تدرّب', 'Practice'], ['learn', 'اتعلّم', 'Learn'], ['tools', 'أدوات', 'Tools'], ['me', 'أنا', 'Me']];
    return <nav className={'mu-side' + (open ? ' mu-open' : '')} aria-label={t('الأقسام', 'Sections')}>
        <div className="mu-side-head"><b>{t('الأقسام', 'Sections')}</b><span className="mu-side-close"><CloseButton label={t('إغلاق', 'Close')} onClick={onClose} /></span></div>
        <button type="button" className={'mu-side-item' + (sec === 'home' ? ' mu-active' : '')} aria-current={sec === 'home' ? 'page' : undefined} onClick={() => { onPick('home'); onClose(); }}><span aria-hidden="true">🏠</span>{t('الرئيسية', 'Home')}</button>
        {groups.map(([g, ar, en]) => <div key={g}>
            <div className="mu-side-group">{t(ar, en)}</div>
            {defs.filter((d) => d[3] === g).map((d) => <button key={d[0]} type="button" className={'mu-side-item' + (d[0] === sec ? ' mu-active' : '')} aria-current={d[0] === sec ? 'page' : undefined} onClick={() => { onPick(d[0]); onClose(); }}><span aria-hidden="true">{icons[d[0]]}</span>{lang === 'ar' ? d[1] : d[2]}</button>)}
        </div>)}
    </nav>;
}

function Inner() {
    const { t, lang, data, set } = useApp();
    const [sec, setSec] = React.useState('home');
    const [menu, setMenu] = React.useState(false);
    const cur = defs.find((d) => d[0] === sec);
    return <FileCard lang={lang} dir={lang === 'ar' ? 'rtl' : 'ltr'}>
        {sec === 'home' && <>
        <CountdownCard onOpen={() => setSec('exams')} />
        <div className="mu-hero">
            <svg className="mu-hero-staff" viewBox="0 0 340 84" aria-hidden="true" dir="ltr">
                {[0, 1, 2, 3, 4].map((i) => <line key={i} x1="-700" x2="1040" y1={24 + i * 9} y2={24 + i * 9} stroke="currentColor" strokeWidth="0.8" />)}
                <TrebleG gy={51} x={10} spacing={9} />
                <g fill="currentColor">
                    <ellipse cx="96" cy="51" rx="4.6" ry="3.6" transform="rotate(-18 96 51)" /><rect x="99.6" y="33" width="1.5" height="18" />
                    <ellipse cx="150" cy="42" rx="4.6" ry="3.6" transform="rotate(-18 150 42)" /><rect x="153.6" y="24" width="1.5" height="18" />
                    <ellipse cx="204" cy="33" rx="4.6" ry="3.6" transform="rotate(-18 204 33)" /><rect x="207.6" y="15" width="1.5" height="18" />
                    <ellipse cx="262" cy="42" rx="4.6" ry="3.6" transform="rotate(-18 262 42)" /><rect x="265.6" y="24" width="1.5" height="18" />
                </g>
            </svg>
            <Logo size={104} />
            <div className="mu-hero-inst">
                <span className="mu-hero-inst-1">{t('كلية التربية النوعية', 'Faculty of Specific Education')}</span>
                <span className="mu-hero-inst-2">{t('جامعة المنيا', 'Minia University')}</span>
                <span className="mu-hero-inst-3">{t('قسم الموسيقى', 'Music Department')}</span>
            </div>
            <div className="mu-hero-brandname">Harmonix</div>
            <div className="mu-hero-name">Ahmed hassan</div>
            <div className="mu-orn" aria-hidden="true">✦</div>
            <div className="mu-hero-tag">{t('تعلّم العزف خطوة بخطوة', 'Learn music step by step')}</div>
            <div className="mu-hero-fact">{t(`${defs.length} قسم · أدوات كاملة`, `${defs.length} sections`)}</div>
            <div className="mu-hero-chips">
                <button type="button" className="mu-hero-chip" onClick={() => setSec('daily')}>🔥 {t('تحدي اليوم', 'Daily challenge')}</button>
                <button type="button" className="mu-hero-chip" onClick={() => setSec('piano')}>🎹 {t('بيانو', 'Piano')}</button>
                <button type="button" className="mu-hero-chip" onClick={() => setSec('circle')}>⭕ {t('دائرة الخامسات', 'Circle of fifths')}</button>
            </div>
        </div>
        <p className="mu-hero-intro">{t('أدوات لطالب الموسيقى: تحدي يومي وامتحانات، بيانو ومدوّزن، تدريب الأذن، أكوردات ودائرة الخامسات، ألحان على كل آلة، مقامات ومترونوم بصوت.', 'Tools for music students: a daily challenge and exams, piano and tuner, ear training, chords and the circle of fifths, songs for each instrument, maqamat and a metronome with sound.')}</p>
        <Group label={t('الإعدادات', 'Settings')}>
            <ChoiceRow label={t('اللغة', 'Language')} options={[{ value: 'ar', label: 'عربي' }, { value: 'en', label: 'English' }]} value={data.lang} onChange={(v: string) => set({ lang: v as 'ar' | 'en' })} />
            <ChoiceRow label={t('المظهر', 'Theme')} options={[{ value: 'dark', label: t('ليلي ✨', 'Night ✨') }, { value: 'light', label: t('فاتح ☀️', 'Light ☀️') }]} value={data.theme} onChange={(v: string) => set({ theme: v as 'light' | 'dark' })} />
        </Group>
        <SoundCheck />
        </>}
        <div className="mu-layout">
        <Sidebar open={menu} onClose={() => setMenu(false)} sec={sec} onPick={setSec} />
        <div className="mu-main">
        <div className={'mu-bar' + (sec !== 'home' ? ' mu-bar-solo' : '')}>
            <button type="button" className="file-button" data-variant="primary" onClick={() => setMenu(true)}>☰ {t('الأقسام', 'Sections')}</button>
            <span className="mu-bar-cur">{sec === 'home' ? `🏠 ${t('الرئيسية', 'Home')}` : `${icons[sec]} ${lang === 'ar' ? cur![1] : cur![2]}`}</span>
        </div>
        {sec !== 'home' && lang === 'en' && cur![4] && <Callout title="Arabic only" tone="note">This section's text is in Arabic only. The daily challenge, sprint, flashcards, piano, tuner and progress pages are available in English.</Callout>}
        {sec === 'daily' && <Daily />}
        {sec === 'game' && <NoteSprint />}
        {sec === 'quiz' && <NoteQuiz />}
        {sec === 'intervals' && <IntervalQuiz />}
        {sec === 'ear' && <EarTraining />}
        {sec === 'flash' && <Flashcards />}
        {sec === 'piano' && <Piano />}
        {sec === 'tuner' && <Tuner />}
        {sec === 'metro' && <Metronome />}
        {sec === 'songs' && <Songs />}
        {sec === 'scales' && <Scales />}
        {sec === 'rhythm' && <Rhythm />}
        {sec === 'terms' && <Glossary />}
        {sec === 'maqam' && <Maqamat />}
        {sec === 'ranges' && <Ranges />}
        {sec === 'progress' && <Progress />}
        {sec === 'exam' && <Exam />}
        {sec === 'clef' && <ClefQuiz />}
        {sec === 'rgame' && <RhythmGame />}
        {sec === 'tap' && <TapTempo />}
        {sec === 'chords' && <ChordLibrary />}
        {sec === 'circle' && <Circle />}
        {sec === 'docs' && <Doctors />}
        {sec === 'read' && <ReadingLesson />}
        {sec === 'news' && <WhatsNew />}
        {sec === 'exams' && <ExamTable />}
        {sec === 'week' && <WeekSchedule />}
        {sec === 'bank' && <Bank />}
        {sec === 'pomo' && <Pomodoro />}
        {sec === 'gen' && <ScaleChordGen />}
        {sec === 'transpose' && <Transposer />}
        {sec === 'plan' && <Planner />}
        {sec === 'sheet' && <PracticeSheet />}
        {sec === 'contact' && <Contact />}
        </div>
        </div>
        <Closing>{t('الصفحة ثابتة: مفيهاش ذكاء اصطناعي ولا رفع صور. الصوت مولّد من المتصفح.', 'This page is static: no AI and no image upload. Sound is generated in your browser.')}</Closing>
    </FileCard>;
}

export function App() {
    return <StoreProvider><Inner /></StoreProvider>;
}
