'use client';

import { createContext, ReactNode, useEffect, useRef, useState } from 'react';

export type MeasuredChartSize = { width: number; height: number };
export const MeasuredChartSizeContext = createContext<MeasuredChartSize | null>(null);

export function MeasuredChart({ children, className = 'h-72 min-w-0' }: { children: ReactNode; className?: string }) {
  const reference = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState<MeasuredChartSize | null>(null);

  useEffect(() => {
    const element = reference.current;
    if (!element) return;
    const update = () => {
      const rect = element.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) setSize({ width: Math.round(rect.width), height: Math.round(rect.height) });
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

  return <div ref={reference} className={className}>{size ? <MeasuredChartSizeContext.Provider value={size}>{children}</MeasuredChartSizeContext.Provider> : <div className="h-full w-full" aria-hidden="true" />}</div>;
}
