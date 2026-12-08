import React from 'react';
import { useLocalState } from '@instinct/files';

export type Data = {
    theme: 'light' | 'dark';
    lang: 'ar' | 'en';
    stats: Record<string, [number, number]>;
    known: number[];
    daily: { last: string; score: number; streak: number };
    best: number;
    plan: string[];
    done: boolean[];
    minutes: number;
    bests: Record<string, number>;
    studyDays: string[];
    pomo: Record<string, number>;
    knownX: string[];
};
export const INIT: Data = { theme: 'dark', lang: 'ar', stats: {}, known: [], daily: { last: '', score: 0, streak: 0 }, best: 0, plan: Array(7).fill(''), done: Array(7).fill(false), minutes: 0, bests: {}, studyDays: [], pomo: {}, knownX: [] };

type AppCtx = {
    data: Data;
    t: (ar: string, en: string) => string;
    lang: 'ar' | 'en';
    set: (patch: Partial<Data>) => void;
    rec: (cat: string, ok: boolean) => void;
    persisted: string;
};
const Ctx = React.createContext<AppCtx>(null as unknown as AppCtx);
export const useApp = () => React.useContext(Ctx);

const DARK: Record<string, string> = {
    '--ds-background-1': '#191410', '--ds-background-2': '#0e0b08', '--ds-background-3': '#3a2f4a',
    '--ds-foreground-1': '#f8f2e4', '--ds-foreground-2': 'rgb(248 242 228 / 0.76)', '--ds-foreground-3': 'rgb(248 242 228 / 0.55)',
    '--ds-foreground-4': 'rgb(248 242 228 / 0.26)', '--ds-foreground-5': 'rgb(248 242 228 / 0.07)',
    '--ds-hairline': 'rgb(226 176 74 / 0.20)', '--ds-muted': '#262019', '--ds-on-primary': '#241a06',
    '--ds-hover-strong': 'rgb(226 176 74 / 0.16)', '--ds-scrim': 'rgb(0 0 0 / 0.65)',
    '--ds-teal': '#35e0b8', '--ds-success': '#35e0b8',
    '--mu-a': '#e2b04a', '--mu-b': '#9d7bff', '--mu-c': '#35e0b8', '--mu-g1': 'rgb(226 176 74 / 0.22)', '--mu-g2': 'rgb(157 123 255 / 0.11)', '--mu-shadow': 'rgb(0 0 0 / 0.5)',
    '--mu-gold1': '#fff1c1', '--mu-gold2': '#e2b04a', '--mu-gold3': '#a8741a',
};
const LIGHT: Record<string, string> = {
    '--ds-background-1': '#fffdf6', '--ds-background-2': '#f8f0de', '--ds-foreground-1': '#2b1f45',
    '--ds-foreground-2': 'rgb(43 31 69 / 0.74)', '--ds-foreground-3': 'rgb(43 31 69 / 0.55)', '--ds-hairline': 'rgb(168 116 26 / 0.28)',
    '--ds-muted': '#f3e9d2', '--ds-teal': '#0e9e84', '--ds-on-primary': '#241a06',
    '--mu-a': '#a8741a', '--mu-b': '#6c4cf0', '--mu-c': '#0e9e84', '--mu-g1': 'rgb(226 176 74 / 0.28)', '--mu-g2': 'rgb(108 76 240 / 0.14)', '--mu-shadow': 'rgb(120 90 30 / 0.16)',
    '--mu-gold1': '#8a5f10', '--mu-gold2': '#b8860b', '--mu-gold3': '#6d4a0d',
};

export function StoreProvider({ children }: { children: React.ReactNode }) {
    const [saved, setSaved, status] = useLocalState('mu.v1', INIT as Data);
    const data: Data = { ...INIT, ...(saved as Data) };
    const ref = React.useRef(data);
    ref.current = data;
    const set = (patch: Partial<Data>) => { const nd = { ...ref.current, ...patch }; ref.current = nd; setSaved(nd); };
    const rec = (cat: string, ok: boolean) => {
        const cur = ref.current.stats[cat] ?? [0, 0];
        set({ stats: { ...ref.current.stats, [cat]: [cur[0] + (ok ? 1 : 0), cur[1] + 1] } });
    };
    React.useEffect(() => {
        const root = document.documentElement;
        const P = data.theme === 'dark' ? DARK : LIGHT;
        [...Object.keys(DARK), ...Object.keys(LIGHT)].forEach((k) => { if (P[k]) root.style.setProperty(k, P[k]); else root.style.removeProperty(k); });
        root.style.colorScheme = data.theme;
    }, [data.theme]);
    const lang = data.lang;
    const t = (ar: string, en: string) => (lang === 'ar' ? ar : en);
    const persisted = (status as { message?: string } | undefined)?.message ?? '';
    return <Ctx.Provider value={{ data, t, lang, set, rec, persisted }}>{children}</Ctx.Provider>;
}

// Cairo calendar helpers (Egypt is UTC+2 in winter).
export function cairoToday(): string {
    try { return new Intl.DateTimeFormat('en-CA', { timeZone: 'Africa/Cairo', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date()); } catch { return new Date().toISOString().slice(0, 10); }
}
export function cairoWeekday(): number {
    const [y, m, d] = cairoToday().split('-').map(Number);
    return new Date(Date.UTC(y, m - 1, d)).getUTCDay();
}
export function dayDiff(a: string, b: string): number {
    const f = (x: string) => { const [y, m, d] = x.split('-').map(Number); return Date.UTC(y, m - 1, d) / 86400000; };
    return Math.round(f(b) - f(a));
}

export const SITE_URL = 'https://files.instinct.com/h78ua3uslzf4-harmonix';
