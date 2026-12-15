import { useEffect, useRef } from 'react';
import type { ReactNode } from 'react';
import type { useProgress } from './storage';
import { time, sourceURL } from './lib';
export type Store = ReturnType<typeof useProgress>;
export const date = (v?: string) => time(v) ? new Date(v!).toLocaleDateString('en-SG', { day: 'numeric', month: 'short', year: 'numeric' }) : 'Date unavailable';
export const checkedTime = (v?: string) => time(v) ? new Date(v!).toLocaleString('en-SG', { timeZone: 'Asia/Singapore', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit', hour12: false }) + ' SGT' : 'not collected';
export const number = (v: number) => new Intl.NumberFormat('en', { notation: 'compact', maximumFractionDigits: 1 }).format(v);
export function External({ url, children }: {
    url: string;
    children: ReactNode;
}) { return <a href={sourceURL(url)} target="_blank" rel="noreferrer">{children} ↗</a>; }
export function Empty({ children }: {
    children: ReactNode;
}) {
    return <div className="empty">
    <span>✧</span>
    <p>{children}</p>
  </div>;
}
export function Dialog({ title, children, close }: {
    title: string;
    children: ReactNode;
    close: () => void;
}) {
    const ref = useRef<HTMLDialogElement>(null);
    useEffect(() => { ref.current?.showModal(); return () => ref.current?.close(); }, []);
    return <dialog ref={ref} className="detail" onCancel={close} onClick={e => {
            if (e.target === e.currentTarget)
                close();
        }}>
    <div className="dialog-top">
      <span className="eyebrow">A LITTLE CLOSER LOOK</span>
      <button aria-label="Close detail" onClick={close}>×</button>
    </div>
    <h2>{title}</h2>{children}</dialog>;
}
export function Heading({ eyebrow, title, children }: {
    eyebrow: string;
    title: string;
    children?: ReactNode;
}) {
    return <header className="page-heading">
    <div className="eyebrow">{eyebrow}</div>
    <h1>{title}</h1>{children && <p>{children}</p>}</header>;
}
