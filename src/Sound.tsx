import React from 'react';
import { Callout, Group, Paragraph } from '@instinct/files';
import { useApp } from './Store';
import { ctxState, getCtx, midiToFreq, peakLevel, tone } from './Audio';

export function SoundCheck() {
    const { t } = useApp();
    const [msg, setMsg] = React.useState('');
    const [tone_, setTone] = React.useState<'idle' | 'ok' | 'blocked' | 'quiet'>('idle');
    const test = async () => {
        const c = getCtx();
        if (!c) { setTone('blocked'); setMsg(t('المتصفح ده مبيدعمش الصوت في الصفحة.', 'This browser does not support audio on the page.')); return; }
        setMsg(t('جاري الاختبار...', 'Testing...'));
        try { await c.resume(); } catch { /* checked below */ }
        tone(midiToFreq(69), 0, 0.9, 0.4);
        let peak = 0;
        let n = 0;
        const poll = window.setInterval(() => {
            peak = Math.max(peak, peakLevel());
            n += 1;
            if (n < 12) return;
            window.clearInterval(poll);
            const st = ctxState();
            if (st !== 'running') { setTone('blocked'); setMsg(t(`المتصفح مانع الصوت (الحالة: ${st}). اضغط الزر تاني.`, `The browser is blocking sound (state: ${st}). Press the button again.`)); }
            else if (peak < 0.02) { setTone('quiet'); setMsg(t('الصوت شغال لكن مفيش إشارة طلعت. اضغط الزر تاني.', 'Audio is on but no signal came out. Press the button again.')); }
            else { setTone('ok'); setMsg(t('المتصفح ولّد الصوت. لو مسمعتش حاجة، تأكد إن الموبايل مش على الصامت وإن الصوت عالي.', 'The browser produced sound. If you hear nothing, check the phone is not on silent and the volume is up.')); }
        }, 30);
    };
    return <Group label={t('الصوت', 'Sound')}>
        <div className="mu-row">
            <button type="button" className="file-button" data-variant="secondary" onClick={() => { void test(); }}>{t('جرّب الصوت (نغمة لا)', 'Test sound (plays an A)')}</button>
        </div>
        {msg && <Callout title={tone_ === 'ok' ? t('الصوت جاهز', 'Sound ready') : tone_ === 'idle' ? t('اختبار', 'Test') : t('في مشكلة في الصوت', 'Sound problem')} tone={tone_ === 'ok' || tone_ === 'idle' ? 'note' : 'warning'}>{msg}</Callout>}
        <Paragraph>{t('الصوت بيشتغل بعد ما تضغط أي زر تشغيل. في الآيفون زر الصامت ممكن يكتمه.', 'Sound starts after you press a play button. On iPhone the silent switch can mute it.')}</Paragraph>
    </Group>;
}

export function SoundNote({ ok }: { ok: boolean | null }) {
    const { t } = useApp();
    if (ok !== false) return null;
    return <Callout title={t('الصوت مش شغال', 'Sound is not working')} tone="warning">{t('المتصفح منع الصوت أو مش بيدعمه. جرّب زر "جرّب الصوت" فوق، أو افتح اللينك في متصفح تاني.', 'The browser blocked audio or does not support it. Try the sound test above, or open the link in another browser.')}</Callout>;
}
