'use client';

import { ReactNode, useEffect, useRef, useState } from 'react';

export function MeasuredChart({ children, className = 'h-72 min-w-0' }: { children: ReactNode; className?: string }) {
  const reference = useRef<HTMLDivElement>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const element = reference.current;
    if (!element) return;
    const update = () => {
      const rect = element.getBoundingClientRect();
      setReady(rect.width > 0 && rect.height > 0);
    };
    update();
    const observer = new ResizeObserver(update);
    observer.observe(element);
    window.addEventListener('resize', update);
    return () => {
      observer.disconnect();
      window.removeEventListener('resize', update);
    };
  }, []);

  return <div ref={reference} className={className}>{ready ? children : <div className="h-full w-full" aria-hidden="true" />}</div>;
}
