'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useBahasa } from '@/lib/bahasa';

const FALLBACK_MENU = [
  { key: 'pendaftaran', label: 'PENDAFTARAN HKI', href: '/hki/pendaftaran' },
  ...Array.from({ length: 9 }, (_, index) => 2025 - index).map((year) => ({
    key: String(year),
    label: `TAHUN ${year}`,
    href: `/hki/tahun-${year}`,
  })),
];

/** True di layar lebar (lg) tempat menu tampil sejajar. */
function isDesktop() {
  return typeof window !== 'undefined' && window.matchMedia('(min-width: 1024px)').matches;
}

export default function HkiDropdown({ active = false }) {
  const [open, setOpen] = useState(false);
  const [items, setItems] = useState(FALLBACK_MENU);
  const { t, lang } = useBahasa();

  // Daftar tahun diambil sekali per sesi (cached) supaya tidak menambah
  // permintaan server untuk setiap kali halaman dirender.
  useEffect(() => {
    fetch('/api/hki', { headers: { Accept: 'application/json' } })
      .then((response) => (response.ok ? response.json() : null))
      .then((payload) => {
        const menu = payload?.data?.menu;
        if (Array.isArray(menu) && menu.length > 0) setItems(menu);
      })
      .catch(() => {});
  }, []);

  return (
    <div
      className={`nav-dropdown ${open ? 'open' : ''}`}
      onMouseEnter={() => {
        if (isDesktop()) setOpen(true);
      }}
      onMouseLeave={() => {
        if (isDesktop()) setOpen(false);
      }}
    >
      <div className="nav-dropdown-row">
        <Link href="/hki" className={`nav-item ${active ? 'active' : ''}`}>
          {t('HKI')}
        </Link>
        <button
          type="button"
          onClick={() => setOpen((value) => !value)}
          aria-expanded={open}
          aria-controls="hki-nav-submenu"
          aria-label={lang === 'en' ? 'Open IPR submenu' : 'Buka submenu HKI'}
          className="nav-caret-btn"
        >
          <svg className="caret" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6" /></svg>
        </button>
      </div>

      {open && (
        <div id="hki-nav-submenu" className="nav-submenu max-h-[60vh] overflow-y-auto">
          {items.map((item) => (
            <Link key={item.key ?? item.href} href={item.href} prefetch={false} className="nav-submenu-item" onClick={() => setOpen(false)}>
              {lang === 'en'
                ? String(item.label).replace('TAHUN', 'YEAR').replace('PENDAFTARAN HKI', 'IPR REGISTRATION')
                : item.label}
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
