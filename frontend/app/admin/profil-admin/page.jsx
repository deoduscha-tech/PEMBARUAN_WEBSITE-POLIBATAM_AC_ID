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
  Panel,
  Toast,
} from '@/components/AdminUI';
import { adminFetch } from '@/lib/adminSession';

/**
 * VIEW (client) — profil administrator.
 *
 * Dua hal yang bisa diubah: nama tampilan dan kata sandi. Kata sandi baru
 * benar-benar tersimpan di server (hash) dan langsung berlaku untuk login
 * berikutnya — dulu panel hanya memverifikasi sandi lama lalu menampilkan pesan
 * "harus diubah oleh pemilik server", sehingga tidak ada yang berubah.
 */
export default function ProfilAdminPage() {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');

  const [name, setName] = useState('');
  const [simpanNama, setSimpanNama] = useState(false);

  const [sandi, setSandi] = useState({ lama: '', baru: '', konfirmasi: '' });
  const [lihatSandi, setLihatSandi] = useState(false);
  const [simpanSandi, setSimpanSandi] = useState(false);
  const [sandiError, setSandiError] = useState('');
  const [toast, setToast] = useState('');

  async function load() {
    const response = await adminFetch('/admin/profil-admin');

    if (!response.ok) {
      setError(response.message);
      return;
    }

    setData(response.data.data);
    setName(response.data.data.name ?? '');
  }

  useEffect(() => {
    load();
  }, []);

  async function kirimNama(event) {
    event.preventDefault();
    setSimpanNama(true);
    setError('');

    const response = await adminFetch('/admin/profil-admin', { method: 'PUT', body: { name } });
    setSimpanNama(false);

    if (!response.ok) {
      setError(response.message);
      return;
    }

    setData((current) => ({ ...current, name: response.data.data.name }));
    window.localStorage.setItem('p2m_admin_name', response.data.data.name);
    setToast('Nama tampilan diperbarui.');
  }

  async function kirimSandi(event) {
    event.preventDefault();
    setSandiError('');

    if (sandi.baru.length < 8) {
      setSandiError('Kata sandi baru minimal 8 karakter.');
      return;
    }

    if (sandi.baru !== sandi.konfirmasi) {
      setSandiError('Ulangi kata sandi baru dengan tepat.');
      return;
    }

    if (sandi.baru === sandi.lama) {
      setSandiError('Kata sandi baru harus berbeda dari kata sandi saat ini.');
      return;
    }

    setSimpanSandi(true);

    const response = await adminFetch('/admin/ganti-sandi', {
      method: 'POST',
      body: {
        sandi_lama: sandi.lama,
        sandi_baru: sandi.baru,
        konfirmasi: sandi.konfirmasi,
      },
    });

    setSimpanSandi(false);

    if (!response.ok) {
      const detail = response.errors ? Object.values(response.errors).flat().join(' ') : '';
      setSandiError(`${response.message} ${detail}`.trim());
      return;
    }

    setSandi({ lama: '', baru: '', konfirmasi: '' });
    setData((current) => ({ ...current, default_password: false }));
    setToast('Kata sandi berhasil diperbarui.');
  }

  /* ------------------------------------------------------------------ */

  return (
    <AdminShell>
      <Toast message={toast} onClose={() => setToast('')} />

      <PageHead
        breadcrumb="Profil Admin"
        title="Profil Admin"
        description="Ubah nama yang tampil di panel dan perbarui kata sandi akun administrator."
      />

      <Alert type="error" message={error} onClose={() => setError('')} />

      {!data ? (
        <Loading text="Memuat profil admin…" />
      ) : (
        <div className="grid gap-4 xl:grid-cols-[minmax(0,320px)_minmax(0,1fr)]">
          {/* --- Kartu identitas --- */}
          <div className="flex flex-col gap-4">
            <section className="overflow-hidden rounded-xl border border-[#e8edf4] bg-white">
              <div className="h-20 bg-gradient-to-br from-[#1266d2] to-[#0b2f63]" />

              <div className="-mt-10 px-5 pb-5 text-center">
                <span className="mx-auto grid size-20 place-items-center rounded-full border-4 border-white bg-gradient-to-br from-[#2f8bf0] to-[#1266d2] text-[1.9rem] font-black text-white shadow-[0_6px_18px_rgba(18,102,210,0.35)]">
                  {data.avatar_initial}
                </span>

                <h2 className="mt-2.5 text-[1.06rem] font-extrabold text-[#0b1d35]">{data.name}</h2>
                <p className="text-[0.82rem] text-[#8894a6]">@{data.username}</p>

                <span className="mt-2.5 inline-flex items-center gap-1.5 rounded-full bg-[#e8f1ff] px-3 py-1 text-[0.72rem] font-extrabold text-[#1266d2]">
                  <Icon name="shield" className="size-3.5" />
                  {data.role}
                </span>

                <dl className="mt-4 space-y-2 border-t border-[#f0f3f8] pt-3.5 text-left">
                  <div className="flex items-center justify-between gap-2 text-[0.82rem]">
                    <dt className="flex items-center gap-1.5 text-[#8894a6]">
                      <Icon name="clock" className="size-3.5" /> Terakhir masuk
                    </dt>
                    <dd className="font-bold text-[#33445c]">{data.terakhir_masuk}</dd>
                  </div>
                  <div className="flex items-center justify-between gap-2 text-[0.82rem]">
                    <dt className="flex items-center gap-1.5 text-[#8894a6]">
                      <Icon name="shield" className="size-3.5" /> Status akun
                    </dt>
                    <dd className="font-bold text-[#0e8a4f]">Aktif</dd>
                  </div>
                  <div className="flex items-center justify-between gap-2 text-[0.82rem]">
                    <dt className="flex items-center gap-1.5 text-[#8894a6]">
                      <Icon name="check" className="size-3.5" /> Kata sandi
                    </dt>
                    <dd
                      className={`font-bold ${data.default_password ? 'text-[#b7791f]' : 'text-[#0e8a4f]'}`}
                    >
                      {data.default_password ? 'Masih bawaan' : 'Sudah diganti'}
                    </dd>
                  </div>
                </dl>
              </div>
            </section>

            {/* Aktivitas */}
            <Panel title="Aktivitas Konten" desc="Ringkasan isi website saat ini.">
              <div className="grid grid-cols-2 gap-2.5">
                {[
                  { label: 'Total Berita', value: data.stats.total_berita, tone: 'text-[#1266d2]' },
                  { label: 'Terbit', value: data.stats.terbit, tone: 'text-[#0e8a4f]' },
                  { label: 'Draf', value: data.stats.draft, tone: 'text-[#b7791f]' },
                  {
                    label: 'Total Dibaca',
                    value: Number(data.stats.dibaca).toLocaleString('en-US'),
                    tone: 'text-[#6d47d9]',
                  },
                ].map((item) => (
                  <div key={item.label} className="rounded-lg border border-[#f0f3f8] p-3">
                    <p className="text-[0.68rem] font-bold tracking-[0.04em] text-[#8894a6] uppercase">
                      {item.label}
                    </p>
                    <p className={`mt-1 text-[1.2rem] leading-none font-black ${item.tone}`}>
                      {item.value}
                    </p>
                  </div>
                ))}
              </div>
            </Panel>
          </div>

          {/* --- Form --- */}
          <div className="flex flex-col gap-4">
            {data.default_password && (
              <div className="flex items-start gap-2.5 rounded-xl border border-[#fbe3b5] bg-[#fffbf0] px-4 py-3">
                <Icon name="shield" className="mt-0.5 size-4 shrink-0 text-[#b7791f]" />
                <div className="min-w-0">
                  <p className="text-[0.86rem] font-extrabold text-[#7a4c05]">
                    Kata sandi masih memakai nilai bawaan
                  </p>
                  <p className="text-[0.8rem] leading-relaxed text-[#9a6a1e]">
                    Segera ganti kata sandi di bawah agar panel admin tidak bisa dibuka dengan sandi
                    contoh.
                  </p>
                </div>
              </div>
            )}

            <Panel title="Informasi Akun" desc="Nama ini tampil di menu akun dan sapaan dashboard.">
              <form onSubmit={kirimNama} className="space-y-4">
                <Field id="nama" label="Nama tampilan" className="max-w-md">
                  <Input
                    id="nama"
                    value={name}
                    onChange={(event) => setName(event.target.value)}
                    placeholder="Administrator P3M"
                    required
                  />
                </Field>

                <Field
                  id="username"
                  label="Nama pengguna"
                  hint="Nama pengguna login tidak dapat diubah dari panel."
                  className="max-w-md"
                >
                  <Input id="username" value={data.username} readOnly disabled />
                </Field>

                <Button
                  type="submit"
                  icon="check"
                  loading={simpanNama}
                  disabled={!name.trim() || name === data.name}
                >
                  Simpan Nama
                </Button>
              </form>
            </Panel>

            <Panel
              title="Ganti Kata Sandi"
              desc="Minimal 8 karakter. Kata sandi baru langsung berlaku untuk login berikutnya."
            >
              <form onSubmit={kirimSandi} className="space-y-4">
                <Field id="sandi-lama" label="Kata sandi saat ini" className="max-w-md">
                  <Input
                    id="sandi-lama"
                    type={lihatSandi ? 'text' : 'password'}
                    value={sandi.lama}
                    onChange={(event) => setSandi({ ...sandi, lama: event.target.value })}
                    autoComplete="current-password"
                    placeholder="••••••••"
                  />
                </Field>

                <div className="grid gap-4 sm:grid-cols-2">
                  <Field
                    id="sandi-baru"
                    label="Kata sandi baru"
                    hint="Minimal 8 karakter."
                  >
                    <Input
                      id="sandi-baru"
                      type={lihatSandi ? 'text' : 'password'}
                      value={sandi.baru}
                      onChange={(event) => setSandi({ ...sandi, baru: event.target.value })}
                      autoComplete="new-password"
                      placeholder="••••••••"
                    />
                  </Field>

                  <Field id="konfirmasi" label="Ulangi kata sandi baru">
                    <Input
                      id="konfirmasi"
                      type={lihatSandi ? 'text' : 'password'}
                      value={sandi.konfirmasi}
                      onChange={(event) => setSandi({ ...sandi, konfirmasi: event.target.value })}
                      autoComplete="new-password"
                      placeholder="••••••••"
                    />
                  </Field>
                </div>

                <label className="flex w-fit cursor-pointer items-center gap-2 text-[0.8rem] font-semibold text-[#5b6675]">
                  <input
                    type="checkbox"
                    checked={lihatSandi}
                    onChange={(event) => setLihatSandi(event.target.checked)}
                    className="size-4 accent-[#1266d2]"
                  />
                  Tampilkan kata sandi
                </label>

                {sandiError && (
                  <p className="flex items-start gap-1.5 rounded-lg bg-[#fff6f5] px-3 py-2 text-[0.8rem] font-semibold text-[#b42318]">
                    <Icon name="x" className="mt-0.5 size-3.5 shrink-0" strokeWidth={3} />
                    {sandiError}
                  </p>
                )}

                <Button
                  type="submit"
                  variant="dark"
                  icon="shield"
                  loading={simpanSandi}
                  disabled={!sandi.lama || !sandi.baru || !sandi.konfirmasi}
                >
                  Perbarui Kata Sandi
                </Button>
              </form>
            </Panel>
          </div>
        </div>
      )}
    </AdminShell>
  );
}
