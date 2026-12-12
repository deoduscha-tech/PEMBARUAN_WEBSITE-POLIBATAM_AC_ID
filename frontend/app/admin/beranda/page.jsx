'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import AdminShell from '@/components/AdminShell';
import Icon from '@/components/AdminIcons';
import { Alert, Button, Field, Input, Loading, PageHead, Toast } from '@/components/AdminUI';
import { adminFetch } from '@/lib/adminSession';

/**
 * VIEW (client) — pengaturan tampilan beranda.
 *
 * Isian dikelompokkan menurut bagian halaman (ticker, slider, daftar berita,
 * sidebar, footer) dan setiap isian menampilkan pratinjau kecil, sehingga admin
 * tahu persis teks mana yang berubah di mana.
 */

const GRUP = [
  {
    key: 'ticker',
    title: 'Baris Berita Berjalan',
    icon: 'beritaTerkini',
    desc: 'Tulisan berjalan di bawah menu beranda.',
    fields: [
      {
        key: 'ticker_label',
        label: 'Teks label',
        type: 'text',
        hint: 'Contoh: Latest Post',
        preview: (v) => `Label biru: “${v || 'Latest Post'}”`,
      },
      {
        key: 'ticker_count',
        label: 'Jumlah berita',
        type: 'number',
        hint: 'Berapa berita yang berjalan.',
        preview: (v) => `${v || 5} berita berjalan`,
      },
    ],
  },
  {
    key: 'slider',
    title: 'Slider Berita Unggulan',
    icon: 'layers',
    desc: 'Gambar besar di bagian atas beranda.',
    fields: [
      {
        key: 'slider_title',
        label: 'Judul bagian',
        type: 'text',
        hint: 'Judul di atas slider.',
        preview: (v) => `“${v || 'Berita Unggulan'}”`,
      },
    ],
  },
  {
    key: 'daftar',
    title: 'Daftar Berita Beranda',
    icon: 'berita',
    desc: 'Berita yang tampil di bawah slider.',
    fields: [
      {
        key: 'home_posts_count',
        label: 'Jumlah berita tampil',
        type: 'number',
        hint: 'Berapa berita di daftar utama.',
        preview: (v) => `${v || 5} berita tampil`,
      },
      {
        key: 'read_more_label',
        label: 'Teks tombol baca',
        type: 'text',
        hint: 'Tombol di bawah tiap berita.',
        preview: (v) => `Tombol: “${v || 'Baca Selengkapnya'}”`,
      },
    ],
  },
  {
    key: 'sidebar',
    title: 'Tab Sidebar',
    icon: 'chart',
    desc: 'Tiga tab di samping slider.',
    fields: [
      { key: 'tab_latest', label: 'Tab 1', type: 'text', hint: 'Urutan terbaru.' },
      { key: 'tab_popular', label: 'Tab 2', type: 'text', hint: 'Paling banyak dibaca.' },
      { key: 'tab_trending', label: 'Tab 3', type: 'text', hint: 'Sedang ramai.' },
    ],
  },
  {
    key: 'missed',
    title: 'Kartu Bawah Beranda',
    icon: 'beranda',
    desc: 'Deretan kartu berita di bagian bawah.',
    fields: [
      {
        key: 'missed_title',
        label: 'Judul bagian',
        type: 'text',
        hint: 'Teks pada label biru.',
        preview: (v) => `“${v || 'You missed'}”`,
      },
      {
        key: 'missed_count',
        label: 'Jumlah kartu',
        type: 'number',
        hint: 'Berapa kartu tampil.',
        preview: (v) => `${v || 4} kartu`,
      },
    ],
  },
  {
    key: 'footer',
    title: 'Footer Semua Halaman',
    icon: 'layers',
    desc: 'Bagian paling bawah setiap halaman.',
    fields: [
      { key: 'footer_title', label: 'Judul footer', type: 'text', hint: 'Teks besar di footer.' },
      { key: 'footer_text', label: 'Keterangan', type: 'text', hint: 'Teks kecil di bawah judul.' },
    ],
  },
];

const SEMUA_FIELD = GRUP.flatMap((grup) => grup.fields);

export default function AdminBerandaPage() {
  const [values, setValues] = useState(null);
  const [asli, setAsli] = useState(null);
  const [status, setStatus] = useState({ type: '', message: '' });
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState('');

  useEffect(() => {
    adminFetch('/admin/pengaturan').then((response) => {
      if (!response.ok) {
        setStatus({ type: 'error', message: response.message });
        return;
      }

      setValues(response.data.data);
      setAsli(response.data.data);
    });
  }, []);

  const berubah = Boolean(values && asli && JSON.stringify(values) !== JSON.stringify(asli));

  async function simpan(event) {
    event.preventDefault();
    setSaving(true);
    setStatus({ type: '', message: '' });

    const response = await adminFetch('/admin/pengaturan', { method: 'PUT', body: values });
    setSaving(false);

    if (!response.ok) {
      setStatus({ type: 'error', message: response.message });
      return;
    }

    setValues(response.data.data);
    setAsli(response.data.data);
    setToast('Pengaturan beranda disimpan.');
  }

  function reset() {
    if (asli) setValues(asli);
  }

  return (
    <AdminShell>
      <Toast message={toast} onClose={() => setToast('')} />

      <PageHead
        breadcrumb="Tampilan Beranda"
        title="Tampilan Beranda"
        description="Atur teks dan jumlah berita yang tampil di halaman depan. Perubahan langsung terlihat setelah disimpan."
      >
        <Button variant="outline" icon="external" onClick={() => window.open('/', '_blank')}>
          Lihat beranda
        </Button>
        <Button type="submit" form="form-beranda" icon="save" loading={saving} disabled={!berubah}>
          Simpan
        </Button>
      </PageHead>

      <Alert type="error" message={status.message} onClose={() => setStatus({ type: '', message: '' })} />

      {!values ? (
        <Loading text="Memuat pengaturan beranda…" />
      ) : (
        <form id="form-beranda" onSubmit={simpan}>
          <div className="mb-4 flex items-start gap-2.5 rounded-xl border border-[#d9e6f8] bg-[#f2f8ff] px-4 py-3">
            <Icon name="berita" className="mt-0.5 size-4 shrink-0 text-[#1266d2]" />
            <p className="text-[0.82rem] leading-relaxed text-[#3a4a60]">
              Untuk memilih <strong>berita mana</strong> yang masuk slider atau kartu bawah, buka{' '}
              <Link href="/admin/berita" className="font-bold text-[#1266d2] hover:underline">
                Kelola Berita
              </Link>{' '}
              lalu aktifkan tombol <em>Slider</em> atau <em>Beranda</em> pada berita tersebut.
            </p>
          </div>

          <div className="grid gap-4 lg:grid-cols-2">
            {GRUP.map((grup) => (
              <section key={grup.key} className="rounded-xl border border-[#e8edf4] bg-white">
                <div className="flex items-center gap-2.5 border-b border-[#f0f3f8] px-5 py-3.5">
                  <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-[#eef4fd] text-[#1266d2]">
                    <Icon name={grup.icon} className="size-4" />
                  </span>
                  <div className="min-w-0">
                    <h2 className="text-[0.9rem] font-extrabold text-[#0b1d35]">{grup.title}</h2>
                    <p className="text-[0.74rem] text-[#8894a6]">{grup.desc}</p>
                  </div>
                </div>

                <div className="grid gap-4 p-5">
                  {grup.fields.map((field) => (
                    <Field
                      key={field.key}
                      id={field.key}
                      label={field.label}
                      hint={field.hint}
                    >
                      <Input
                        id={field.key}
                        type={field.type}
                        min={field.type === 'number' ? 1 : undefined}
                        value={values[field.key] ?? ''}
                        onChange={(event) => setValues({ ...values, [field.key]: event.target.value })}
                      />
                      {field.preview && (
                        <p className="mt-1.5 rounded-md bg-[#f7f9fc] px-2.5 py-1.5 text-[0.74rem] font-semibold text-[#546479]">
                          Tampil: {field.preview(values[field.key])}
                        </p>
                      )}
                    </Field>
                  ))}

                  {/* Pratinjau tab sidebar */}
                  {grup.key === 'sidebar' && (
                    <div className="grid grid-cols-3 overflow-hidden rounded-lg border border-[#e8edf4] text-center">
                      {[values.tab_latest, values.tab_popular, values.tab_trending].map((tab, index) => (
                        <span
                          key={index}
                          className={`px-2 py-2 text-[0.74rem] font-bold ${index === 0
                              ? 'bg-white text-[#0b1d35] shadow-[inset_0_-3px_0_#0d5ec9]'
                              : 'bg-[#f4f7fb] text-[#5b6675]'
                            }`}
                        >
                          {tab || ['Latest', 'Popular', 'Trending'][index]}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </section>
            ))}
          </div>

          {/* Simpan menempel bawah */}
          <div className="sticky bottom-0 z-10 mt-4 flex flex-wrap items-center gap-2 rounded-xl border border-[#e8edf4] bg-white/95 p-3 shadow-[0_-6px_20px_rgba(11,33,56,0.08)] backdrop-blur">
            <Button type="submit" icon="save" loading={saving} disabled={!berubah}>
              Simpan Pengaturan
            </Button>
            <Button type="button" variant="ghost" onClick={reset} disabled={!berubah || saving}>
              Batalkan perubahan
            </Button>
            <span className="ml-auto text-[0.76rem] font-semibold text-[#8894a6]">
              {berubah ? `${SEMUA_FIELD.filter((f) => values[f.key] !== asli?.[f.key]).length} isian diubah` : 'Belum ada perubahan'}
            </span>
          </div>
        </form>
      )}
    </AdminShell>
  );
}
