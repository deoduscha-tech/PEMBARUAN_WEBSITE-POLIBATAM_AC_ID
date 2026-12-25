'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useBahasa } from '@/lib/bahasa';

const ITEMS = [
  { key: 'LAPORAN_TAHUNAN', href: '/laporan-tahunan' },
  { key: 'KONTAK_P3M', href: '/kontak' },
  { key: 'TUPOKSI', href: '/tupoksi' },
  { key: 'RENSTRA', href: '/profil/renstra-penelitian' },
  { key: 'RIP', href: '/profil/rip-pengabdian' },
];

/** True di layar lebar (lg, 1024px ke atas) tempat menu tampil sejajar. */
function isDesktop() {
  return typeof window !== 'undefined' && window.matchMedia('(min-width: 1024px)').matches;
}

export default function ProfileDropdown({ isActive = false }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  const { t } = useBahasa();

  useEffect(() => {
    const closeOutside = (event) => {
      if (!ref.current?.contains(event.target)) setOpen(false);
    };
    const closeEscape = (event) => {
      if (event.key === 'Escape') setOpen(false);
    };

    document.addEventListener('click', closeOutside);
    document.addEventListener('keydown', closeEscape);

    return () => {
      document.removeEventListener('click', closeOutside);
      document.removeEventListener('keydown', closeEscape);
    };
  }, []);

  return (
    <div
      ref={ref}
      className={`nav-dropdown ${open ? 'open' : ''}`}
      onMouseEnter={() => {
        if (isDesktop()) setOpen(true);
      }}
      onMouseLeave={() => {
        if (isDesktop()) setOpen(false);
      }}
    >
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-expanded={open}
        aria-controls="profile-submenu"
        className={`nav-item profile-trigger ${isActive ? 'active' : ''}`}
      >
        {t('PROFIL')}
        <svg className="caret" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M6 9l6 6 6-6" />
        </svg>
      </button>

      {open && (
        <div id="profile-submenu" className="nav-submenu">
          {ITEMS.map((item) => (
            <Link key={item.href} href={item.href} prefetch={false} className="nav-submenu-item" onClick={() => setOpen(false)}>
              {t(item.key)}
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
