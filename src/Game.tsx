import React from 'react';
import { Group, Paragraph, Caption, CopyButton } from '@instinct/files';
import { Staff, letters, sol } from './Quiz';
import { SITE_URL, useApp } from './Store';

const SECS = 30;
const rp = (prev: number) => { let p = prev; while (p === prev) p = -2 + Math.floor(Math.random() * 12); return p; };

export function NoteSprint() {
    const { t, data, set, rec } = useApp();
    const [phase, setPhase] = React.useState<'idle' | 'run' | 'done'>('idle');
    const [left, setLeft] = React.useState(SECS);
    const [pos, setPos] = React.useState(2);
    const [score, setScore] = React.useState(0);
    const [wrong, setWrong] = React.useState(0);
    const [streak, setStreak] = React.useState(0);
    const [flash, setFlash] = React.useState<'' | 'ok' | 'no'>('');
    const [isBest, setIsBest] = React.useState(false);
    const scoreRef = React.useRef(0);
    React.useEffect(() => {
        if (phase !== 'run') return;
        const id = window.setInterval(() => setLeft((l) => l - 1), 1000);
        return () => window.clearInterval(id);
    }, [phase]);
    React.useEffect(() => {
        if (phase === 'run' && left <= 0) {
            setPhase('done');
            const nb = scoreRef.current > data.best;
            setIsBest(nb);
            if (nb) set({ best: scoreRef.current });
        }
    }, [left, phase]);
    const startGame = () => { scoreRef.current = 0; setScore(0); setWrong(0); setStreak(0); setLeft(SECS); setPos(rp(-9)); setFlash(''); setPhase('run'); };
    const answer = (l: string) => {
        const good = l === letters[(pos + 2 + 700) % 7];
        rec('game', good);
        setFlash(good ? 'ok' : 'no');
        if (good) { scoreRef.current += 1; setScore(scoreRef.current); setStreak(streak + 1); } else { setWrong(wrong + 1); setStreak(0); }
        setPos(rp(pos));
    };
    const shareText = t(`🎵 لعبة قراءة النوت: عرفت ${score} نغمة في ${SECS} ثانية! تقدر تكسرني؟ ${SITE_URL}`, `🎵 Note-reading sprint: I read ${score} notes in ${SECS} seconds! Can you beat me? ${SITE_URL}`);
    return <Group label={t('تدرّب', 'Practice')} heading={t('لعبة قراءة النوت السريعة', 'Quick note-reading game')}>
        <Paragraph>{t(`عندك ${SECS} ثانية. اعرف أكبر عدد من النغمات (مفتاح صول) بأسرع ما تقدر.`, `You have ${SECS} seconds. Name as many notes (treble clef) as you can.`)}</Paragraph>
        {phase === 'idle' && <div className="mu-row"><button type="button" className="file-button" data-variant="primary" onClick={startGame}>{t('ابدأ اللعبة', 'Start')}</button></div>}
        {phase === 'run' && <>
            <Caption>{t(`الوقت: ${Math.max(left, 0)} ثانية · النتيجة: ${score} · سلسلة: ${streak}`, `Time: ${Math.max(left, 0)}s · Score: ${score} · Streak: ${streak}`)}</Caption>
            <div className={'mu-flash ' + flash}><Staff pos={pos} /></div>
            <div className="mu-grid" dir="ltr">
                {letters.map((l, i) => <button key={l} type="button" className="mu-key" onClick={() => answer(l)}><b>{l}</b><span>{sol[i]}</span></button>)}
            </div>
        </>}
        {phase === 'done' && <>
            <div className="mu-card" dir={t('rtl', 'ltr')}><div className="mu-card-term">{score} / {score + wrong}</div><div className="mu-card-hint">{t(`صح من ${score + wrong} محاولة في ${SECS} ثانية.`, `correct out of ${score + wrong} tries in ${SECS} seconds.`)} {isBest ? t('رقم قياسي جديد! 🏆', 'New best! 🏆') : ''}</div></div>
            <div className="mu-row">
                <button type="button" className="file-button" data-variant="primary" onClick={startGame}>{t('العب تاني', 'Play again')}</button>
                <CopyButton text={shareText} label={t('انسخ النتيجة للمشاركة', 'Copy result to share')} variant="secondary" />
            </div>
        </>}
        <Caption>{t(`أفضل نتيجة: ${data.best}`, `Best score: ${data.best}`)}</Caption>
    </Group>;
}
