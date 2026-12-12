'use client';

import { useEffect, useState } from 'react';
import AdminShell from '@/components/AdminShell';
import Icon from '@/components/AdminIcons';
import { Alert, Button, Loading, PageHead, Select, Toast } from '@/components/AdminUI';
import { adminFetch, getToken } from '@/lib/adminSession';

/**
 * VIEW (client) — unduh laporan Excel & PDF.
 *
 * Unduhan memakai <a href> biasa (bukan fetch) supaya browser menampilkan
 * dialog simpan berkas. Token dikirim lewat ?token= karena tautan unduhan
 * dibuka langsung oleh browser tanpa header Authorization.
 */

const IKON = {
  statistik: 'chart',
  berita: 'berita',
  hki: 'hki',
  publikasi: 'publikasi',
};

const WARNA = {
  statistik: 'bg-[#e8f1ff] text-[#1266d2]',
  berita: 'bg-[#e6f7ee] text-[#0e8a4f]',
  hki: 'bg-[#efeafd] text-[#6d47d9]',
  publikasi: 'bg-[#fef4e3] text-[#b7791f]',
};

export default function AdminLaporanPage() {
  const [laporan, setLaporan] = useState([]);
  const [error, setError] = useState('');
  const [toast, setToast] = useState('');
  const [tahun, setTahun] = useState({});
  const [token, setToken] = useState('');

  useEffect(() => {
    setToken(getToken() ?? '');

    adminFetch('/admin/laporan').then((response) => {
      if (!response.ok) {
        setError(response.message);
        return;
      }

      setLaporan(response.data.data);
    });
  }, []);

  function url(item, format) {
    const pilih = tahun[item.key];
    const params = new URLSearchParams({ format, token });

    if (pilih) params.set('tahun', pilih);

    return `/api/admin/laporan/${item.key}?${params.toString()}`;
  }

  return (
    <AdminShell>
      <Toast message={toast} onClose={() => setToast('')} />

      <PageHead
        breadcrumb="Laporan"
        title="Laporan & Unduhan"
        description="Unduh data website dalam bentuk Excel (untuk diolah) atau PDF (untuk dicetak). Berkas langsung tersimpan di perangkat Anda."
      />

      <Alert type="error" message={error} onClose={() => setError('')} />

      <div className="mb-5 flex items-start gap-2.5 rounded-xl border border-[#d9e6f8] bg-[#f2f8ff] px-4 py-3">
        <Icon name="download" className="mt-0.5 size-4 shrink-0 text-[#1266d2]" />
        <p className="text-[0.82rem] leading-relaxed text-[#3a4a60]">
          Pilih tahun bila ingin mengambil data satu tahun saja. Untuk <strong>Rekap Statistik</strong>,
          tahun tidak dipakai — laporannya selalu berisi ringkasan seluruh data terkini.
        </p>
      </div>

      {laporan.length === 0 && !error ? (
        <Loading text="Memuat daftar laporan…" />
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {laporan.map((item) => (
            <section key={item.key} className="flex flex-col rounded-xl border border-[#e8edf4] bg-white">
              <div className="flex items-start gap-3 border-b border-[#f0f3f8] p-4">
                <span className={`grid size-10 shrink-0 place-items-center rounded-lg ${WARNA[item.key] ?? WARNA.statistik}`}>
                  <Icon name={IKON[item.key] ?? 'chart'} className="size-[18px]" />
                </span>

                <div className="min-w-0 flex-1">
                  <h2 className="text-[0.95rem] font-extrabold text-[#0b1d35]">{item.nama}</h2>
                  <p className="mt-0.5 text-[0.79rem] leading-relaxed text-[#8894a6]">{item.desc}</p>
                </div>
              </div>

              <div className="flex flex-1 flex-col gap-3 p-4">
                {item.tahun.length > 0 ? (
                  <label className="flex flex-wrap items-center gap-2 text-[0.8rem] font-bold text-[#3a4a60]">
                    Tahun
                    <Select
                      value={tahun[item.key] ?? ''}
                      onChange={(event) => setTahun({ ...tahun, [item.key]: event.target.value })}
                      className="h-10 w-auto min-w-[150px] text-[0.84rem]"
                    >
                      <option value="">Semua tahun</option>
                      {item.tahun.map((y) => (
                        <option key={y} value={y}>
                          {y}
                        </option>
                      ))}
                    </Select>
                  </label>
                ) : (
                  <p className="text-[0.8rem] font-semibold text-[#8894a6]">Ringkasan seluruh data</p>
                )}

                <div className="mt-auto flex flex-wrap gap-2">
                  <a
                    href={url(item, 'xlsx')}
                    download
                    className="inline-flex h-10 items-center gap-2 rounded-lg bg-[#0e8a4f] px-4 text-[0.82rem] font-extrabold text-white transition-colors hover:bg-[#0a7040]"
                  >
                    <Icon name="download" className="size-4" />
                    Excel (.xlsx)
                  </a>

                  <a
                    href={url(item, 'pdf')}
                    download
                    className="inline-flex h-10 items-center gap-2 rounded-lg bg-[#b42318] px-4 text-[0.82rem] font-extrabold text-white transition-colors hover:bg-[#911c14]"
                  >
                    <Icon name="publikasi" className="size-4" />
                    PDF
                  </a>

                  <button
                    type="button"
                    onClick={() => {
                      navigator.clipboard
                        ?.writeText(window.location.origin + url(item, 'pdf'))
                        .then(() => setToast('Tautan unduhan PDF disalin.'))
                        .catch(() => setToast('Tidak dapat menyalin tautan.'));
                    }}
                    className="ml-auto inline-flex h-10 items-center gap-1.5 rounded-lg border border-[#e2e8f0] px-3 text-[0.78rem] font-bold text-[#5b6675] hover:bg-[#f5f9ff]"
                    title="Salin tautan unduhan"
                  >
                    <Icon name="copy" className="size-3.5" />
                    Salin tautan
                  </button>
                </div>
              </div>
            </section>
          ))}
        </div>
      )}

      <section className="mt-5 rounded-xl border border-[#e8edf4] bg-white p-5">
        <h2 className="text-[0.95rem] font-extrabold text-[#0b1d35]">Isi tiap laporan</h2>

        <div className="mt-3 grid gap-3 sm:grid-cols-2">
          {[
            { nama: 'Rekap Statistik', isi: 'Total berita, terbit, draf, unggulan, slider, total & rata-rata dibaca, jumlah tahun dan karya HKI, serta tahun publikasi.' },
            { nama: 'Daftar Berita', isi: 'Semua berita: nomor, judul, kategori, tanggal, status, unggulan, jumlah dibaca. Bisa disaring per tahun.' },
            { nama: 'Data HKI', isi: 'Seluruh karya HKI per tahun: judul, jenis, pencipta, dan nomor permohonan.' },
            { nama: 'Data Publikasi', isi: 'Arsip publikasi per tahun: label, jumlah butir, pengunjung, dan status isi.' },
          ].map((row) => (
            <div key={row.nama} className="rounded-lg border border-[#f0f3f8] p-3.5">
              <p className="text-[0.84rem] font-bold text-[#0b1d35]">{row.nama}</p>
              <p className="mt-1 text-[0.78rem] leading-relaxed text-[#6b7787]">{row.isi}</p>
            </div>
          ))}
        </div>
      </section>
    </AdminShell>
  );
}
