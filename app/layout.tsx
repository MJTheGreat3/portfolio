import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import './globals.css';

export const metadata: Metadata = {
  title: 'Matt · Mathew Joseph',
  description: 'Problems in, products out.',
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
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
