'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useBahasa } from '@/lib/bahasa';

// Keep the menu usable immediately; the API response replaces this list with
// the years currently maintained by the backend.
const FALLBACK_YEARS = Array.from({ length: 17 }, (_, index) => 2026 - index).map((year) => ({
  key: String(year),
  label: `TAHUN ${year}`,
  href: `/publikasi?tahun=${year}`,
}));

/** True di layar lebar (lg) tempat menu tampil sejajar. */
function isDesktop() {
  return typeof window !== 'undefined' && window.matchMedia('(min-width: 1024px)').matches;
}

export default function PublikasiDropdown({ active = false }) {
  const [open, setOpen] = useState(false);
  const [items, setItems] = useState(FALLBACK_YEARS);
  const { t, lang } = useBahasa();

  // Satu permintaan ringan di browser, hasilnya dipakai cache sehingga tidak
  // memblokir render halaman.
  useEffect(() => {
    fetch('/api/publikasi', { headers: { Accept: 'application/json' } })
      .then((response) => (response.ok ? response.json() : null))
      .then((payload) => {
        const menu = payload?.data?.menu;
        if (Array.isArray(menu) && menu.length > 0) setItems(menu);
      })
      .catch(() => { });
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
        <Link href="/publikasi" className={`nav-item ${active ? 'active' : ''}`}>
          {t('PUBLIKASI')}
        </Link>
        <button
          type="button"
          onClick={() => setOpen((value) => !value)}
          aria-expanded={open}
          aria-controls="publikasi-nav-submenu"
          aria-label={lang === 'en' ? 'Open Publications submenu' : 'Buka submenu Publikasi'}
          className="nav-caret-btn"
        >
          <svg className="caret" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6" /></svg>
        </button>
      </div>

      {open && (
        <div id="publikasi-nav-submenu" className="nav-submenu publikasi-nav-submenu">
          {items.map((item) => (
            <Link key={item.key ?? item.href} href={item.href} prefetch={false} className="nav-submenu-item" onClick={() => setOpen(false)}>
              {lang === 'en' ? String(item.label).replace('TAHUN', 'YEAR') : item.label}
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
