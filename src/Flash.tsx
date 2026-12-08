import React from 'react';
import { ChoiceRow, Group, Caption } from '@instinct/files';
import { maqamat, terms } from './Theory';
import { useApp } from './Store';

function shuffle<T>(a: T[]): T[] { const r = [...a]; for (let i = r.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [r[i], r[j]] = [r[j], r[i]]; } return r; }

type Card = { id: string; front: string; back: string; ltr: boolean };
const THEORY_CARDS: Array<[string, string]> = [
    ['الدييز ♯', 'يرفع النغمة نص تون'], ['البيمول ♭', 'يخفض النغمة نص تون'], ['البيكار ♮', 'يلغي الدييز أو البيمول'],
    ['تون كامل', 'يساوي نصفين (نص تون + نص تون)'], ['ترتيب السلم الكبير', 'تون تون نص تون تون تون نص'], ['الدييزات بالترتيب', 'فا دو صول ري لا مي سي'],
    ['البيمولات بالترتيب', 'سي مي لا ري صول دو فا'], ['الأكورد الكبير', 'أساس + تالتة كبيرة + خامسة تامة'], ['الأكورد الصغير', 'أساس + تالتة صغيرة + خامسة تامة'],
    ['الأوكتاف', '8 درجات و12 نص تون'], ['النوتة البيضاء', 'تساوي سوداوتين'], ['النقطة بعد النوتة', 'تزود نص قيمتها'],
    ['الرباط', 'يجمع مدة نغمتين من نفس الارتفاع'], ['السلم الصغير المرافق', 'يبدأ من الدرجة السادسة للسلم الكبير'], ['القرار (Tonic)', 'الدرجة الأولى في السلم'],
    ['المهيمنة (Dominant)', 'الدرجة الخامسة في السلم'], ['ميزان 4/4', '4 نبضات، والنبضة سوداء'], ['ميزان 3/4', '3 نبضات، والنبضة سوداء'], ['ميزان 6/8', '6 كروشات في الميزان (بتتحس غالبًا نبضتين)'],
    ['مفتاح صول', 'بيلف على الخط التاني من تحت، وده خط صول'],
];

export function Flashcards() {
    const { t, data, set } = useApp();
    const [deck, setDeck] = React.useState('terms');
    const cards: Card[] = React.useMemo(() => deck === 'terms' ? terms.map((x, i) => ({ id: String(i), front: x.t, back: x.a, ltr: true }))
        : deck === 'maqam' ? maqamat.map((m) => ({ id: 'mq:' + m.id, front: `مقام ${m.name}`, back: `على ${m.on}\n${m.ar}\n${m.note}`, ltr: false }))
            : THEORY_CARDS.map((c, i) => ({ id: 'th:' + i, front: c[0], back: c[1], ltr: false })), [deck]);
    const isKnown = (c: Card) => deck === 'terms' ? data.known.includes(Number(c.id)) : data.knownX.includes(c.id);
    const setKnown = (c: Card, k: boolean) => {
        if (deck === 'terms') { const n = Number(c.id); set({ known: k ? Array.from(new Set([...data.known, n])) : data.known.filter((x) => x !== n) }); }
        else set({ knownX: k ? Array.from(new Set([...data.knownX, c.id])) : data.knownX.filter((x) => x !== c.id) });
    };
    const [mode, setMode] = React.useState('all');
    const [order, setOrder] = React.useState<number[]>([]);
    const [pos, setPos] = React.useState(0);
    const [shown, setShown] = React.useState(false);
    React.useEffect(() => { setOrder(shuffle(cards.map((_, i) => i))); setPos(0); setShown(false); }, [deck]);
    const pool = (mode === 'all' ? order : order.filter((i) => !isKnown(cards[i]))).filter((i) => i < cards.length);
    const done = pool.length === 0;
    const cur = done ? null : cards[pool[Math.min(pos, pool.length - 1)]];
    const answer = (knew: boolean) => { if (!cur) return; setKnown(cur, knew); setShown(false); setPos(pos + 1 >= pool.length ? 0 : pos + 1); };
    const knownCount = cards.filter(isKnown).length;
    return <Group label={t('الدراسة', 'Study')} heading={t('بطاقات المراجعة', 'Flashcards')}>
        <ChoiceRow label={t('المجموعة', 'Deck')} options={[{ value: 'terms', label: t(`المصطلحات (${terms.length})`, `Terms (${terms.length})`) }, { value: 'maqam', label: t(`المقامات (${maqamat.length})`, `Maqamat (${maqamat.length})`) }, { value: 'theory', label: t(`قواعد النظرية (${THEORY_CARDS.length})`, `Theory rules (${THEORY_CARDS.length})`) }]} value={deck} onChange={(v: string) => setDeck(v)} />
        <ChoiceRow label={t('البطاقات', 'Cards')} options={[{ value: 'all', label: t('كلها', 'All') }, { value: 'todo', label: t('اللي لسه معرفتهاش', 'Not known yet') }]} value={mode} onChange={(v: string) => { setMode(v); setPos(0); }} />
        {done || !cur ? <div className="mu-card"><div className="mu-card-term">{t('خلصت كل البطاقات! 🎉', 'You know every card! 🎉')}</div></div> : <div className="mu-card" dir={cur.ltr ? 'ltr' : 'rtl'}>
            <div className="mu-card-term">{cur.front}</div>
            {shown ? <div className="mu-card-def" dir="rtl" style={{ whiteSpace: 'pre-line' }}>{cur.back}</div> : <div className="mu-card-hint" dir={t('rtl', 'ltr')}>{t('فكّر في المعنى، وبعدين اكشف.', 'Think of the meaning, then reveal.')}</div>}
        </div>}
        {!done && <div className="mu-row">
            {!shown && <button type="button" className="file-button" data-variant="primary" onClick={() => setShown(true)}>{t('اكشف المعنى', 'Reveal')}</button>}
            {shown && <button type="button" className="file-button" data-variant="primary" onClick={() => answer(true)}>{t('عرفتها ✓', 'I knew it ✓')}</button>}
            {shown && <button type="button" className="file-button" data-variant="secondary" onClick={() => answer(false)}>{t('لسه', 'Not yet')}</button>}
            <button type="button" className="file-button" data-variant="ghost" onClick={() => { setOrder(shuffle(cards.map((_, i) => i))); setPos(0); setShown(false); }}>{t('اخلط البطاقات', 'Shuffle')}</button>
        </div>}
        <Caption>{t(`عارف ${knownCount} من ${cards.length} في المجموعة دي.`, `You know ${knownCount} of ${cards.length} in this deck.`)} {t('الشرح بالعربي. المقامات من مصادر قسم المقامات.', 'Explanations are in Arabic.')}</Caption>
    </Group>;
}
