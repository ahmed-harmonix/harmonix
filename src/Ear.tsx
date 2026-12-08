import React from 'react';
import { Callout, ChoiceRow, Group, Paragraph, Caption } from '@instinct/files';
import { midiToFreq, playChord, playMidiSeq } from './Audio';
import { SoundNote } from './Sound';
import { useApp } from './Store';

const intervalNames: Record<number, string> = {
    1: 'ثانية صغيرة', 2: 'ثانية كبيرة', 3: 'تالتة صغيرة', 4: 'تالتة كبيرة', 5: 'رابعة تامة', 6: 'ثلاثة تونات (رابعة زائدة)',
    7: 'خامسة تامة', 8: 'سادسة صغيرة', 9: 'سادسة كبيرة', 10: 'سابعة صغيرة', 11: 'سابعة كبيرة', 12: 'أوكتاف',
};
function rnd(a: number, b: number) { return a + Math.floor(Math.random() * (b - a + 1)); }

type Q = { kind: string; root: number; answer: string; semis?: number };

function makeQ(kind: string): Q {
    const root = rnd(55, 70);
    if (kind === 'dir') {
        const s = rnd(1, 9) * (Math.random() < 0.5 ? 1 : -1);
        return { kind, root, semis: s, answer: s > 0 ? 'up' : 'down' };
    }
    if (kind === 'chord') {
        return { kind, root, answer: Math.random() < 0.5 ? 'major' : 'minor' };
    }
    const s = rnd(1, 12);
    return { kind, root, semis: s, answer: String(s) };
}

export function EarTraining() {
    const { rec } = useApp();
    const [kind, setKind] = React.useState('dir');
    const [q, setQ] = React.useState<Q>(() => makeQ('dir'));
    const [picked, setPicked] = React.useState<string | null>(null);
    const [right, setRight] = React.useState(0);
    const [total, setTotal] = React.useState(0);
    const [ok, setOk] = React.useState<boolean | null>(null);
    const [heard, setHeard] = React.useState(false);

    const play = (qq: Q) => {
        let res: boolean;
        if (qq.kind === 'chord') {
            const third = qq.answer === 'major' ? 4 : 3;
            res = playChord([qq.root, qq.root + third, qq.root + 7]);
        } else {
            res = playMidiSeq([{ midi: qq.root }, { midi: qq.root + (qq.semis ?? 0) }], 0.8);
        }
        setOk(res);
        setHeard(true);
    };
    const choose = (v: string) => {
        if (picked || !heard) return;
        setPicked(v);
        rec(kind === 'dir' ? 'ear-dir' : kind === 'chord' ? 'ear-chord' : 'ear-int', v === q.answer);
        setTotal(total + 1);
        if (v === q.answer) setRight(right + 1);
    };
    const switchKind = (k: string) => { setKind(k); setQ(makeQ(k)); setPicked(null); setHeard(false); };
    const options = kind === 'dir'
        ? [{ value: 'up', label: 'التانية أعلى' }, { value: 'down', label: 'التانية أوطى' }]
        : kind === 'chord'
            ? [{ value: 'major', label: 'كبير (مفرح)' }, { value: 'minor', label: 'صغير (حزين)' }]
            : Object.keys(intervalNames).map((k) => ({ value: k, label: intervalNames[Number(k)] }));
    const label = (v: string) => options.find((o) => o.value === v)?.label ?? v;
    return <Group label="تدريب الأذن" heading="اسمع واختار">
        <ChoiceRow label="نوع التدريب" options={[{ value: 'dir', label: 'أعلى ولا أوطى' }, { value: 'int', label: 'الفاصلة' }, { value: 'chord', label: 'كورد كبير ولا صغير' }]} value={kind} onChange={(v: string) => switchKind(v)} />
        <Paragraph>{kind === 'dir' ? 'هتسمع نغمتين ورا بعض. التانية أعلى ولا أوطى من الأولى؟' : kind === 'int' ? 'هتسمع نغمتين ورا بعض، التانية فوق الأولى. اختار المسافة بينهم.' : 'هتسمع تلات نغمات مع بعض. الكورد ده كبير ولا صغير؟'}</Paragraph>
        <div className="mu-row">
            <button type="button" className="file-button" data-variant="primary" onClick={() => play(q)}>{heard ? 'اسمع تاني' : 'اسمع'}</button>
        </div>
        <SoundNote ok={ok} />
        <ChoiceRow label="إجابتك" options={options} value={picked ?? ''} onChange={(v: string) => choose(v)} />
        {!heard && <Caption>اضغط "اسمع" الأول.</Caption>}
        {picked && <Callout title={picked === q.answer ? 'صح' : 'غلط'} tone="note">{picked === q.answer ? label(q.answer) : `الإجابة الصح: ${label(q.answer)}`}</Callout>}
        <div className="mu-row">
            <button type="button" className="file-button" data-variant="primary" disabled={!picked} onClick={() => { const nq = makeQ(kind); setQ(nq); setPicked(null); setHeard(false); }}>سؤال تاني</button>
            <button type="button" className="file-button" data-variant="ghost" onClick={() => { setRight(0); setTotal(0); }}>صفّر النتيجة</button>
        </div>
        <Caption>النتيجة: {right} صح من {total}. النغمات بصوت مولّد بسيط، مش صوت آلة حقيقية.</Caption>
    </Group>;
}
