// Local implementation of the page component kit the app is written against.
// The hosted-File package it originally imported is not published, so these
// components reproduce the same API and look for a self-hosted build.
import React from 'react';
import './ds.css';

type Kids = { children?: React.ReactNode };

export function FileRouter({ children }: Kids) {
    return <>{children}</>;
}

export function FileCard({ children, lang, dir }: Kids & { lang?: string; dir?: string; width?: string }) {
    return <div className="file-card" lang={lang} dir={dir}>{children}</div>;
}

export function Group({ label, heading, children }: Kids & { label?: React.ReactNode; heading?: React.ReactNode }) {
    return <section className="file-group">
        {(label || heading) && <div className="file-group-head">
            {label ? <div className="file-group-label">{label}</div> : null}
            {heading ? <div className="file-group-heading">{heading === true ? label : heading}</div> : null}
        </div>}
        {children}
    </section>;
}

export function Paragraph({ children }: Kids) {
    return <p className="file-p">{children}</p>;
}

export function Caption({ children }: Kids) {
    return <div className="file-caption">{children}</div>;
}

export function Closing({ children }: Kids) {
    return <div className="file-closing">{children}</div>;
}

export function Callout({ title, tone = 'note', children }: Kids & { title?: React.ReactNode; tone?: string }) {
    return <div className="file-callout" data-tone={tone}>
        {title ? <div className="file-callout-title">{title}</div> : null}
        {children}
    </div>;
}

export function Facts({ items }: { items: Array<{ label: React.ReactNode; value: React.ReactNode }> }) {
    return <dl className="file-facts">
        {items.map((it, i) => <div className="file-fact" key={i}>
            <dt>{it.label}</dt>
            <dd>{it.value}</dd>
        </div>)}
    </dl>;
}

export function Rows({ children }: Kids & { numbered?: boolean }) {
    return <div className="file-rows">{children}</div>;
}

export function Row({ number, name, detail, value }: { number?: number; name?: React.ReactNode; detail?: React.ReactNode; value?: React.ReactNode }) {
    return <div className="file-row">
        {typeof number === 'number' ? <span className="file-row-num">{number}</span> : null}
        <span className="file-row-text">
            <span className="file-row-name">{name}</span>
            {detail ? <span className="file-row-detail">{detail}</span> : null}
        </span>
        {value !== undefined && value !== null ? <span className="file-row-value">{value}</span> : null}
    </div>;
}

export function ChoiceRow({ label, options, value, onChange }: {
    label?: React.ReactNode;
    options: Array<{ value: string; label: React.ReactNode }>;
    value?: string;
    onChange?: (v: string) => void;
}) {
    return <div className="file-choice">
        {label ? <div className="file-control-label">{label}</div> : null}
        <div className="file-choice-row" role="group" aria-label={typeof label === 'string' ? label : undefined}>
            {options.map((o) => <button key={o.value} type="button"
                className="file-choice-btn"
                data-selected={o.value === value ? '1' : undefined}
                aria-pressed={o.value === value}
                onClick={() => onChange?.(o.value)}>{o.label}</button>)}
        </div>
    </div>;
}

export function TextField({ label, value, onChange }: { label?: React.ReactNode; value: string; onChange?: (v: string) => void }) {
    return <label className="file-field">
        {label ? <span className="file-control-label">{label}</span> : null}
        <input className="file-input" value={value} onChange={(e) => onChange?.(e.target.value)} />
    </label>;
}

export function Slider({ label, min, max, value, onChange, describe }: {
    label?: React.ReactNode; min: number; max: number; value: number;
    onChange?: (v: number | string) => void; describe?: (v: number) => string;
}) {
    return <div className="file-field">
        {label ? <span className="file-control-label">{label}</span> : null}
        <div className="file-slider">
            <input type="range" min={min} max={max} value={value} onChange={(e) => onChange?.(e.target.value)} />
            <span className="file-slider-value">{describe ? describe(value) : value}</span>
        </div>
    </div>;
}

export function CopyButton({ text, label = 'Copy', variant = 'secondary' }: { text: string; label?: string; variant?: string; compact?: boolean }) {
    const [state, setState] = React.useState<'idle' | 'done' | 'fail'>('idle');
    const copy = async () => {
        try {
            if (navigator.clipboard && window.isSecureContext) { await navigator.clipboard.writeText(text); }
            else {
                const ta = document.createElement('textarea');
                ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0';
                document.body.appendChild(ta); ta.select();
                const ok = document.execCommand('copy'); ta.remove();
                if (!ok) throw new Error('blocked');
            }
            setState('done');
        } catch { setState('fail'); }
        window.setTimeout(() => setState('idle'), 2200);
    };
    return <button type="button" className="file-button" data-variant={variant} onClick={copy}>
        {state === 'done' ? 'اتنسخ ✓' : state === 'fail' ? 'النسخ ممنوع من المتصفح' : label}
    </button>;
}

export function CloseButton({ label = 'إغلاق', onClick }: { label?: string; onClick?: () => void }) {
    return <button type="button" className="file-close" aria-label={label} onClick={onClick}>
        <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path fill="currentColor" d="M6.4 5 5 6.4 10.6 12 5 17.6 6.4 19 12 13.4 17.6 19 19 17.6 13.4 12 19 6.4 17.6 5 12 10.6 6.4 5Z" /></svg>
    </button>;
}

export function TextLink({ href, children }: Kids & { href: string }) {
    return <a className="file-link" href={href} target="_blank" rel="noopener noreferrer">{children}</a>;
}

export function ButtonLink({ href, children, variant = 'secondary' }: Kids & { href: string; variant?: string; compact?: boolean; pill?: boolean }) {
    return <a className="file-button" data-variant={variant} href={href} target="_blank" rel="noopener noreferrer">{children}</a>;
}

export function FileButton({ children, variant = 'secondary', onClick }: Kids & { variant?: string; onClick?: () => void }) {
    return <button type="button" className="file-button" data-variant={variant} onClick={onClick}>{children}</button>;
}

// Device-local persistence with a graceful fallback when storage is blocked.
export function useLocalState<T>(key: string, init: T): [T, (v: T) => void, { message?: string } | undefined] {
    const read = (): T => {
        try {
            const raw = window.localStorage.getItem(key);
            return raw ? ({ ...(init as object), ...JSON.parse(raw) } as T) : init;
        } catch { return init; }
    };
    const [value, setValue] = React.useState<T>(read);
    const [status, setStatus] = React.useState<{ message?: string } | undefined>(undefined);
    const write = (v: T) => {
        setValue(v);
        try { window.localStorage.setItem(key, JSON.stringify(v)); setStatus(undefined); }
        catch { setStatus({ message: 'التخزين على الجهاز مقفول في المتصفح ده، فالتقدم مش هيتحفظ بعد ما تقفل الصفحة.' }); }
    };
    return [value, write, status];
}
