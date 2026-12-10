import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Truck Provider Lease-Purchase OS',
  description: 'Private synthetic-data lease-purchase operations foundation'
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
