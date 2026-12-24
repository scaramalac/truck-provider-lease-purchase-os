import type { Metadata } from 'next';
import Script from 'next/script';
import { Inter } from 'next/font/google';
import './globals.css';

const inter = Inter({ subsets: ['latin'], variable: '--font-inter', display: 'swap' });

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Truck Provider Lease-Purchase OS',
  description: 'Private synthetic-data lease-purchase operations foundation'
};

const themeBoot = `(()=>{try{const stored=localStorage.getItem('tp-theme')||'system';const system=window.matchMedia('(prefers-color-scheme: dark)').matches;const dark=stored==='dark'||(stored==='system'&&system);document.documentElement.classList.toggle('dark',dark);document.documentElement.dataset.theme=stored;}catch(error){}})();`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={inter.variable} suppressHydrationWarning>
      <body>
        <Script id="theme-boot" strategy="beforeInteractive" dangerouslySetInnerHTML={{ __html: themeBoot }} />
        {children}
      </body>
    </html>
  );
}
