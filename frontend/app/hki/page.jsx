import Link from 'next/link';
import SiteHeader from '@/components/SiteHeader';
import SiteFooter from '@/components/SiteFooter';
import MissedSection from '@/components/MissedSection';
import { apiGet } from '@/lib/api';
import { HalamanBody } from '@/components/HalamanContent';
import { ambilBahasa, paramBahasa } from '@/lib/bahasa-server';
import { labelBahasa } from '@/lib/label-bahasa';

export const metadata = { title: 'HKI — Pusat P2M Polibatam' };

export const dynamic = 'force-dynamic';

export default async function HkiPage() {
  const lang = await ambilBahasa();
  const param = paramBahasa(lang);
  const L = labelBahasa(lang);

  // Pengantar HKI bisa disunting dari panel admin (/admin/profil -> hki).
  const [response, halaman] = await Promise.all([
    apiGet('/hki', { params: param }),
    apiGet('/halaman/hki', { params: param }),
  ]);
  const menu = response.ok ? response.data?.data?.menu ?? [] : [];
  const content = response.ok ? response.data?.data?.content : null;
  const pageData = halaman.ok ? halaman.data?.data : null;
  const visitors = pageData?.visitors ?? (response.ok ? response.data?.data?.views ?? 8490 : null);

  return (
    <>
      <SiteHeader page="home" active="hki" />
      <main className="bg-[#efefef] pb-6">
        <h1 className="wide-inner py-6 text-[clamp(1.55rem,2.4vw,2.1rem)] font-black tracking-[-0.03em] text-[#101926] uppercase">
          {pageData?.heading ?? 'HKI'}
        </h1>

        <div className="wide-inner mb-4 border border-line bg-white p-6 rich-copy">
          {pageData ? (
            <HalamanBody data={pageData} />
          ) : content ? (
            <div dangerouslySetInnerHTML={{ __html: content }} />
          ) : (
            <p>
              Hak Kekayaan Intelektual (HKI) merupakan bagian dari komitmen Polibatam University
              Berdampak dalam mendorong lahirnya karya intelektual yang terlindungi dan bermanfaat
              bagi masyarakat serta industri.
            </p>
          )}
        </div>

        <div className="wide-inner mb-4">
          <div className="mb-[18px] flex items-end border-b-2 border-line"><span className="section-label">Pilih Tahun</span></div>
          <div className="flex flex-wrap gap-2">
            <Link href="/hki/pendaftaran" className="rounded-full border border-[#c9d2de] bg-white px-4 py-2 text-[0.78rem] font-bold tracking-[0.02em] text-[#3b4757] uppercase transition-colors hover:bg-[#eaf1ff]">Pendaftaran HKI</Link>
            {menu.map((year) => (
              <Link key={year.key} href={year.href} className="rounded-full border border-[#c9d2de] bg-white px-4 py-2 text-[0.78rem] font-bold tracking-[0.02em] text-[#3b4757] uppercase transition-colors hover:bg-[#eaf1ff]">{year.label}</Link>
            ))}
          </div>
        </div>

        {visitors !== null && <div className="wide-inner mb-4"><div className="border border-line bg-white p-5 text-[1.12rem] font-bold text-[#0b1d35]">{L('JUMLAH_PENGUNJUNG')}: {Number(visitors).toLocaleString('en-US')}</div></div>}
        <MissedSection />
      </main>
      <SiteFooter />
    </>
  );
}
