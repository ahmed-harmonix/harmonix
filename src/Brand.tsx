import React from 'react';
import { Group, Paragraph, Caption } from '@instinct/files';
import { useApp } from './Store';

export function Logo({ size = 64 }: { size?: number }) {
    return <svg className="mu-logo" width={size} height={size} viewBox="0 0 100 100" role="img" aria-label="AH" dir="ltr">
        <defs>
            <linearGradient id="mu-g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#fff1c1" /><stop offset="0.5" stopColor="#e2b04a" /><stop offset="1" stopColor="#a8741a" /></linearGradient>
        </defs>
        <path d="M50 4 L90 20 V52 C90 74 72 90 50 97 C28 90 10 74 10 52 V20 Z" fill="#120d1f" stroke="url(#mu-g)" strokeWidth="4" />
        <path d="M50 11 L83 24 V52 C83 70 68 83 50 90 C32 83 17 70 17 52 V24 Z" fill="none" stroke="url(#mu-g)" strokeWidth="1" opacity="0.6" />
        <text x="50" y="62" textAnchor="middle" fontFamily="Georgia, 'Times New Roman', serif" fontWeight="700" fontSize="36" fill="url(#mu-g)">AH</text>
    </svg>;
}

export function Contact() {
    const { t } = useApp();
    return <Group label={t('التواصل', 'Contact')} heading={t('التواصل مع المطور', 'Contact the developer')}>
        <div className="mu-dev">
            <Logo size={84} />
            <div className="mu-dev-name">Ahmed hassan</div>
            <Caption>{t('مطوّر الموقع', 'Site developer')}</Caption>
        </div>
        <Paragraph>{t('عندك اقتراح أو لقيت مشكلة؟ ابعتلي رسالة.', 'Got a suggestion or found a problem? Send me a message.')}</Paragraph>
        <div className="mu-contact-row">
            <a className="mu-contact mu-mail" href="mailto:ahassangad205@gmail.com" target="_blank" rel="noopener noreferrer" aria-label="Gmail">
                <svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true"><path fill="currentColor" d="M3 5h18a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1Zm1.6 2L12 12.6 19.4 7H4.6ZM4 8.7V17h16V8.7l-8 6-8-6Z" /></svg>
                <span>Gmail</span>
            </a>
            <a className="mu-contact mu-wa" href="https://wa.me/201115740975" target="_blank" rel="noopener noreferrer" aria-label="WhatsApp">
                <svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true"><path fill="currentColor" d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 1.8a8.2 8.2 0 1 1-4.2 15.3l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 0 1 12 3.8Zm-3 3.9c-.2 0-.5.1-.7.4-.3.3-.9.9-.9 2.2s1 2.6 1.1 2.8c.1.2 1.9 3 4.7 4.100 2.300.9 2.800.7 3.300.7.500-.1 1.600-.7 1.800-1.300.2-.6.2-1.200.2-1.300-.1-.1-.3-.2-.6-.3l-1.800-.9c-.2-.1-.4-.1-.6.1l-.8 1c-.1.200-.3.200-.6.100-.3-.1-1.200-.4-2.300-1.400-.9-.8-1.400-1.700-1.600-2-.2-.3 0-.4.100-.6l.4-.5c.1-.1.2-.3.300-.4.1-.2 0-.3 0-.5l-.8-1.900c-.2-.5-.4-.5-.6-.5Z" /></svg>
                <span>WhatsApp</span>
            </a>
        </div>
    </Group>;
}
