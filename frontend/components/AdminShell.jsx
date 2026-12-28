'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { getToken, getAdminName, logoutSession } from '@/lib/adminSession';
import Icon from '@/components/AdminIcons';
import AdminNotifications from '@/components/AdminNotifications';
import AdminAccountMenu from '@/components/AdminAccountMenu';

/**
 * VIEW (client) — kerangka panel admin.
 *
 * Menu dikelompokkan menurut pekerjaan admin (Buat Konten, Kelola Halaman,
 * Pengaturan) supaya tidak perlu menebak di mana halaman berada. Tiap menu
 * diberi keterangan singkat yang tampil saat kursor diarahkan.
 */

const GRUP = [
  {
    title: 'Ringkasan',
    items: [{ label: 'Dashboard', href: '/admin', icon: 'dashboard', desc: 'Angka & aktivitas' }],
  },
  {
    title: 'Buat Konten',
    items: [
      {
        label: 'Berita',
        href: '/admin/berita',
        icon: 'berita',
        desc: 'Tulis, terbitkan, unggulan',
        aksi: { label: 'Tambah', href: '/admin/berita?aksi=tambah' },
      },
      {
        label: 'HKI',
        href: '/admin/hki',
        icon: 'hki',
        desc: 'Data HKI per tahun',
      },
      {
        label: 'Publikasi',
        href: '/admin/publikasi',
        icon: 'publikasi',
        desc: 'Luaran per tahun',
      },
      {
        label: 'Statistik',
        href: '/admin/statistik',
        icon: 'chart',
        desc: 'Grafik halaman statistik',
      },
    ],
  },
  {
    title: 'Kelola Halaman',
    items: [
      {
        label: 'Profil & Halaman',
        href: '/admin/profil',
        icon: 'profil',
        desc: 'Profil, kontak, tupoksi',
      },
      {
        label: 'Tampilan Beranda',
        href: '/admin/beranda',
        icon: 'beranda',
        desc: 'Teks & jumlah berita',
      },
    ],
  },
  {
    title: 'Laporan',
    items: [
      {
        label: 'Laporan & Unduhan',
        href: '/admin/laporan',
        icon: 'download',
        desc: 'Excel & PDF',
      },
    ],
  },
  {
    title: 'Pengaturan',
    items: [
      {
        label: 'Profil Admin',
        href: '/admin/profil-admin',
        icon: 'users',
        desc: 'Nama & kata sandi',
      },
    ],
  },
];

const SEMUA_MENU = GRUP.flatMap((grup) => grup.items);

export default function AdminShell({ children }) {
  const router = useRouter();
  const pathname = usePathname();
  const [ready, setReady] = useState(false);
  const [name, setName] = useState('');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [cari, setCari] = useState('');
  const cariRef = useRef(null);

  useEffect(() => {
    if (!getToken()) {
      router.replace('/admin/login');
      return;
    }

    setName(getAdminName());
    setReady(true);
  }, [router]);

  // Tutup menu ponsel setiap kali pindah halaman.
  useEffect(() => {
    setSidebarOpen(false);
  }, [pathname]);

  // Ctrl/Cmd + K membuka pencarian menu admin.
  useEffect(() => {
    const onKey = (event) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        cariRef.current?.focus();
      }
    };

    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, []);

  function logout() {
    // Cabut token dulu (DELETE /api/auth/login) lalu hapus sesi di browser.
    logoutSession().finally(() => router.replace('/admin/login'));
  }

  if (!ready) {
    return (
      <div className="grid min-h-screen place-items-center bg-[#f3f5f9]">
        <div className="flex items-center gap-3 rounded-xl border border-[#e3e8f0] bg-white px-5 py-4">
          <span className="size-4 animate-spin rounded-full border-2 border-[#1266d2]/25 border-t-[#1266d2]" />
          <p className="text-[0.88rem] font-bold text-[#5b6675]">Memeriksa sesi…</p>
        </div>
      </div>
    );
  }

  const activeKey =
    SEMUA_MENU.slice()
      .reverse()
      .find((item) => (item.href === '/admin' ? pathname === '/admin' : pathname.startsWith(item.href)))
      ?.href ?? '/admin';

  const initial = (name || 'Admin').trim().charAt(0).toUpperCase();
  const hasilCari = cari.trim()
    ? SEMUA_MENU.filter((item) =>
      `${item.label} ${item.desc}`.toLowerCase().includes(cari.trim().toLowerCase()),
    )
    : [];

  return (
    <div className="min-h-screen bg-[#f3f5f9] lg:flex">
      {/* Latar gelap saat menu dibuka di ponsel */}
      {sidebarOpen && (
        <div
          role="presentation"
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 z-30 bg-[#0b1d35]/45 backdrop-blur-sm lg:hidden"
        />
      )}

      {/* --- Sidebar --- */}
      <aside
        aria-label="Menu admin"
        className={`shrink-0 flex-col bg-[#0b2138] lg:flex lg:min-h-screen lg:w-[264px] ${sidebarOpen ? 'fixed inset-y-0 left-0 z-40 flex w-[280px] max-w-[86vw] overflow-y-auto' : 'hidden'
          }`}
      >
        {/* Logo */}
        <div className="flex h-[68px] shrink-0 items-center gap-3 border-b border-white/10 px-4">
          <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-gradient-to-br from-[#2f8bf0] to-[#1266d2] text-[0.66rem] font-black tracking-[0.02em] text-white shadow-[0_4px_12px_rgba(30,111,217,0.45)]">
            P2M
          </span>
          <span className="min-w-0 flex-1">
            <span className="block truncate text-[0.9rem] leading-tight font-extrabold text-white">
              Panel Admin
            </span>
            <span className="block text-[0.64rem] font-semibold tracking-[0.06em] text-white/45 uppercase">
              Pusat P2M Polibatam
            </span>
          </span>
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            aria-label="Tutup menu"
            className="grid size-8 shrink-0 place-items-center rounded-lg text-white/60 hover:bg-white/10 hover:text-white lg:hidden"
          >
            <Icon name="x" className="size-4" />
          </button>
        </div>

        <nav className="flex flex-1 flex-col gap-4 overflow-y-auto px-3 py-4">
          {GRUP.map((grup) => (
            <div key={grup.title}>
              <p className="mb-1.5 px-3 text-[0.62rem] font-black tracking-[0.14em] text-white/35 uppercase">
                {grup.title}
              </p>

              <div className="flex flex-col gap-0.5">
                {grup.items.map((item) => {
                  const active = item.href === activeKey;

                  return (
                    <div key={item.href}>
                      <Link
                        href={item.href}
                        aria-current={active ? 'page' : undefined}
                        className={`group relative flex items-center gap-2.5 rounded-lg px-3 py-2.5 transition-colors ${active ? 'bg-white/12 text-white' : 'text-white/70 hover:bg-white/6 hover:text-white'
                          }`}
                      >
                        {active && (
                          <span className="absolute top-1/2 -left-3 h-6 w-[3px] -translate-y-1/2 rounded-r bg-[#3d97f5]" />
                        )}
                        <Icon
                          name={item.icon}
                          className={`size-[17px] shrink-0 ${active ? 'text-[#5aa9ff]' : 'text-white/55 group-hover:text-white/80'}`}
                        />
                        <span className="min-w-0 flex-1">
                          <span className="block text-[0.84rem] font-bold">{item.label}</span>
                          <span className="block truncate text-[0.68rem] font-medium text-white/40">
                            {item.desc}
                          </span>
                        </span>
                      </Link>

                      {item.aksi && (
                        <Link
                          href={item.aksi.href}
                          title={`${item.aksi.label} ${item.label.toLowerCase()}`}
                          className="mt-0.5 ml-3 flex items-center gap-1.5 rounded px-3 py-1.5 text-[0.72rem] font-bold text-white/45 transition-colors hover:text-white"
                        >
                          <Icon name="plus" className="size-3" strokeWidth={2.8} />
                          {item.aksi.label} {item.label.toLowerCase()}
                        </Link>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          ))}

          {/* Pintasan ke website publik */}
          <div className="mt-auto border-t border-white/10 pt-3">
            <Link
              href="/"
              target="_blank"
              className="flex items-center gap-2.5 rounded-lg px-3 py-2.5 text-[0.8rem] font-bold text-white/60 transition-colors hover:bg-white/8 hover:text-white"
            >
              <Icon name="external" className="size-[15px] shrink-0" />
              Lihat Website
            </Link>
          </div>
        </nav>

        {/* Akun */}
        <div className="shrink-0 border-t border-white/10 p-3">
          <Link
            href="/admin/profil-admin"
            className="mb-2 flex items-center gap-2.5 rounded-lg bg-white/5 px-2.5 py-2 transition-colors hover:bg-white/10"
            title="Buka Profil Admin"
          >
            <span className="grid size-8 shrink-0 place-items-center rounded-full bg-gradient-to-br from-[#2f8bf0] to-[#1266d2] text-[0.78rem] font-black text-white">
              {initial}
            </span>
            <span className="min-w-0 flex-1">
              <span className="block truncate text-[0.8rem] font-bold text-white">{name || 'Admin'}</span>
              <span className="block text-[0.66rem] text-white/45">Administrator</span>
            </span>
          </Link>

          <button
            type="button"
            onClick={logout}
            className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-[0.8rem] font-bold text-white/60 transition-colors hover:bg-white/8 hover:text-white"
          >
            <Icon name="logout" className="size-[15px]" />
            Keluar
          </button>
        </div>
      </aside>

      {/* --- Isi --- */}
      <div className="min-w-0 flex-1">
        <header className="sticky top-0 z-20 flex h-[64px] items-center gap-2 border-b border-[#e3e8f0] bg-white/95 px-3 backdrop-blur md:px-6">
          <button
            type="button"
            onClick={() => setSidebarOpen(true)}
            aria-label="Buka menu"
            className="grid size-10 shrink-0 place-items-center rounded-lg border border-[#e3e8f0] text-[#33445c] hover:bg-[#f5f9ff] lg:hidden"
          >
            <Icon name="menu" className="size-[18px]" />
          </button>

          {/* Pencarian menu admin (bukan pencarian berita) */}
          <div className="relative hidden max-w-[420px] flex-1 sm:block">
            <Icon name="search" className="pointer-events-none absolute top-1/2 left-3 size-[17px] -translate-y-1/2 text-[#9aa7b8]" />
            <input
              ref={cariRef}
              type="search"
              value={cari}
              onChange={(event) => setCari(event.target.value)}
              placeholder="Cari menu (Ctrl+K)…"
              aria-label="Cari menu admin"
              className="h-10 w-full rounded-lg border border-[#e3e8f0] bg-[#f7f9fc] pr-3 pl-10 text-[0.86rem] text-[#33445c] outline-none transition-colors placeholder:text-[#9aa7b8] focus:border-[#3d97f5] focus:bg-white"
            />

            {hasilCari.length > 0 && (
              <ul className="absolute top-[calc(100%+6px)] left-0 z-40 w-full overflow-hidden rounded-xl border border-[#e3e8f0] bg-white shadow-[0_16px_40px_rgba(11,33,56,0.16)]">
                {hasilCari.map((item) => (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      onClick={() => setCari('')}
                      className="flex items-center gap-2.5 px-3.5 py-2.5 text-[0.84rem] font-semibold text-[#33445c] hover:bg-[#f5f9ff]"
                    >
                      <Icon name={item.icon} className="size-4 text-[#8894a6]" />
                      {item.label}
                      <span className="ml-auto text-[0.72rem] text-[#9aa7b8]">{item.desc}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="ml-auto flex items-center gap-1.5 sm:gap-2">
            <Link
              href="/"
              target="_blank"
              className="hidden items-center gap-1.5 rounded-lg border border-[#e3e8f0] px-3 py-2 text-[0.78rem] font-bold text-[#33445c] transition-colors hover:border-[#c7d6e8] hover:bg-[#f5f9ff] md:inline-flex"
            >
              <Icon name="external" className="size-[14px]" />
              Lihat Website
            </Link>

            <AdminNotifications />

            <div className="border-l border-[#e3e8f0] pl-1.5 sm:pl-2.5">
              <AdminAccountMenu name={name || 'Admin'} onLogout={logout} />
            </div>
          </div>
        </header>

        <main className="mx-auto w-full max-w-[1240px] p-3 sm:p-5 md:p-6">{children}</main>
      </div>
    </div>
  );
}
