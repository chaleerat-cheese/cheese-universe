import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'PolarCaptain Village',
  description: 'A tiny illustrated world by Cheese.',
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}
