import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import { Inter, Instrument_Serif, JetBrains_Mono, Rubik } from 'next/font/google';
import './globals.css';

// Font set A, Matt's pick: Rubik (neon), Instrument Serif italic (accent), Inter (body), JetBrains Mono (mono).
const rubik = Rubik({ subsets: ['latin'], weight: ['700'], variable: '--font-rubik' });
const serif = Instrument_Serif({ subsets: ['latin'], weight: ['400'], style: ['italic'], variable: '--font-instrument' });
const inter = Inter({ subsets: ['latin'], variable: '--font-inter' });
const mono = JetBrains_Mono({ subsets: ['latin'], variable: '--font-jetbrains' });

export const viewport: Viewport = { themeColor: '#06070E' };

export const metadata: Metadata = {
  title: 'Matt · Mathew Joseph',
  description: 'Problems in, products out.',
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    // inline background: the very first paint is the dark room, before any stylesheet arrives
    <html lang="en" className={`${rubik.variable} ${serif.variable} ${inter.variable} ${mono.variable}`} style={{ background: '#06070E', colorScheme: 'dark' }}>
      <head>
        {/* Without JavaScript there is no intro: show the page content directly. */}
        <noscript>
          <style>{'[data-intro]{display:none!important}[data-page]{visibility:visible!important}[data-slot]{opacity:1!important;transform:none!important;filter:none!important}'}</style>
        </noscript>
      </head>
      <body>{children}</body>
    </html>
  );
}
