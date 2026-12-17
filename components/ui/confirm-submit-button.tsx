'use client';

import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';

export function ConfirmSubmitButton({ children, message, className, confirmLabel = 'Confirm action' }: { children: ReactNode; message: string; className?: string; confirmLabel?: string }) {
  const [open, setOpen] = useState(false);
  const formRef = useRef<HTMLFormElement | null>(null);
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const closeDialog = useCallback(() => {
    setOpen(false);
    window.setTimeout(() => triggerRef.current?.focus(), 0);
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') closeDialog();
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [closeDialog, open]);

  return <>
    <button
      type="submit"
      className={className}
      ref={triggerRef}
      onClick={(event) => {
        event.preventDefault();
        formRef.current = event.currentTarget.closest('form');
        setOpen(true);
      }}
    >{children}</button>
    {open && typeof document !== 'undefined' ? createPortal(<div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/55 p-4 backdrop-blur-sm" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) closeDialog(); }}>
      <section role="dialog" aria-modal="true" aria-labelledby="confirm-action-title" className="premium-panel w-full max-w-md rounded-2xl p-5 shadow-elevated" onKeyDown={(event) => {
        if (event.key !== 'Tab') return;
        const focusable = Array.from(event.currentTarget.querySelectorAll<HTMLElement>('button:not([disabled])'));
        if (!focusable.length) return;
        const first = focusable[0]!;
        const last = focusable[focusable.length - 1]!;
        if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
        else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
      }}>
        <h2 id="confirm-action-title" className="text-lg font-bold tracking-tight text-foreground">Confirm consequential action</h2>
        <p className="mt-3 text-sm leading-6 text-muted">{message}</p>
        <div className="mt-5 flex justify-end gap-2">
          <button type="button" autoFocus className="rounded-xl border border-border bg-card px-4 py-2 text-sm font-semibold text-foreground" onClick={closeDialog}>Cancel</button>
          <button type="button" className="rounded-xl bg-gradient-to-r from-blue-600 to-violet-600 px-4 py-2 text-sm font-semibold text-white shadow-glow" onClick={() => {
            const form = formRef.current;
            setOpen(false);
            form?.requestSubmit();
          }}>{confirmLabel}</button>
        </div>
      </section>
    </div>, document.body) : null}
  </>;
}
