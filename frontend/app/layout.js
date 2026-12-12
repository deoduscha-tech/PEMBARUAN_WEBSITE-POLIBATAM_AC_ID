import './globals.css'

export const metadata = {
  title: 'Pusat P2M Polibatam',
  description:
    'Pusat Penelitian dan Pengabdian kepada Masyarakat — Politeknik Negeri Batam',
}

export const viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#0e2d5d',
};

export default function RootLayout({ children }) {
  return (
    <html lang="id">
      <body>{children}</body>
    </html>
  )
}