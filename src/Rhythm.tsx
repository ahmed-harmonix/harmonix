import React from 'react';
import { Callout, ChoiceRow, Group, Paragraph, Caption } from '@instinct/files';
import { tone } from './Audio';
import { SoundNote } from './Sound';
import { useApp } from './Store';

const gen = (n: number) => { for (;;) { const p = Array.from({ length: n }, (_, i) => (i === 0 ? true : Math.random() < 0.55)); if (p.filter(Boolean).length >= Math.ceil(n / 3)) return p; } };

export function RhythmGame() {
    const { t, rec } = useApp();
    const [n, setN] = React.useState('8');
    const [pat, setPat] = React.useState<boolean[]>(() => gen(8));
    const [mine, setMine] = React.useState<boolean[]>(() => Array(8).fill(false));
    const [heard, setHeard] = React.useState(false);
    const [checked, setChecked] = React.useState(false);
    const [ok, setOk] = React.useState<boolean | null>(null);
    const [right, setRight] = React.useState(0);
    const [total, setTotal] = React.useState(0);
    const STEP = 0.3;
    const play = () => {
        let g = true;
        for (let b = 0; b < 4; b++) g = tone(700, b * STEP * 2, 0.05, 0.25, 'square') && g;
        pat.forEach((on, i) => { if (on) g = tone(1000, 4 * STEP * 2 + i * STEP, 0.08, 0.5, 'triangle') && g; });
        setOk(g); setHeard(true);
    };
    const fresh = (k: number) => { setPat(gen(k)); setMine(Array(k).fill(false)); setHeard(false); setChecked(false); };
    const check = () => { const good = pat.every((v, i) => v === mine[i]); setChecked(true); setTotal(total + 1); rec('rhythm', good); if (good) setRight(right + 1); };
    const good = checked && pat.every((v, i) => v === mine[i]);
    return <Group label={t('تدرّب', 'Practice')} heading={t('لعبة تكرار الإيقاع', 'Rhythm repeat game')}>
        <Paragraph>{t('هتسمع 4 نقرات عد خفيفة، وبعدها النمط. كل خانة هي نبضة صغيرة: لو سمعت نقرة فيها، فعّلها. بعدين اضغط "اتأكد".', 'You hear 4 soft count-in clicks, then the pattern. Each box is a small beat: if you heard a hit there, turn it on. Then press Check.')}</Paragraph>
        <ChoiceRow label={t('الطول', 'Length')} options={[{ value: '4', label: t('4 خانات (سهل)', '4 steps (easy)') }, { value: '8', label: t('8 خانات', '8 steps') }]} value={n} onChange={(v: string) => { setN(v); fresh(Number(v)); }} />
        <div className="mu-row"><button type="button" className="file-button" data-variant="primary" onClick={play}>{heard ? t('اسمع تاني', 'Listen again') : t('اسمع النمط', 'Listen')}</button></div>
        <SoundNote ok={ok} />
        <div className="mu-steps" dir="ltr">
            {mine.map((on, i) => <button key={i} type="button" aria-pressed={on} disabled={!heard || checked} className={'mu-step' + (on ? ' mu-step-on' : '')} onClick={() => setMine((m) => m.map((x, j) => (j === i ? !x : x)))}>{i + 1}</button>)}
        </div>
        {!heard && <Caption>{t('اضغط "اسمع النمط" الأول.', 'Press Listen first.')}</Caption>}
        {checked && <Callout title={good ? t('صح', 'Correct') : t('مش مظبوط', 'Not quite')} tone="note"><span dir="ltr">{pat.map((v) => (v ? '●' : '○')).join(' ')}</span> {t('(النمط الصح، ● = نقرة)', '(the right pattern, ● = hit)')}</Callout>}
        <div className="mu-row">
            <button type="button" className="file-button" data-variant="primary" disabled={!heard || checked} onClick={check}>{t('اتأكد', 'Check')}</button>
            <button type="button" className="file-button" data-variant="secondary" disabled={!checked} onClick={() => fresh(Number(n))}>{t('نمط تاني', 'New pattern')}</button>
        </div>
        <Caption>{t(`النتيجة: ${right} صح من ${total}`, `Score: ${right} of ${total}`)}</Caption>
    </Group>;
}
