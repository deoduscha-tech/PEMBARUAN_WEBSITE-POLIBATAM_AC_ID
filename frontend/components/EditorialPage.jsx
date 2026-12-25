import Link from 'next/link';
import SiteHeader from '@/components/SiteHeader';
import SiteFooter from '@/components/SiteFooter';
import MissedSection from '@/components/MissedSection';
import { apiGet } from '@/lib/api';
import { BlokView } from '@/components/BlokView';
import { ambilBahasa, paramBahasa } from '@/lib/bahasa-server';
import { labelBahasa } from '@/lib/label-bahasa';

/**
 * VIEW — komponen bersama untuk semua halaman editorial (profil, informasi,
 * hki, statistik, berdampak, publikasi, arsip tahun).
 *
 * Data berita diambil dari API Laravel, bukan dari berkas lokal.
 */
export default async function EditorialPage({
  slug,
  heading,
  visitors,
  children,
  showPosts = false,
  isPublication = false,
  publicationYear = null,
}) {
  const lang = await ambilBahasa();
  const param = paramBahasa(lang);
  const L = labelBahasa(lang);

  // Berita terbaru untuk blok unggulan & konten publikasi: diambil PARALEL,
  // bukan berurutan, supaya halaman tidak menunggu dua permintaan API
  // satu per satu.
  const [postsResponse, publicationResponse] = await Promise.all([
    showPosts ? apiGet('/berita', { params: { ...param, limit: 3 } }) : Promise.resolve(null),
    isPublication && publicationYear
      ? apiGet('/publikasi', { params: { ...param, tahun: publicationYear } })
      : Promise.resolve(null),
  ]);

  const posts = postsResponse?.ok ? (postsResponse.data.data ?? []) : [];
  const publicationPayload = publicationResponse?.ok ? publicationResponse.data.data : null;
  const publication = publicationPayload?.active ?? null;
  const publicationYears = publicationPayload?.years ?? [];

  // Angka pengunjung publikasi SUDAH tercetak di dalam konten asli dari backend
  // (resources/data/publikasi.php, bagian "Jumlah Pengunjung: xxx"), jadi footer
  // tidak perlu menuliskannya lagi — dulu angkanya tampil dua kali.
  const showVisitors = isPublication ? false : Boolean(visitors);

  // Menu tahun diambil dari data publikasi (17 tahun), bukan 3 tahun yang
  // ditulis mati — dulu sebagian tautan menuju halaman 404.
  const yearMenu = (publicationYears ?? [])
    .filter((year) => Number(year) >= 2012)
    .map((year) => ({
      label: `TAHUN ${year}`,
      href: `/tahun-${year}`,
      key: `tahun${year}`,
    }));

  yearMenu.push({ label: 'TAHUN SEBELUMNYA', href: '/publikasi', key: 'publikasi' });

  return (
    <>
      <SiteHeader page="home" active={slug} />

      <main className="bg-[#efefef] pb-6">
        <h1 className="wide-inner py-6 text-[clamp(1.55rem,2.4vw,2.1rem)] font-black tracking-[-0.03em] text-[#101926] uppercase">
          {heading}
        </h1>

        {isPublication ? (
          <div className="wide-inner mb-4 grid border-line bg-[#f3f3f3] md:grid-cols-[220px_minmax(0,1fr)] lg:grid-cols-[260px_minmax(0,1fr)]">
            <nav className="flex flex-col bg-[#1d2432] py-1 md:max-h-[70vh] md:overflow-y-auto">
              {yearMenu.map((year) => (
                <Link
                  key={year.key}
                  href={year.href}
                  className={`year-item ${year.key === slug ? 'active' : ''}`}
                >
                  {lang === 'en' ? String(year.label).replace('TAHUN SEBELUMNYA', 'PREVIOUS YEARS').replace('TAHUN', 'YEAR') : year.label}
                </Link>
              ))}
            </nav>

            {/* Konten luaran publikasi diambil dari API Laravel
                (/api/publikasi?tahun=...), bukan teks placeholder. */}
            <div className="min-h-[280px] min-w-0 bg-[#efefef] p-4 rich-copy sm:p-6">
              {publication?.blocks?.length > 0 ? (
                <BlokView blocks={publication.blocks} />
              ) : publication?.content ? (
                <div
                  className="publication-original-content"
                  dangerouslySetInnerHTML={{ __html: publication.content }}
                />
              ) : (
                <p>
                  Daftar luaran publikasi penelitian dan pengabdian kepada masyarakat Pusat P2M
                  Politeknik Negeri Batam. Silakan pilih tahun pada menu di samping untuk melihat
                  data publikasi terkait.
                </p>
              )}
            </div>
          </div>
        ) : (
          <div className="wide-inner mb-4 border-line bg-[#f3f3f3] p-4 rich-copy sm:p-6">
            {children}
          </div>
        )}

        {posts.length > 0 && (
          <div className="wide-inner mb-4 border-line bg-[#f3f3f3]">
            {posts.map((post) => (
              <div className="story-row" key={post.slug}>
                <Link
                  href={`/berita/${post.slug}`}
                  className="story-thumb !border-line bg-cover bg-center"
                  style={{ backgroundImage: `url('${post.image}')` }}
                  aria-label={post.title}
                />
                <div className="story-copy min-w-0">
                  <span className="category-chip">
                    {String(post.category).toUpperCase()}
                  </span>
                  <h3 className="mt-2.5">
                    <Link href={`/berita/${post.slug}`}>{post.title}</Link>
                  </h3>
                  <p className="mb-3 text-[1.05rem] leading-relaxed text-muted">{post.excerpt}</p>
                  <Link className="read-more" href={`/berita/${post.slug}`}>
                    {L('BACA_SELENGKAPNYA')}
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}

        {showVisitors && (
          <div className="wide-inner pb-6 text-[1.12rem] font-bold">
            {L('JUMLAH_PENGUNJUNG')}: {visitors}
          </div>
        )}

        <MissedSection />
      </main>

      <SiteFooter />
    </>
  );
}