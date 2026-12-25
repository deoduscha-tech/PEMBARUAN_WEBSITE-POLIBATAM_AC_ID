import MainNav from './MainNav';
import LanguageToggle from './LanguageToggle';
import { ambilBahasa } from '@/lib/bahasa-server';

/**
 * Header situs — Server Component.
 *
 * Isinya statis (tanggal/jam dirender di server), hanya menu responsif
 * (MainNav) dan panel cari yang dikirim ke browser sebagai komponen client.
 */

// Dibuat sekali, bukan per render — Intl.DateTimeFormat relatif mahal.
const dateFormatter = new Intl.DateTimeFormat('id-ID', {
  day: 'numeric',
  month: 'long',
  year: 'numeric',
  timeZone: 'Asia/Jakarta',
});

const dateFormatterEn = new Intl.DateTimeFormat('en-GB', {
  day: 'numeric',
  month: 'long',
  year: 'numeric',
  timeZone: 'Asia/Jakarta',
});

const timeFormatter = new Intl.DateTimeFormat('id-ID', {
  hour: '2-digit',
  minute: '2-digit',
  hour12: false,
  timeZone: 'Asia/Jakarta',
});

export default async function SiteHeader({ page = 'home', active = null }) {
  const now = new Date();
  const lang = await ambilBahasa();
  const dateText = (lang === 'en' ? dateFormatterEn : dateFormatter).format(now);
  const timeText = timeFormatter.format(now);

  return (
    <header>
      {/* Top utility bar — admin entry sits at the far right. */}
      <div className="w-full border-b border-white/10 bg-[#081d35] py-1.5 sm:py-2">
        <div className="page-inner flex flex-wrap items-center justify-between gap-x-3 gap-y-1.5">
          <div className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-0.5 text-[12px] font-bold tracking-[0.01em] text-[#dfeafc] sm:gap-x-3 sm:text-[15px]">
            <span className="truncate">{lang === 'en' ? 'Batam Time' : 'Waktu Batam'} · {dateText}</span>
            <span className="shrink-0 opacity-80">{timeText} WIB</span>
          </div>

          {/* Aksi kanan: pilih bahasa + panel admin. */}
          <div className="flex shrink-0 items-center gap-2">
            <LanguageToggle />

            {/* Panel admin di front end ini (/admin). */}
            <a
              href="/admin"
              title="Masuk ke workspace admin"
              className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.07] py-1 pr-3 pl-2 text-[11.5px] font-bold tracking-[0.02em] text-[#dfeafc]/85 transition-all duration-200 hover:border-white/30 hover:bg-white/15 hover:text-white sm:gap-2 sm:py-1.5 sm:pr-3.5 sm:pl-2.5 sm:text-[12.5px]"
            >
              <svg className="size-[13px] sm:size-[14px]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <rect x="4" y="10.5" width="16" height="9.5" rx="2" />
                <path d="M8 10.5V7a4 4 0 1 1 8 0v3.5" />
              </svg>
              {lang === 'en' ? 'Admin Login' : 'Login Admin'}
            </a>
          </div>
        </div>
      </div>

      {/* Hero / branding */}
      <div className="hero-wrap">
        <div className="page-inner relative z-[1] flex min-h-[86px] items-center justify-start gap-3 py-3 sm:min-h-[104px] sm:gap-4">
          <div className="site-logo" role="img" aria-label="Logo Pusat P2M Polibatam" />
          <h1 className="relative z-[1] m-0 text-[clamp(1.45rem,4.6vw,2.4rem)] leading-[1.08] font-extrabold tracking-[-0.03em] text-white/95 [text-shadow:0_4px_18px_rgba(0,0,0,0.25)]">
            Pusat P2M Polibatam
          </h1>
        </div>
      </div>

      {/* Primary navigation (menu + tombol cari, lihat MainNav) */}
      <nav className="nav-bar relative" aria-label="Navigasi utama">
        <MainNav page={page} active={active} />
      </nav>
    </header>
  );
}
