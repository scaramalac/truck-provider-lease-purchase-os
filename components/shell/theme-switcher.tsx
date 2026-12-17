'use client';

import { useEffect, useState } from 'react';
import { Monitor, Moon, Sun } from 'lucide-react';
import { clsx } from 'clsx';

type Theme = 'light' | 'dark' | 'system';
const options = [
  ['light', Sun, 'Light'],
  ['dark', Moon, 'Dark'],
  ['system', Monitor, 'System']
] as const;

function applyTheme(theme: Theme) {
  const system = window.matchMedia('(prefers-color-scheme: dark)').matches;
  const dark = theme === 'dark' || (theme === 'system' && system);
  document.documentElement.classList.toggle('dark', dark);
  document.documentElement.dataset.theme = theme;
}

export function ThemeSwitcher() {
  const [theme, setTheme] = useState<Theme>('system');
  useEffect(() => {
    const stored = (localStorage.getItem('tp-theme') as Theme | null) ?? 'system';
    // eslint-disable-next-line react-hooks/set-state-in-effect -- hydrate the persisted theme selection once after mount
    setTheme(stored);
    applyTheme(stored);
    const media = window.matchMedia('(prefers-color-scheme: dark)');
    const listener = () => {
      const current = (localStorage.getItem('tp-theme') as Theme | null) ?? 'system';
      if (current === 'system') applyTheme('system');
    };
    media.addEventListener('change', listener);
    return () => media.removeEventListener('change', listener);
  }, []);
  return <div className="flex rounded-xl border border-border bg-card p-1 shadow-sm" role="group" aria-label="Theme selection">
    {options.map(([value, Icon, label]) => <button key={value} type="button" aria-pressed={theme === value} title={`${label} theme`} onClick={() => { localStorage.setItem('tp-theme', value); setTheme(value); applyTheme(value); }} className={clsx('inline-flex h-8 w-8 items-center justify-center rounded-lg text-muted transition hover:bg-panel hover:text-foreground focus-visible:outline-white', theme === value && 'bg-primary text-white shadow-sm hover:bg-primary hover:text-white')}>
      <Icon className="h-4 w-4" aria-hidden="true" /><span className="sr-only">{label}</span>
    </button>)}
  </div>;
}
