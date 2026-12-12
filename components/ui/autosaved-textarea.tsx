'use client';

import { useEffect, useId, useRef, useState, type TextareaHTMLAttributes } from 'react';

export function AutosavedTextarea({ storageKey, ...props }: TextareaHTMLAttributes<HTMLTextAreaElement> & { storageKey: string }) {
  const ref = useRef<HTMLTextAreaElement>(null);
  const validationId = useId();
  const [message, setMessage] = useState('');

  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    try {
      const saved = sessionStorage.getItem(storageKey);
      if (saved && !element.value) element.value = saved;
    } catch { /* local drafts are optional */ }
    const form = element.closest('form');
    const clearDraft = () => {
      try { sessionStorage.removeItem(storageKey); } catch { /* local drafts are optional */ }
    };
    form?.addEventListener('submit', clearDraft);
    return () => form?.removeEventListener('submit', clearDraft);
  }, [storageKey]);

  return <>
    <textarea
      {...props}
      ref={ref}
      aria-invalid={message ? true : undefined}
      aria-describedby={message ? validationId : undefined}
      onBlur={(event) => {
        event.currentTarget.checkValidity();
        setMessage(event.currentTarget.validationMessage);
        props.onBlur?.(event);
      }}
      onInput={(event) => {
        event.currentTarget.checkValidity();
        setMessage(event.currentTarget.validationMessage);
        try {
          if (event.currentTarget.value) sessionStorage.setItem(storageKey, event.currentTarget.value);
          else sessionStorage.removeItem(storageKey);
        } catch { /* local drafts are optional */ }
        props.onInput?.(event);
      }}
    />
    {message ? <p id={validationId} role="alert" className="mt-1 text-xs font-semibold text-danger">{message}</p> : null}
    <p className="mt-1 text-xs text-muted">Draft is autosaved privately in this browser tab and removed after a valid submission.</p>
  </>;
}
