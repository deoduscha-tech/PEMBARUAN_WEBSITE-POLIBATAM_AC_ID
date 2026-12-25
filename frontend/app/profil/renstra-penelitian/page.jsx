import EditorialPage from '@/components/EditorialPage';
import { apiGet } from '@/lib/api';
import { HalamanBody } from '@/components/HalamanContent';
import { ambilBahasa, paramBahasa } from '@/lib/bahasa-server';

/**
 * VIEW — halaman Renstra Penelitian.
 *
 * Teks dan tautan PDF diambil dari API Laravel /api/halaman/renstra-penelitian
 * (sumber: backend/resources/data/halaman.php), tidak lagi ditulis di sini.
 */
export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Renstra Penelitian — Pusat P2M Polibatam',
};

export default async function RenstraPenelitianPage() {
  const lang = await ambilBahasa();

  // Slug ditulis langsung: halaman ini statis (bukan [slug]), jadi params
  // tidak tersedia dan dulu membuat API dipanggil dengan slug kosong → 404.
  const response = await apiGet('/halaman/renstra-penelitian', { params: paramBahasa(lang) });
  const data = response.ok ? response.data.data : null;

  return (
    <EditorialPage
      slug="profil"
      heading={data?.heading ?? 'Renstra Penelitian'}
      visitors={data ? Number(data.visitors ?? 0).toLocaleString('en-US') : '—'}
    >
      {data ? (
        <HalamanBody data={data} />
      ) : (
        <p>
          Konten halaman ini belum dapat dimuat
          {response.error ? ` (${response.error})` : ''}. Pastikan backend Laravel berjalan.
        </p>
      )}
    </EditorialPage>
  );
}
