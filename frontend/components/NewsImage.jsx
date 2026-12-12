'use client';

/**
 * Gambar berita dengan cadangan.
 *
 * Kalau gambar asli gagal dimuat (misal berkas terhapus dari backend), kotak
 * abu-abu kosong tidak pernah tampil: yang muncul adalah bidang biru bergradasi
 * dengan judul berita. Gambar juga lazy-load + async-decode supaya halaman
 * cepat tampil di ponsel.
 */
export default function NewsImage({
  src,
  title = '',
  className = '',
  eager = false,
  sizes,
}) {
  return (
    <span className={`relative block overflow-hidden bg-[#e9eef5] ${className}`}>
      {/* Fallback selalu ada di belakang gambar. */}
      <span
        aria-hidden="true"
        className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-[#1e6fd9] via-[#1558b0] to-[#0d3d7d] p-4 text-center text-[0.8rem] leading-snug font-bold text-white/90"
      >
        <span className="line-clamp-3">{title || 'Pusat P2M Polibatam'}</span>
      </span>

      {src ? (
        /* eslint-disable-next-line @next/next/no-img-element */
        <img
          src={src}
          alt=""
          loading={eager ? 'eager' : 'lazy'}
          decoding="async"
          sizes={sizes}
          className="relative size-full object-cover"
          onError={(event) => {
            // Sembunyikan gambar rusak; fallback di belakangnya yang tampil.
            event.currentTarget.style.display = 'none';
          }}
        />
      ) : null}
    </span>
  );
}
