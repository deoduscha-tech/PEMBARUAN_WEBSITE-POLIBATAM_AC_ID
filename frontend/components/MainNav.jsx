'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import SearchToggle from './SearchToggle';
import ProfileDropdown from './ProfileDropdown';
import HkiDropdown from './HkiDropdown';
import PublikasiDropdown from './PublikasiDropdown';
import { useBahasa } from '@/lib/bahasa';

const NAV_ITEMS = [
  { key: 'INFORMASI', href: '/informasi' },
  { key: 'PUBLIKASI', href: '/publikasi' },
  { key: 'HKI', href: '/hki' },
  {
    key: 'SINTA',
    href: 'https://sinta.kemdiktisaintek.go.id/affiliations/profile/564',
    external: true,
  },
  { key: 'JURNAL', href: 'https://jurnal.polibatam.ac.id/', external: true },
  { key: 'STATISTIK', href: '/statistik' },
  // Tampil tepat di sebelah kanan "POLIBATAM UNIVERSITY BERDAMPAK".
  // Direktori COE resmi Polibatam (situs PSTEAM), tautan luar.
  {
    key: 'COE',
    href: 'https://psteam.polibatam.ac.id/coe',
    external: true,
    slot: 'after-profil',
  },
];

/**
 * VIEW (client) — menu utama + tombol cari.
 *
 * Ponsel/tablet: satu baris berisi beranda, tombol menu, dan tombol cari;
 * menunya menumpuk ke bawah (selebar layar) saat tombol menu ditekan.
 * Laptop (lg): menu tampil sejajar dalam satu baris, tombol menu disembunyikan.
 */
export default function MainNav({ page = 'home', active = null }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const { t } = useBahasa();

  // Menu menutup sendiri setiap kali pindah halaman.
  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  // Escape menutup menu — kebiasaan pengguna keyboard.
  useEffect(() => {
    if (!open) return undefined;

    const onKey = (event) => {
      if (event.key === 'Escape') setOpen(false);
    };

    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open]);

  return (
    <div className="flex w-full flex-wrap items-center gap-1 lg:w-auto lg:flex-nowrap lg:flex-1">
      <Link
        href="/"
        aria-label="Beranda"
        className={`nav-home ${page === 'home' && pathname === '/' ? 'active' : ''}`}
      >
        <svg className="size-[18px]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M3 10.5 12 3l9 7.5" />
          <path d="M5.5 9.5V20h13V9.5" />
          <path d="M10 20v-5h4v5" />
        </svg>
      </Link>

      {/* Tombol menu + cari, selalu di ujung kanan baris pertama. */}
      <div className="ml-auto flex shrink-0 items-center gap-1.5 lg:order-3">
        <button
          type="button"
          onClick={() => setOpen((value) => !value)}
          aria-expanded={open}
          aria-controls="primary-menu"
          aria-label={open ? t('TUTUP_MENU') : t('BUKA_MENU')}
          className="nav-toggle"
        >
          <svg className="size-[20px]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            {open ? (
              <>
                <path d="M6 6l12 12" />
                <path d="M18 6 6 18" />
              </>
            ) : (
              <>
                <path d="M4 7h16" />
                <path d="M4 12h16" />
                <path d="M4 17h16" />
              </>
            )}
          </svg>
        </button>

        <SearchToggle />
      </div>

      {/* Menu: menumpuk selebar layar di ponsel, sejajar di laptop. */}
      <div
        id="primary-menu"
        className={`nav-links order-last lg:order-2 ${open ? 'open' : ''}`}
      >
        <ProfileDropdown isActive={active === 'profil'} />

        <Link
          className={`nav-item ${active === 'berdampak' ? 'active' : ''}`}
          href="/berdampak"
        >
          {t('BERDAMPAK_LENGKAP')}
        </Link>

        {NAV_ITEMS.filter((item) => item.slot === 'after-profil').map((item) =>
          item.external ? (
            <a
              key={item.key}
              className="nav-item"
              href={item.href}
              target="_blank"
              rel="noopener noreferrer"
            >
              {t(item.key)}
            </a>
          ) : (
            <Link
              key={item.key}
              className={`nav-item ${active === item.href.slice(1) ? 'active' : ''}`}
              href={item.href}
            >
              {t(item.key)}
            </Link>
          ),
        )}

        {NAV_ITEMS.filter((item) => item.slot !== 'after-profil').map((item) =>
          item.key === 'PUBLIKASI' ? (
            <PublikasiDropdown key={item.key} active={active === 'publikasi'} />
          ) : item.key === 'HKI' ? (
            <HkiDropdown key={item.key} active={active === 'hki'} />
          ) : item.external ? (
            <a key={item.key} className="nav-item" href={item.href} target="_blank" rel="noopener noreferrer">
              {t(item.key)}
            </a>
          ) : (
            <Link
              key={item.key}
              className={`nav-item ${active === item.href.slice(1) ? 'active' : ''}`}
              href={item.href}
            >
              {t(item.key)}
            </Link>
          ),
        )}
      </div>
    </div>
  );
}
