'use client';

import Link from 'next/link';
import { useState } from 'react';
import { ArrowUpRight, Menu, X } from 'lucide-react';
import { site } from '@/lib/content';

const links = [
  { href: '#about', label: 'About', index: '01' },
  { href: '#skills', label: 'Stack', index: '02' },
  { href: '#projects', label: 'Projects', index: '03' },
  { href: '#contact', label: 'Contact', index: '04' },
];

export function Navigation() {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);

  return (
    <>
      <header className="site-nav">
        <div className="nav-inner">
          <Link href="#home" className="nav-brand" onClick={close} aria-label={`${site.name}, kembali ke atas`}>
            <span className="brand-mark">{/* eslint-disable-next-line @next/next/no-img-element */}<img src="/me.png" alt="" width={40} height={40} /></span>
            <span className="brand-name">ALFATH<br /><small>NURRAHMAN</small></span>
          </Link>
          <nav className="nav-links" aria-label="Navigasi utama">
            {links.map((link) => (
              <a href={link.href} key={link.href}>
                <small>{link.index}</small>{link.label}
              </a>
            ))}
          </nav>
          <a className="nav-cta" href={`mailto:${site.email}`} data-cursor="Email">
            LET&apos;S TALK <ArrowUpRight size={14} strokeWidth={1.8} />
          </a>
          <button
            className="nav-menu-button"
            type="button"
            onClick={() => setOpen((value) => !value)}
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={open ? 'Tutup menu' : 'Buka menu'}
          >
            {open ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </header>

      <div className={`mobile-menu ${open ? 'is-open' : ''}`} id="mobile-menu" aria-hidden={!open}>
        <div className="mobile-menu-inner">
          <p className="mobile-menu-kicker">NAVIGATE THE SPACE</p>
          {links.map((link) => (
            <a href={link.href} key={link.href} onClick={close} tabIndex={open ? 0 : -1}>
              <small>{link.index}</small><span>{link.label}</span><ArrowUpRight size={18} />
            </a>
          ))}
          <a className="mobile-menu-mail" href={`mailto:${site.email}`} onClick={close} tabIndex={open ? 0 : -1}>{site.email}</a>
        </div>
      </div>
      <button className={`mobile-menu-backdrop ${open ? 'is-open' : ''}`} type="button" onClick={close} aria-label="Close navigation menu" tabIndex={open ? 0 : -1} />
    </>
  );
}
