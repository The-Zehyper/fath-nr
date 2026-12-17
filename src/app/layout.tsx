import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import { Space_Grotesk } from 'next/font/google';
import './globals.css';

const spaceGrotesk = Space_Grotesk({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-space-grotesk',
});

export const metadata: Metadata = {
  title: 'Alfath Nurrahman — Digital Portfolio',
  description:
    'Portfolio personal Alfath Nurrahman — pelajar yang tertarik pada web, eksperimen digital, musik, dan hal-hal baru.',
  applicationName: 'Alfath Nurrahman Portfolio',
  icons: { icon: '/icon.svg', shortcut: '/icon.svg' },
  keywords: ['Alfath Nurrahman', 'portfolio', 'web development', 'creative coding', 'Indonesia'],
  authors: [{ name: 'Alfath Nurrahman' }],
  openGraph: {
    title: 'Alfath Nurrahman — Digital Portfolio',
    description: 'A personal space for projects, experiments, and things in motion.',
    type: 'website',
    locale: 'id_ID',
    images: [{ url: '/me.png', width: 1080, height: 1080, alt: 'Portrait of Alfath Nurrahman' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Alfath Nurrahman — Digital Portfolio',
    description: 'A personal space for projects, experiments, and things in motion.',
    images: ['/me.png'],
  },
  robots: {
    index: true,
    follow: true,
  },
};

export const viewport: Viewport = {
  themeColor: '#0A2540',
  width: 'device-width',
  initialScale: 1,
};

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="id" className={spaceGrotesk.variable}>
      <body>
        <div className="noise-overlay" aria-hidden="true" />
        {children}
      </body>
    </html>
  );
}
