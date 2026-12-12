'use client';

import { useEffect, useState } from 'react';
import AdminShell from '@/components/AdminShell';
import Icon from '@/components/AdminIcons';
import {
  Alert,
  Button,
  Field,
  Input,
  Loading,
  PageHead,
  Toast,
} from '@/components/AdminUI';
import { adminFetch } from '@/lib/adminSession';

/**
 * VIEW (client) — kelola grafik halaman Statistik.
 *
 * Grafik berasal dari Datawrapper. Admin cukup menempel tautan embed atau ID-nya
 * (mis. https://datawrapper.dwcdn.net/d5xu9/2/ -> id d5xu9, versi 2). ID kosong
 * berarti grafik disembunyikan dari halaman publik.
 */

const KOSONG_BARU = { key: '', title: '', id: '', version: 1, height: 360, width: 600 };

/** Terima URL embed atau ID mentah, kembalikan { id, version }. */
function uraikan(nilai) {
  const teks = String(nilai ?? '').trim();

  if (teks === '') return { id: '', version: null };

  // https://datawrapper.dwcdn.net/d5xu9/2/  atau  .../d5xu9/
  const cocok = teks.match(/dwcdn\.net\/([A-Za-z0-9]+)(?:\/(\d+))?/);
  if (cocok) {
    return { id: cocok[1], version: cocok[2] ? Number(cocok[2]) : null };
  }

  // ID mentah (tanpa garis miring / spasi)
  if (/^[A-Za-z0-9]{3,12}$/.test(teks)) {
    return { id: teks, version: null };
  }

  return { id: '', version: null };
}

export default function AdminStatistikPage() {
  const [data, setData] = useState(null);
  const [asli, setAsli] = useState(null);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState('');

  async function load() {
    const response = await adminFetch('/admin/statistik');

    if (!response.ok) {
      setError(response.message);
      return;
    }

    setData(response.data.data);
    setAsli(response.data.data);
  }

  useEffect(() => {
    load();
  }, []);

  const berubah = Boolean(data && asli && JSON.stringify(data) !== JSON.stringify(asli));

  function ubahChart(index, patch) {
    setData((current) => ({
      ...current,
      charts: current.charts.map((chart, i) => (i === index ? { ...chart, ...patch } : chart)),
    }));
  }

  function tambahChart() {
    setData((current) => ({
      ...current,
      charts: [...current.charts, { ...KOSONG_BARU, key: `grafik${current.charts.length + 1}` }],
    }));
  }

  function hapusChart(index) {
    setData((current) => ({ ...current, charts: current.charts.filter((_, i) => i !== index) }));
  }

  function geser(index, arah) {
    const target = index + arah;
    if (target < 0 || target >= data.charts.length) return;

    setData((current) => {
      const charts = [...current.charts];
      [charts[index], charts[target]] = [charts[target], charts[index]];
      return { ...current, charts };
    });
  }

  async function simpan(event) {
    event.preventDefault();
    setSaving(true);
    setError('');

    const response = await adminFetch('/admin/statistik', { method: 'POST', body: data });
    setSaving(false);

    if (!response.ok) {
      const detail = response.errors ? Object.values(response.errors).flat().join(' ') : '';
      setError(`${response.message} ${detail}`.trim());
      return;
    }

    setToast('Statistik disimpan.');
    await load();
  }

  const aktif = data?.charts.filter((chart) => chart.id).length ?? 0;

  return (
    <AdminShell>
      <Toast message={toast} onClose={() => setToast('')} />

      <PageHead
        breadcrumb="Kelola Statistik"
        title="Kelola Statistik"
        description="Atur grafik yang tampil di halaman Statistik. Setiap grafik memakai ID Datawrapper — tempel tautan embed-nya, sistem mengisikan ID dan versi otomatis."
      >
        <Button variant="outline" icon="external" onClick={() => window.open('/statistik', '_blank')}>
          Lihat halaman
        </Button>
        <Button type="submit" form="form-statistik" icon="save" loading={saving} disabled={!berubah}>
          Simpan
        </Button>
      </PageHead>

      <Alert type="error" message={error} onClose={() => setError('')} />

      {!data ? (
        <Loading text="Memuat pengaturan statistik…" />
      ) : (
        <form id="form-statistik" onSubmit={simpan}>
          <div className="mb-4 grid gap-4 sm:grid-cols-3">
            <Field id="stat-judul" label="Judul halaman">
              <Input
                id="stat-judul"
                value={data.title}
                onChange={(event) => setData({ ...data, title: event.target.value })}
              />
            </Field>

            <Field id="stat-pengunjung" label="Jumlah pengunjung">
              <Input
                id="stat-pengunjung"
                type="number"
                min="0"
                value={data.visitors}
                onChange={(event) => setData({ ...data, visitors: event.target.value })}
              />
            </Field>

            <div className="flex items-end">
              <div className="w-full rounded-xl border border-[#e8edf4] bg-white px-4 py-3">
                <p className="text-[0.7rem] font-bold tracking-[0.05em] text-[#8894a6] uppercase">
                  Grafik tampil
                </p>
                <p className="mt-1 text-[1.3rem] leading-none font-black text-[#0b1d35]">
                  {aktif}
                  <span className="text-[0.85rem] font-bold text-[#8894a6]"> / {data.charts.length}</span>
                </p>
              </div>
            </div>
          </div>

          <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-[0.98rem] font-extrabold text-[#0b1d35]">Daftar Grafik</h2>
              <p className="text-[0.78rem] text-[#8894a6]">
                Kosongkan ID untuk menyembunyikan grafik tanpa menghapusnya.
              </p>
            </div>
            <Button type="button" variant="outline" size="sm" icon="plus" onClick={tambahChart}>
              Tambah grafik
            </Button>
          </div>

          <div className="flex flex-col gap-3">
            {data.charts.map((chart, index) => {
              const embed = chart.id
                ? `https://datawrapper.dwcdn.net/${chart.id}/${chart.version || 1}/`
                : '';

              return (
                <section
                  key={`${chart.key}-${index}`}
                  className={`rounded-xl border bg-white ${chart.id ? 'border-[#e8edf4]' : 'border-dashed border-[#cfd8e3] bg-[#fbfcfe]'
                    }`}
                >
                  <div className="flex flex-wrap items-center gap-2 border-b border-[#f0f3f8] px-4 py-2.5">
                    <span
                      className={`grid size-6 shrink-0 place-items-center rounded-md text-[0.68rem] font-black ${chart.id ? 'bg-[#e8f1ff] text-[#1266d2]' : 'bg-[#f1f4f8] text-[#9aa7b8]'
                        }`}
                    >
                      {index + 1}
                    </span>

                    <span className="min-w-0 flex-1 truncate text-[0.86rem] font-bold text-[#0b1d35]">
                      {chart.title || '(belum diberi judul)'}
                    </span>

                    {!chart.id && (
                      <span className="rounded bg-[#fef4e3] px-2 py-0.5 text-[0.68rem] font-bold text-[#b7791f]">
                        Tersembunyi
                      </span>
                    )}

                    <div className="ml-auto flex gap-1">
                      <button
                        type="button"
                        onClick={() => geser(index, -1)}
                        disabled={index === 0}
                        aria-label="Naikkan"
                        className="grid size-8 place-items-center rounded-lg border border-[#e2e8f0] text-[#5b6675] hover:bg-[#f5f9ff] disabled:opacity-40"
                      >
                        <Icon name="arrowUp" className="size-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => geser(index, 1)}
                        disabled={index === data.charts.length - 1}
                        aria-label="Turunkan"
                        className="grid size-8 place-items-center rounded-lg border border-[#e2e8f0] text-[#5b6675] hover:bg-[#f5f9ff] disabled:opacity-40"
                      >
                        <Icon name="arrowDown" className="size-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => hapusChart(index)}
                        aria-label="Hapus grafik"
                        className="grid size-8 place-items-center rounded-lg border border-[#e2e8f0] text-[#5b6675] transition-colors hover:border-[#f6c6c1] hover:bg-[#fff6f5] hover:text-[#d92d20]"
                      >
                        <Icon name="trash" className="size-3.5" />
                      </button>
                    </div>
                  </div>

                  <div className="grid gap-3 p-4 md:grid-cols-2">
                    <Field id={`judul-${index}`} label="Judul grafik" required>
                      <Input
                        id={`judul-${index}`}
                        value={chart.title}
                        onChange={(event) => ubahChart(index, { title: event.target.value })}
                        placeholder="Contoh: Penelitian dan Pengabdian Internal"
                      />
                    </Field>

                    <Field
                      id={`embed-${index}`}
                      label="Tautan / ID Datawrapper"
                      hint="Tempel tautan embed lengkap, atau isi ID saja."
                    >
                      <Input
                        id={`embed-${index}`}
                        value={chart.id}
                        onChange={(event) => {
                          const { id, version } = uraikan(event.target.value);

                          // Kalau admin menempel URL, isian berubah jadi ID bersih.
                          if (id !== '' && event.target.value.includes('/')) {
                            ubahChart(index, { id, version: version ?? chart.version });
                          } else {
                            ubahChart(index, { id: event.target.value.trim() });
                          }
                        }}
                        placeholder="https://datawrapper.dwcdn.net/xxxxx/1/"
                      />
                    </Field>

                    <div className="grid grid-cols-3 gap-2">
                      <Field id={`versi-${index}`} label="Versi">
                        <Input
                          id={`versi-${index}`}
                          type="number"
                          min="1"
                          value={chart.version}
                          onChange={(event) => ubahChart(index, { version: event.target.value })}
                        />
                      </Field>

                      <Field id={`tinggi-${index}`} label="Tinggi (px)">
                        <Input
                          id={`tinggi-${index}`}
                          type="number"
                          min="120"
                          value={chart.height}
                          onChange={(event) => ubahChart(index, { height: event.target.value })}
                        />
                      </Field>

                      <Field id={`lebar-${index}`} label="Lebar (px)">
                        <Input
                          id={`lebar-${index}`}
                          type="number"
                          min="200"
                          value={chart.width}
                          onChange={(event) => ubahChart(index, { width: event.target.value })}
                        />
                      </Field>
                    </div>

                    {/* Pratinjau */}
                    <div className="min-w-0">
                      {embed ? (
                        <a
                          href={embed}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex h-[104px] items-center justify-center gap-2 rounded-lg border border-[#e8edf4] bg-[#f7f9fc] text-[0.78rem] font-bold text-[#1266d2] hover:border-[#bcd7f8] hover:bg-[#f2f8ff]"
                        >
                          <Icon name="external" className="size-4" />
                          Buka pratinjau grafik
                        </a>
                      ) : (
                        <div className="flex h-[104px] items-center justify-center rounded-lg border border-dashed border-[#cfd8e3] bg-[#fbfcfe] px-3 text-center text-[0.76rem] text-[#8894a6]">
                          Belum ada ID — grafik tidak tampil di halaman publik.
                        </div>
                      )}
                    </div>
                  </div>
                </section>
              );
            })}
          </div>

          <div className="sticky bottom-0 z-10 mt-4 flex flex-wrap items-center gap-2 rounded-xl border border-[#e8edf4] bg-white/95 p-3 shadow-[0_-6px_20px_rgba(11,33,56,0.08)] backdrop-blur">
            <Button type="submit" icon="save" loading={saving} disabled={!berubah}>
              Simpan Statistik
            </Button>
            <Button
              type="button"
              variant="ghost"
              onClick={() => asli && setData(asli)}
              disabled={!berubah || saving}
            >
              Batalkan perubahan
            </Button>
            <span className="ml-auto text-[0.76rem] font-semibold text-[#8894a6]">
              {berubah ? 'Ada perubahan belum disimpan' : 'Belum ada perubahan'}
            </span>
          </div>
        </form>
      )}
    </AdminShell>
  );
}
