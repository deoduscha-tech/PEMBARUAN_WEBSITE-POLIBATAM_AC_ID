/**
 * Label UI untuk Server Component, dipilih menurut bahasa.
 *
 * Dipakai agar halaman yang dirender di server (tupoksi, statistik, hki, ...)
 * juga berganti bahasa saat tombol bendera Inggris ditekan — bukan hanya
 * komponen client.
 */
export const LABEL = {
  id: {
    JUMLAH_PENGUNJUNG: 'Jumlah Pengunjung',
    BACA_SELENGKAPNYA: 'Baca Selengkapnya',
    BERITA_TERKAIT: 'Berita Terkait',
    LIHAT: 'Lihat',
    UNDUH: 'Unduh',
    SKEMA_PENDANAAN: 'Skema & Pendanaan',
    PANDUAN_UNDUHAN: 'Panduan & Unduhan',
    TIDAK_ADA_INFO: 'Tidak ada informasi ditemukan.',
    HASIL_PENCARIAN: 'Hasil pencarian',
    SLIDE_SEBELUMNYA: 'Slide sebelumnya',
    SLIDE_BERIKUTNYA: 'Slide berikutnya',
    TAITAN_SEBELUMNYA: 'Halaman sebelumnya',
    TAUTAN_BERIKUTNYA: 'Halaman berikutnya',
    LIHAT_SEMUA: 'Lihat semua',
    TAHUN: 'TAHUN',
    PILIH_TAHUN: 'Pilih Tahun',
    PENDAFTARAN_HKI: 'Pendaftaran HKI',
  },
  en: {
    JUMLAH_PENGUNJUNG: 'Total Visitors',
    BACA_SELENGKAPNYA: 'Read More',
    BERITA_TERKAIT: 'Related News',
    LIHAT: 'View',
    UNDUH: 'Download',
    SKEMA_PENDANAAN: 'Schemes & Funding',
    PANDUAN_UNDUHAN: 'Guidelines & Downloads',
    TIDAK_ADA_INFO: 'No information found.',
    HASIL_PENCARIAN: 'Search results',
    SKEMA_PENGABDIAN: 'Schemes & Funding',
    LIHAT_SEMUA: 'View all',
    TAHUN: 'YEAR',
    PILIH_TAHUN: 'Select Year',
    PENDAFTARAN_HKI: 'IPR Registration',
  },
};

export function labelBahasa(lang) {
  return (kunci) => LABEL[lang]?.[kunci] ?? LABEL.id[kunci] ?? kunci;
}
