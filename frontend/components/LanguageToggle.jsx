'use client';

import { useRouter } from 'next/navigation';
import { useBahasa } from '@/lib/bahasa';

/**
 * Tombol pemilih bahasa — bendera Inggris untuk beralih ke English,
 * bendera Indonesia untuk kembali ke Bahasa Indonesia.
 *
 * Saat ditekan: bahasa disimpan (localStorage), atribut lang <html> diperbarui,
 * dan halaman dimuat ulang agar Server Component membaca ulang data dengan
 * ?lang=en. Karena data berita/halaman diambil di server, reload ini yang
 * membuat konten ikut berganti bahasa — bukan hanya labelnya.
 */
export default function LanguageToggle() {
  const { lang, setLang } = useBahasa();
  const router = useRouter();

  function pilih(next) {
    if (next === lang) return;

    // setLang menyimpan ke localStorage + cookie p2m_bahasa.
    setLang(next);

    // Router refresh memicu Server Component mengambil ulang data
    // dengan bahasa baru (cookie sudah terpasang).
    router.refresh();
  }

  return (
    <div
      role="group"
      aria-label="Pilih bahasa / Choose language"
      className="inline-flex items-center rounded-full border border-white/15 bg-white/[0.07] p-0.5 text-[11px] font-bold"
    >
      <button
        type="button"
        onClick={() => pilih('id')}
        aria-pressed={lang === 'id'}
        title="Bahasa Indonesia"
        className={`inline-flex items-center gap-1.5 rounded-full px-2 py-1 transition-colors ${lang === 'id' ? 'bg-white text-[#0b1d35]' : 'text-white/80 hover:text-white'
          }`}
      >
        {/* Bendera Indonesia: merah di atas putih */}
        <svg viewBox="0 0 3 2" className="h-[11px] w-[16px] shrink-0 overflow-hidden rounded-[2px]" aria-hidden="true">
          <rect width="3" height="1" fill="#e11d2e" />
          <rect y="1" width="3" height="1" fill="#ffffff" />
        </svg>
        <span className="hidden sm:inline">ID</span>
        <span className="sr-only">Bahasa Indonesia</span>
      </button>

      <button
        type="button"
        onClick={() => pilih('en')}
        aria-pressed={lang === 'en'}
        title="English"
        className={`inline-flex items-center gap-1.5 rounded-full px-2 py-1 transition-colors ${lang === 'en' ? 'bg-white text-[#0b1d35]' : 'text-white/80 hover:text-white'
          }`}
      >
        {/* Bendera Inggris: Union Jack sederhana */}
        <svg viewBox="0 0 60 30" className="h-[11px] w-[16px] shrink-0 overflow-hidden rounded-[2px]" aria-hidden="true">
          <rect width="60" height="30" fill="#012169" />
          <path d="M0 0l60 30M60 0L0 30" stroke="#fff" strokeWidth="6" />
          <path d="M0 0l60 30M60 0L0 30" stroke="#C8102E" strokeWidth="3.5" />
          <path d="M30 0v30M0 15h60" stroke="#fff" strokeWidth="10" />
          <path d="M30 0v30M0 15h60" stroke="#C8102E" strokeWidth="6" />
        </svg>
        <span className="hidden sm:inline">EN</span>
        <span className="sr-only">English</span>
      </button>
    </div>
  );
}
