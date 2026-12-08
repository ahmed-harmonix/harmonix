import React from 'react';
import { Callout, ChoiceRow, Group, Paragraph, Caption } from '@instinct/files';
import { getCtx, midiToFreq, tone } from './Audio';
import { detectPitch, freqToNote } from './Pitch';
import { SoundNote } from './Sound';
import { useApp } from './Store';

const instruments: Record<string, { name: [string, string]; strings: Array<[string, number]> }> = {
    guitar: { name: ['جيتار (6 أوتار)', 'Guitar (6 strings)'], strings: [['E2', 40], ['A2', 45], ['D3', 50], ['G3', 55], ['B3', 59], ['E4', 64]] },
    violin: { name: ['كمان', 'Violin'], strings: [['G3', 55], ['D4', 62], ['A4', 69], ['E5', 76]] },
    ukulele: { name: ['أوكيليلي', 'Ukulele'], strings: [['G4', 67], ['C4', 60], ['E4', 64], ['A4', 69]] },
};

export function Tuner() {
    const { t, lang } = useApp();
    const [inst, setInst] = React.useState('guitar');
    const [ok, setOk] = React.useState<boolean | null>(null);
    const [mic, setMic] = React.useState<'off' | 'starting' | 'on'>('off');
    const [err, setErr] = React.useState('');
    const [reading, setReading] = React.useState<{ f: number; en: string; ar: string; cents: number } | null>(null);
    const stopRef = React.useRef<null | (() => void)>(null);
    React.useEffect(() => () => { stopRef.current?.(); }, []);
    const stop = () => { stopRef.current?.(); stopRef.current = null; setMic('off'); setReading(null); };
    const start = async () => {
        setErr('');
        const md = navigator.mediaDevices;
        if (!md || !md.getUserMedia) { setErr(t('المتصفح ده أو طريقة فتح الصفحة مبتدعمش المايك. استخدم أزرار النغمات المرجعية تحت وظبط بالأذن.', 'This browser or the way the page is opened does not support the microphone. Use the reference tones below and tune by ear.')); return; }
        const c = getCtx();
        if (!c) { setErr(t('المتصفح مبيدعمش الصوت.', 'This browser does not support audio.')); return; }
        setMic('starting');
        try {
            const stream = await md.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } });
            await c.resume();
            const src = c.createMediaStreamSource(stream);
            const an = c.createAnalyser();
            an.fftSize = 4096;
            src.connect(an);
            const buf = new Float32Array(an.fftSize);
            const timer = window.setInterval(() => {
                an.getFloatTimeDomainData(buf);
                const f = detectPitch(buf, c.sampleRate);
                setReading(f ? { f, ...freqToNote(f) } : null);
            }, 140);
            stopRef.current = () => { window.clearInterval(timer); stream.getTracks().forEach((x) => x.stop()); src.disconnect(); };
            setMic('on');
        } catch (e) {
            setMic('off');
            const n = (e as { name?: string }).name ?? '';
            if (n === 'NotAllowedError' || n === 'SecurityError') setErr(t('المايك اتمنع: إما رفضت الإذن، أو الصفحة مفتوحة جوه عارض بيمنع المايك (ده الغالب). استخدم النغمات المرجعية فوق وظبط بالأذن.', 'The microphone was blocked: either permission was refused, or the page is inside a viewer that blocks the microphone (most likely). Use the reference tones above and tune by ear.'));
            else if (n === 'NotFoundError') setErr(t('مفيش مايك متوصل بالجهاز.', 'No microphone was found.'));
            else setErr(t('معرفتش أشغّل المايك.', 'Could not start the microphone.'));
        }
    };
    const cents = reading ? Math.max(-50, Math.min(50, reading.cents)) : 0;
    const inTune = reading !== null && Math.abs(reading.cents) <= 5;
    const I = instruments[inst];
    return <Group label={t('تدرّب', 'Practice')} heading={t('مدوّزن (نغمات مرجعية)', 'Tuner (reference tones)')}>
        <Paragraph>{t('دوّس على الوتر، اسمع النغمة المرجعية، وظبط وتر آلتك على نفس النغمة بالأذن.', 'Tap a string, listen to the reference tone, and tune your instrument string to match by ear.')}</Paragraph>
        <ChoiceRow label={t('الآلة', 'Instrument')} options={Object.keys(instruments).map((k) => ({ value: k, label: instruments[k].name[lang === 'ar' ? 0 : 1] }))} value={inst} onChange={(v: string) => setInst(v)} />
        <div className="mu-row" dir="ltr">
            {I.strings.map(([n, m]) => <button key={n} type="button" className="file-button" data-variant="secondary" onClick={() => setOk(tone(midiToFreq(m), 0, 2, 0.35))}>{n}</button>)}
        </div>
        <SoundNote ok={ok} />
        <Caption>{t('النغمات المرجعية بالضبط القياسي (A4 = 440 Hz). الأوتار بترتيبها من الأغلظ للأرفع، ماعدا الأوكيليلي: G الأعلى.', 'Reference tones use standard tuning (A4 = 440 Hz). Strings go from lowest to highest, except ukulele (re-entrant, high G first).')}</Caption>
        <Callout title={t('تجربة: التدوزين بالمايك', 'Experimental: microphone tuner')} tone="note">{t('بيسمع آلتك ويقولك النغمة وهل هي مظبوطة، والصوت بيتحلل على جهازك. لكن المتصفحات بتمنع المايك للصفحات المفتوحة جوه عارض الملفات، فغالبًا هيطلعلك رسالة منع، وساعتها استخدم النغمات المرجعية.', 'It listens to your instrument and shows the note and whether it is in tune; audio is analysed on your device. But browsers usually block the microphone for pages opened inside a file viewer, so you will most likely get a blocked message. Then use the reference tones.')}</Callout>
        <div className="mu-row">
            {mic === 'off' && <button type="button" className="file-button" data-variant="primary" onClick={() => { void start(); }}>{t('شغّل المايك', 'Start microphone')}</button>}
            {mic === 'starting' && <button type="button" className="file-button" data-variant="secondary" disabled>{t('استنى إذن المايك...', 'Waiting for permission...')}</button>}
            {mic === 'on' && <button type="button" className="file-button" data-variant="secondary" onClick={stop}>{t('وقّف المايك', 'Stop microphone')}</button>}
        </div>
        {err && <Callout title={t('المايك مش شغال', 'Microphone not working')} tone="warning">{err}</Callout>}
        {mic === 'on' && <div>
            <div className="mu-note-big" dir="ltr">{reading ? reading.en : '--'}</div>
            <Caption>{reading ? `${lang === 'ar' ? reading.ar + ' · ' : ''}${reading.f.toFixed(1)} Hz · ${reading.cents > 0 ? '+' : ''}${reading.cents} ${t('سنت', 'cents')}` : t('اعزف نغمة واحدة قريبة من المايك...', 'Play a single note near the microphone...')}</Caption>
            <div className="mu-meter" dir="ltr"><span className="mu-mid" /><span className={'mu-needle' + (inTune ? ' mu-good' : '')} style={{ left: `${50 + cents}%`, opacity: reading ? 1 : 0.25 }} /></div>
            <Caption>{reading ? (inTune ? t('مظبوطة ✓', 'In tune ✓') : reading.cents < 0 ? t('أوطى شوية، شد الوتر', 'A bit flat, tighten the string') : t('أعلى شوية، فك الوتر', 'A bit sharp, loosen the string')) : ''}</Caption>
        </div>}
    </Group>;
}
