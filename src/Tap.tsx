import React from 'react';
import { Group, Paragraph, Caption } from '@instinct/files';
import { useApp } from './Store';

function tempoName(b: number) { return b < 60 ? 'Largo' : b < 76 ? 'Adagio' : b < 108 ? 'Andante' : b < 120 ? 'Moderato' : b < 156 ? 'Allegro' : 'Presto'; }

export function TapTempo() {
    const { t } = useApp();
    const times = React.useRef<number[]>([]);
    const [bpm, setBpm] = React.useState<number | null>(null);
    const [count, setCount] = React.useState(0);
    const tap = () => {
        const now = performance.now();
        const a = times.current;
        if (a.length && now - a[a.length - 1] > 2500) a.length = 0;
        a.push(now);
        if (a.length > 9) a.shift();
        setCount(a.length);
        if (a.length >= 2) setBpm(Math.round((60000 * (a.length - 1)) / (a[a.length - 1] - a[0])));
        else setBpm(null);
    };
    return <Group label={t('تدرّب', 'Practice')} heading={t('قياس السرعة بالنقر (Tap tempo)', 'Tap tempo')}>
        <Paragraph>{t('دوس على الزر بإيقاع الأغنية أو عزفك (4 مرات على الأقل). بياخد متوسط آخر 8 مسافات. لو وقفت أكتر من ثانيتين ونص بيبدأ من الأول.', 'Tap the button in time with a song or your playing (at least 4 taps). It averages the last 8 gaps. A pause longer than 2.5 seconds starts over.')}</Paragraph>
        <button type="button" className="mu-tap" onPointerDown={(e) => { e.preventDefault(); tap(); }} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); tap(); } }}>
            <span className="mu-tap-bpm">{bpm ?? '--'}</span>
            <span>{bpm ? `BPM · ${tempoName(bpm)}` : t('دوس هنا', 'Tap here')}</span>
        </button>
        <Caption>{t(`عدد النقرات: ${count}`, `Taps: ${count}`)}</Caption>
        <div className="mu-row"><button type="button" className="file-button" data-variant="ghost" onClick={() => { times.current = []; setBpm(null); setCount(0); }}>{t('ابدأ من الأول', 'Reset')}</button></div>
        <Caption>{t('أسماء السرعة تقريبية: أقل من 60 Largo، 60 لـ 75 Adagio، 76 لـ 107 Andante، 108 لـ 119 Moderato، 120 لـ 155 Allegro، 156 فوق Presto.', 'Tempo names are rough: under 60 Largo, 60-75 Adagio, 76-107 Andante, 108-119 Moderato, 120-155 Allegro, 156 and up Presto.')}</Caption>
    </Group>;
}
