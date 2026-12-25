'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import NewsImage from './NewsImage';
import { useBahasa } from '@/lib/bahasa';

/**
 * VIEW (client) — slider unggulan.
 *
 * Butuh state (slide aktif), karena itu komponen client. Datanya dikirim
 * dari Server Component lewat props, jadi tidak ada fetch di sini.
 *
 * Gambar memakai <img loading="lazy"> sehingga hanya slide pertama yang
 * dimuat saat halaman dibuka; sisanya menyusul saat halaman di-scroll.
 * Di ponsel slide bisa digeser dengan jari (swipe).
 */
export default function FeaturedSlider({ slides = [] }) {
  const [active, setActive] = useState(0);
  const { t } = useBahasa();
  const touchStart = useRef(null);

  const go = useCallback(
    (next) => setActive((next + slides.length) % slides.length),
    [slides.length],
  );

  // Panah kiri/kanan memindah slide saat fokus ada di slider.
  useEffect(() => {
    const onKey = (event) => {
      if (event.key === 'ArrowLeft') go(active - 1);
      if (event.key === 'ArrowRight') go(active + 1);
    };

    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [active, go]);

  if (slides.length === 0) return null;

  function onTouchStart(event) {
    touchStart.current = event.touches[0].clientX;
  }

  function onTouchEnd(event) {
    if (touchStart.current === null) return;

    const delta = event.changedTouches[0].clientX - touchStart.current;
    touchStart.current = null;

    // Abaikan sentuhan kecil (mis. hanya menggulir).
    if (Math.abs(delta) < 40) return;

    go(delta < 0 ? active + 1 : active - 1);
  }

  return (
    <div
      className="feature-frame"
      onTouchStart={onTouchStart}
      onTouchEnd={onTouchEnd}
    >
      <div
        className="feature-track"
        style={{ transform: `translateX(-${active * 100}%)` }}
      >
        {slides.map((slide, index) => (
          <article key={slide.slug} className="feature-slide">
            <div className="feature-image">
              <NewsImage
                src={slide.image}
                title={slide.title}
                eager={index === 0}
                className="absolute inset-0 size-full"
              />
              <div className="feature-overlay">
                <div className="feature-text">
                  <span className="feature-category mb-2 w-fit">{slide.category}</span>
                  <h4 className="feature-title">
                    <Link href={`/berita/${slide.slug}`}>{slide.title}</Link>
                  </h4>
                  <div className="feature-meta">
                    <span>{slide.date}</span>
                    <span className="dot" aria-hidden="true" />
                    <span>{slide.author}</span>
                  </div>
                </div>
              </div>
            </div>
          </article>
        ))}
      </div>

      {slides.length > 1 && (
        <>
          <div className="absolute bottom-3 left-1/2 z-10 flex -translate-x-1/2 gap-2 sm:bottom-5">
            {slides.map((slide, index) => (
              <button
                key={slide.slug}
                type="button"
                onClick={() => go(index)}
                aria-label={`${t('SLIDE_SEBELUMNYA')} ${index + 1}`}
                aria-current={active === index ? 'true' : undefined}
                className={`grid size-8 place-items-center rounded-full text-sm font-bold shadow ${active === index ? 'bg-white text-[#0e5ebf]' : 'bg-black/45 text-white hover:bg-black/65'}`}
              >
                {index + 1}
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={() => go(active - 1)}
            className="feature-nav prev"
            aria-label={t('SLIDE_SEBELUMNYA')}
          >
            &#8249;
          </button>
          <button
            type="button"
            onClick={() => go(active + 1)}
            className="feature-nav next"
            aria-label={t('SLIDE_BERIKUTNYA')}
          >
            &#8250;
          </button>
        </>
      )}
    </div>
  );
}
