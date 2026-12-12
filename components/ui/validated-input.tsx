'use client';

import { useId, useState, type InputHTMLAttributes } from 'react';

export function ValidatedInput({ className, ...props }: InputHTMLAttributes<HTMLInputElement>) {
  const id = useId();
  const [message, setMessage] = useState('');
  const updateMessage = (input: HTMLInputElement) => {
    input.checkValidity();
    setMessage(input.validationMessage);
  };
  return <>
    <input
      {...props}
      className={className}
      aria-invalid={message ? true : undefined}
      aria-describedby={message ? id : undefined}
      onBlur={(event) => {
        updateMessage(event.currentTarget);
        props.onBlur?.(event);
      }}
      onInput={(event) => {
        updateMessage(event.currentTarget);
        props.onInput?.(event);
      }}
    />
    {message ? <p id={id} role="alert" className="mt-1 text-xs font-semibold text-danger">{message}</p> : null}
  </>;
}
