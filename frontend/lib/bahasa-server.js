import { cookies } from 'next/headers';

/**
 * Bahasa yang diminta pada permintaan server.
 *
 * Tombol bendera menyimpan pilihan di cookie (selain localStorage) supaya
 * Server Component bisa membacanya saat `router.refresh()`, lalu meminta
 * `?lang=en` ke API Laravel. Tanpa ini, halaman yang dirender di server akan
 * selalu memakai konten Indonesia.
 *
 * Next.js 15+ mewajibkan `cookies()` di-await; di versi lama ia sinkron.
 */
export async function ambilBahasa(searchParamsLang) {
  if (searchParamsLang === 'en' || searchParamsLang === 'id') {
    return searchParamsLang;
  }

  let nilai;

  try {
    const jar = await cookies();
    nilai = jar.get('p2m_bahasa')?.value;
  } catch (e) {
    // Di luar request (mis. build statis) cookies() tidak tersedia.
  }

  return nilai === 'en' ? 'en' : 'id';
}

/** Tambahkan lang ke objek parameter API (hanya bila en). */
export function paramBahasa(lang, params = {}) {
  return lang === 'en' ? { ...params, lang: 'en' } : params;
}
