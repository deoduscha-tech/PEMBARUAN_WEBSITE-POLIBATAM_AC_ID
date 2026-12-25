import Link from 'next/link';
import { apiGet } from '@/lib/api';
import NewsImage from './NewsImage';
import { ambilBahasa, paramBahasa } from '@/lib/bahasa-server';

/**
 * VIEW — bagian "You missed" yang mengambil data dari API Laravel.
 *
 * Beberapa halaman memakai bagian ini. Daripada tiap halaman memanggil API
 * sendiri, komponen ini yang mengambil datanya (Server Component).
 */
export default async function MissedSection({ title = 'You missed' }) {
  const lang = await ambilBahasa();
  const response = await apiGet('/berita', { params: paramBahasa(lang, { limit: 4 }) });
  const cards = response.ok ? (response.data.data ?? []) : [];

  if (cards.length === 0) return null;

  return (
    <section className="wide-inner pb-6">
      <div className="mb-[18px] flex items-end border-b-2 border-line">
        <span className="section-label">{title}</span>
      </div>

      <div className="grid gap-[18px] sm:grid-cols-2 xl:grid-cols-4">
        {cards.map((card) => (
          <article
            key={card.slug}
            className="flex min-h-[190px] flex-col bg-white shadow-card sm:min-h-[210px]"
          >
            <NewsImage src={card.image} title={card.title} className="h-[150px] w-full shrink-0" />
            <Link
              href={`/berita/${card.slug}`}
              className="flex flex-1 flex-col justify-center bg-[#0c2340] p-3.5 text-white transition-colors hover:bg-[#0e2b50]"
              aria-label={card.title}
            >
              <span className="category-chip mb-2 w-fit">{String(card.category).toUpperCase()}</span>
              <h4 className="mb-2 line-clamp-3 text-[0.92rem] leading-snug font-bold text-white">
                {card.title}
              </h4>
              <div className="text-[0.72rem] text-white/80">{card.date}</div>
            </Link>
          </article>
        ))}
      </div>
    </section>
  );
}