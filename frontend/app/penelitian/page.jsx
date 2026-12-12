import RisetPage from '@/components/RisetPage';

export const metadata = {
  title: 'Penelitian - Pusat P2M Polibatam',
  description:
    'Kegiatan penelitian dan skema pendanaan di lingkungan Pusat Penelitian dan Pengabdian kepada Masyarakat Politeknik Negeri Batam.',
};

// Cache singkat supaya halaman tampil instan.
export const revalidate = 60;

export default function PenelitianPage() {
  return <RisetPage slug="penelitian" />;
}