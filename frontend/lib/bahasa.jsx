'use client';

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';

/**
 * Bahasa aktif situs: 'id' (Indonesia, bawaan) atau 'en' (Inggris).
 *
 * Pilihan disimpan di localStorage sehingga bertahan saat pindah halaman dan
 * saat membuka kembali situs. Komponen yang butuh terjemahan memakai hook:
 *
 *   const { lang, setLang, t } = useBahasa();
 *   t('MENU_HOME')  -> teks UI sesuai bahasa
 */

export const TEKS = {
  id: {
    BERANDA: 'Beranda',
    INFORMASI: 'INFORMASI',
    PUBLIKASI: 'PUBLIKASI',
    HKI: 'HKI',
    STATISTIK: 'STATISTIK',
    BERDAMPAK: 'BERDAMPAK',
    BERDAMPAK_LENGKAP: 'POLIBATAM UNIVERSITY BERDAMPAK',
    COE: 'Direktori Center of Excellence (COE)',
    SINTA: 'SINTA',
    JURNAL: 'JURNAL',
    PROFIL: 'PROFIL',
    CARI: 'Cari',
    CARI_PLACEHOLDER: 'Cari berita, kegiatan, atau publikasi...',
    TUTUP_CARI: 'Tutup pencarian',
    LOGIN_ADMIN: 'Login Admin',
    WAKTU_BATAM: 'Waktu Batam',
    WIB: 'WIB',
    BACA_SELENGKAPNYA: 'Baca Selengkapnya',
    BUKA_MENU: 'Buka menu',
    TUTUP_MENU: 'Tutup menu',
    LAPORAN_TAHUNAN: 'LAPORAN TAHUNAN P3M TAHUN 2025',
    KONTAK_P3M: 'KONTAK P3M',
    TUPOKSI: 'TUPOKSI',
    RENSTRA: 'RENSTRA PENELITIAN',
    RIP: 'RIP PENGABDIAN',
    KEMBALI_ATAS: 'Kembali ke atas',
    BERITA_TERKAIT: 'Berita Terkait',
    JUMLAH_PENGUNJUNG: 'Jumlah Pengunjung',
    HALAMAN_SEBELUMNYA: 'Halaman sebelumnya',
    HALAMAN_BERIKUTNYA: 'Halaman berikutnya',
    SLIDE_SEBELUMNYA: 'Slide sebelumnya',
    SLIDE_BERIKUTNYA: 'Slide berikutnya',
    UMUM: 'Umum',
    BELUM_ADA: 'Belum ada konten.',
    FOOTER_BAWAAN: 'Proudly powered by WordPress | Theme: Newsup by Themeansar.',
  },
  en: {
    BERANDA: 'Home',
    INFORMASI: 'NEWS',
    PUBLIKASI: 'PUBLICATIONS',
    HKI: 'IPR',
    STATISTIK: 'STATISTICS',
    BERDAMPAK: 'IMPACT',
    BERDAMPAK_LENGKAP: 'POLIBATAM IMPACT UNIVERSITY',
    COE: 'Center of Excellence (COE) Directory',
    SINTA: 'SINTA',
    JURNAL: 'JOURNAL',
    PROFIL: 'PROFILE',
    CARI: 'Search',
    CARI_PLACEHOLDER: 'Search news, events, or publications...',
    TUTUP_CARI: 'Close search',
    LOGIN_ADMIN: 'Admin Login',
    WAKTU_BATAM: 'Batam Time',
    WIB: 'WIB',
    BACA_SELENGKAPNYA: 'Read More',
    BUKA_MENU: 'Open menu',
    TUTUP_MENU: 'Close menu',
    LAPORAN_TAHUNAN: 'P3M ANNUAL REPORT 2025',
    KONTAK_P3M: 'P3M CONTACT',
    TUPOKSI: 'DUTIES & FUNCTIONS',
    RENSTRA: 'RESEARCH STRATEGIC PLAN',
    RIP: 'COMMUNITY SERVICE MASTER PLAN',
    KEMBALI_ATAS: 'Back to top',
    BERITA_TERKAIT: 'Related News',
    JUMLAH_PENGUNJUNG: 'Total Visitors',
    HALAMAN_SEBELUMNYA: 'Previous page',
    HALAMAN_BERIKUTNYA: 'Next page',
    SLIDE_SEBELUMNYA: 'Previous slide',
    SLIDE_BERIKUTNYA: 'Next slide',
    UMUM: 'General',
    BELUM_ADA: 'No content yet.',
    FOOTER_BAWAAN: 'Proudly powered by WordPress | Theme: Newsup by Themeansar.',
  },
};

const Kunci = typeof window !== 'undefined' ? 'p2m_bahasa' : null;

const BahasaContext = createContext({
  lang: 'id',
  setLang: () => {},
  t: (key) => TEKS.id[key] ?? key,
});

export function BahasaProvider({ children }) {
  const [lang, setLangState] = useState('id');

  // Baca pilihan tersimpan setelah mount. Cookie dibaca lebih dulu karena
  // itulah yang dipakai Server Component — kalau localStorage kosong (mis.
  // perangkat lain), cookie mencegah menu tampil berbeda dengan isi halaman.
  useEffect(() => {
    let tersimpan = null;

    try {
      tersimpan = window.localStorage.getItem(Kunci);
    } catch (e) {
      // localStorage diblokir (mode privat) — lanjut ke cookie.
    }

    if (tersimpan !== 'en' && tersimpan !== 'id') {
      const cocok = document.cookie.match(/(?:^|; )p2m_bahasa=([^;]+)/);
      tersimpan = cocok ? decodeURIComponent(cocok[1]) : null;
    }

    if (tersimpan === 'en' || tersimpan === 'id') {
      setLangState(tersimpan);
      document.documentElement.lang = tersimpan;
    }
  }, []);

  // Saat bahasa berubah, atur atribut lang <html> untuk pembaca layar.
  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  const setLang = useCallback((next) => {
    setLangState(next);

    try {
      window.localStorage.setItem(Kunci, next);
    } catch (e) {
      // localStorage bisa diblokir (mode privat) — tetap ganti bahasa di sesi ini.
    }

    // Cookie dipakai Server Component untuk membaca bahasa.
    document.cookie = `p2m_bahasa=${next}; path=/; max-age=31536000; samesite=lax`;
  }, []);

  const t = useCallback((key) => TEKS[lang]?.[key] ?? TEKS.id[key] ?? key, [lang]);

  const value = useMemo(() => ({ lang, setLang, t }), [lang, setLang, t]);

  return <BahasaContext.Provider value={value}>{children}</BahasaContext.Provider>;
}

export function useBahasa() {
  return useContext(BahasaContext);
}

/**
 * Tambahkan ?lang=en ke parameter URL yang sudah ada, tetapi JANGAN ubah ke
 * 'id' (bawaan) supaya URL tetap bersih.
 */
export function denganBahasa(params, lang) {
  const next = new URLSearchParams(params ?? {});
  if (lang === 'en') next.set('lang', 'en');
  else next.delete('lang');
  return next;
}
