'use client';

import { useEffect, useMemo, useState, Suspense } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import AdminShell from '@/components/AdminShell';
import BlokEditor from '@/components/BlokEditor';
import Icon from '@/components/AdminIcons';
import {
  Alert,
  Button,
  ConfirmDialog,
  Empty,
  Field,
  Input,
  Loading,
  PageHead,
  Select,
  Switch,
  Textarea,
  Toast,
  UploadGambar,
} from '@/components/AdminUI';
import { adminFetch } from '@/lib/adminSession';

/**
 * VIEW (client) — kelola berita.
 *
 * Dua tampilan dalam satu halaman:
 *   - Daftar : cari, saring, ubah status cepat, ubah/hapus.
 *   - Form   : tambah atau ubah berita (dibuka dari tombol atau tautan
 *              /admin/berita?aksi=tambah).
 *
 * Berbeda dari versi lama, form kini bisa MENGUNGGAH gambar langsung (dulu
 * hanya kolom URL), status terbit jelas terbaca, dan galat per-isian tampil
 * tepat di bawah isiannya.
 */

const KATEGORI_UMUM = ['Informasi', 'Kegiatan', 'Prestasi', 'Pengumuman'];

const FORM_KOSONG = {
  id: null,
  title: '',
  category: 'Informasi',
  author: 'P3M',
  date: new Date().toISOString().slice(0, 10),
  image: '',
  excerpt: '',
  body: '',
  bodyBlocks: [],
  featured: false,
  published: true,
  show_in_slider: true,
  show_in_missed: true,
  sort_order: 0,
};

function tanggalIndonesia(value) {
  if (!value) return '—';
  const [y, m, d] = String(value).slice(0, 10).split('-');
  const bulan = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
  if (!y || !m || !d) return value;
  return `${Number(d)} ${bulan[Number(m) - 1] ?? m} ${y}`;
}

export default function AdminBeritaPage() {
  // useSearchParams() wajib berada di dalam <Suspense> menurut aturan Next.js,
  // kalau tidak halaman gagal di-prerender saat build.
  return (
    <Suspense fallback={<AdminShell><Loading text="Memuat…" /></AdminShell>}>
      <BeritaContent />
    </Suspense>
  );
}

function BeritaContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [posts, setPosts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [toast, setToast] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});

  const [search, setSearch] = useState('');
  const [filterCategory, setFilterCategory] = useState('');
  const [filterStatus, setFilterStatus] = useState('');

  const [form, setForm] = useState(FORM_KOSONG);
  const [formOpen, setFormOpen] = useState(false);
  const [hapus, setHapus] = useState(null);
  const [hapusLoading, setHapusLoading] = useState(false);

  async function load() {
    const response = await adminFetch('/admin/berita');

    if (!response.ok) {
      setError(response.message);
      setLoading(false);
      return;
    }

    setPosts(response.data.data);
    setCategories(response.data.meta.categories ?? []);
    setLoading(false);
  }

  useEffect(() => {
    load();
  }, []);

  // /admin/berita?aksi=tambah membuka form langsung.
  useEffect(() => {
    if (searchParams.get('aksi') === 'tambah' && !formOpen) {
      setForm({ ...FORM_KOSONG, sort_order: posts.length });
      setFormOpen(true);
    }
  }, [searchParams]); // eslint-disable-line react-hooks/exhaustive-deps

  const jumlah = useMemo(
    () => ({
      total: posts.length,
      terbit: posts.filter((post) => post.published).length,
      draf: posts.filter((post) => !post.published).length,
      unggulan: posts.filter((post) => post.featured).length,
    }),
    [posts],
  );

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();

    return posts.filter((post) => {
      if (filterCategory && post.category !== filterCategory) return false;
      if (filterStatus === 'published' && !post.published) return false;
      if (filterStatus === 'draft' && post.published) return false;
      if (filterStatus === 'featured' && !post.featured) return false;
      if (filterStatus === 'slider' && !post.show_in_slider) return false;
      if (!term) return true;

      return (
        post.title.toLowerCase().includes(term) ||
        (post.excerpt ?? '').toLowerCase().includes(term) ||
        post.slug.toLowerCase().includes(term)
      );
    });
  }, [posts, search, filterCategory, filterStatus]);

  function bukaFormBaru() {
    setForm({ ...FORM_KOSONG, sort_order: posts.length });
    setFieldErrors({});
    setError('');
    setFormOpen(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function bukaUbah(post) {
    setForm({
      id: post.id,
      title: post.title,
      category: post.category,
      author: post.author,
      date: post.date || FORM_KOSONG.date,
      image: post.image ?? '',
      excerpt: post.excerpt ?? '',
      body: post.body ?? '',
      bodyBlocks: Array.isArray(post.body_blocks) ? post.body_blocks : [],
      featured: post.featured,
      published: post.published,
      show_in_slider: post.show_in_slider,
      show_in_missed: post.show_in_missed,
      sort_order: post.sort_order ?? 0,
    });
    setFieldErrors({});
    setError('');
    setFormOpen(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function tutupForm() {
    setForm(FORM_KOSONG);
    setFormOpen(false);
    setFieldErrors({});
    setError('');

    if (searchParams.get('aksi')) {
      router.replace('/admin/berita');
    }
  }

  async function simpan(event) {
    event.preventDefault();

    if (!form.title.trim()) {
      setFieldErrors({ title: 'Judul berita wajib diisi.' });
      return;
    }

    setSaving(true);
    setError('');
    setFieldErrors({});

    const payload = {
      title: form.title.trim(),
      category: form.category,
      author: form.author,
      date: form.date,
      image: form.image,
      excerpt: form.excerpt,
      body: form.body,
      body_blocks: form.bodyBlocks,
      featured: form.featured,
      published: form.published,
      show_in_slider: form.show_in_slider,
      show_in_missed: form.show_in_missed,
      sort_order: Number(form.sort_order) || 0,
    };

    const response = form.id
      ? await adminFetch(`/berita/${form.id}`, { method: 'PUT', body: payload })
      : await adminFetch('/berita', { method: 'POST', body: payload });

    setSaving(false);

    if (!response.ok) {
      setError(response.message);

      if (response.errors) {
        // Laravel: { title: ['...'], image: ['...'] } -> pesan per isian.
        setFieldErrors(
          Object.fromEntries(
            Object.entries(response.errors).map(([key, value]) => [key.split('.')[0], [].concat(value)[0]]),
          ),
        );
      }
      return;
    }

    setToast(form.id ? 'Perubahan berita disimpan.' : 'Berita baru ditambahkan.');
    tutupForm();
    await load();
  }

  async function konfirmasiHapus() {
    if (!hapus) return;

    setHapusLoading(true);
    const response = await adminFetch(`/berita/${hapus.id}`, { method: 'DELETE' });
    setHapusLoading(false);

    if (!response.ok) {
      setHapus(null);
      setError(response.message);
      return;
    }

    setHapus(null);
    setToast('Berita dihapus.');
    await load();
  }

  /** Ubah cepat satu properti (status, unggulan, slider) tanpa buka form. */
  async function ubahCepat(post, changes) {
    const payload = {
      title: post.title,
      category: post.category,
      author: post.author,
      date: post.date,
      image: post.image,
      excerpt: post.excerpt,
      body: post.body,
      body_blocks: post.body_blocks ?? [],
      featured: post.featured,
      published: post.published,
      show_in_slider: post.show_in_slider,
      show_in_missed: post.show_in_missed,
      sort_order: post.sort_order,
      ...changes,
    };

    // Perubahan langsung tampil di layar; dibatalkan lagi kalau gagal.
    setPosts((current) => current.map((item) => (item.id === post.id ? { ...item, ...changes } : item)));

    const response = await adminFetch(`/berita/${post.id}`, { method: 'PUT', body: payload });

    if (!response.ok) {
      setPosts((current) => current.map((item) => (item.id === post.id ? post : item)));
      setError(response.message);
    }
  }

  /* ------------------------------------------------------------------ */

  if (formOpen) {
    return (
      <AdminShell>
        <Toast message={toast} onClose={() => setToast('')} />

        <PageHead
          breadcrumb={form.id ? 'Kelola Berita / Ubah' : 'Kelola Berita / Baru'}
          title={form.id ? 'Ubah Berita' : 'Tulis Berita Baru'}
          description="Isi judul, gambar, dan isi berita. Anda bisa menyimpannya sebagai draf dahulu, lalu menerbitkan saat sudah siap."
        >
          <Button variant="outline" icon="x" onClick={tutupForm}>
            Tutup &amp; kembali
          </Button>
        </PageHead>

        <Alert type="error" message={error} onClose={() => setError('')} />

        <form onSubmit={simpan} className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_320px]">
          {/* --- Kolom utama --- */}
          <div className="flex min-w-0 flex-col gap-4">
            <section className="rounded-xl border border-[#e8edf4] bg-white p-4 sm:p-5">
              <Field
                id="judul"
                label="Judul berita"
                required
                error={fieldErrors.title}
                hint="Tulis judul yang jelas, maksimal 255 karakter."
              >
                <Input
                  id="judul"
                  value={form.title}
                  invalid={Boolean(fieldErrors.title)}
                  onChange={(event) => setForm({ ...form, title: event.target.value })}
                  placeholder="Contoh: P3M Polibatam Gelar Workshop Publikasi"
                  autoFocus
                />
              </Field>

              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                <Field
                  id="kategori"
                  label="Kategori"
                  required
                  error={fieldErrors.category}
                  hint="Bisa pilih yang ada atau tulis kategori baru."
                >
                  <Input
                    id="kategori"
                    list="kategori-list"
                    value={form.category}
                    invalid={Boolean(fieldErrors.category)}
                    onChange={(event) => setForm({ ...form, category: event.target.value })}
                    placeholder="Informasi"
                  />
                  <datalist id="kategori-list">
                    {[...new Set([...KATEGORI_UMUM, ...categories])].map((item) => (
                      <option key={item} value={item} />
                    ))}
                  </datalist>
                </Field>

                <Field id="penulis" label="Penulis" hint="Nama yang tampil di bawah judul.">
                  <Input
                    id="penulis"
                    value={form.author}
                    onChange={(event) => setForm({ ...form, author: event.target.value })}
                    placeholder="P3M"
                  />
                </Field>
              </div>

              <Field
                id="ringkasan"
                label="Ringkasan singkat"
                hint="Tampil di daftar berita & kartu beranda. Kosongkan untuk diambil otomatis dari isi."
                className="mt-4"
              >
                <Textarea
                  id="ringkasan"
                  rows={3}
                  value={form.excerpt}
                  onChange={(event) => setForm({ ...form, excerpt: event.target.value })}
                  placeholder="1–2 kalimat yang merangkum berita ini…"
                />
              </Field>
            </section>

            <section className="rounded-xl border border-[#e8edf4] bg-white p-4 sm:p-5">
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="text-[0.95rem] font-extrabold text-[#0b1d35]">Isi Berita</h2>
                  <p className="text-[0.78rem] text-[#8894a6]">
                    Susun isi dari blok: paragraf, sub judul, daftar, tautan, tabel, atau gambar.
                  </p>
                </div>
                <span className="rounded-full bg-[#f1f5fa] px-2.5 py-1 text-[0.72rem] font-bold text-[#546479]">
                  {form.bodyBlocks.length} blok
                </span>
              </div>

              <BlokEditor
                blocks={form.bodyBlocks}
                onChange={(blocks) => setForm({ ...form, bodyBlocks: blocks })}
              />
            </section>
          </div>

          {/* --- Sidebar: gambar, tanggal, publikasi --- */}
          <div className="flex min-w-0 flex-col gap-4">
            <section className="rounded-xl border border-[#e8edf4] bg-white p-4 sm:p-5">
              <h2 className="mb-1 text-[0.95rem] font-extrabold text-[#0b1d35]">Gambar Utama</h2>
              <p className="mb-3 text-[0.78rem] text-[#8894a6]">
                Muncul di daftar berita dan bagian atas berita.
              </p>

              <UploadGambar
                value={form.image}
                onChange={(url) => setForm({ ...form, image: url })}
                hint="Gunakan gambar mendatar (16:9) agar tampil rapi."
              />
            </section>

            <section className="rounded-xl border border-[#e8edf4] bg-white p-4 sm:p-5">
              <h2 className="mb-3 text-[0.95rem] font-extrabold text-[#0b1d35]">Status &amp; Tampilan</h2>

              <div className="flex flex-col gap-2">
                <Switch
                  id="terbit"
                  label={form.published ? 'Terbit' : 'Draf'}
                  hint={form.published ? 'Tampil di website.' : 'Disimpan, belum tampil.'}
                  checked={form.published}
                  onChange={(value) => setForm({ ...form, published: value })}
                  icon={form.published ? 'check' : 'edit'}
                />
                <Switch
                  id="unggulan"
                  label="Tandai unggulan"
                  hint="Diberi label unggulan di daftar berita."
                  checked={form.featured}
                  onChange={(value) => setForm({ ...form, featured: value })}
                  icon="star"
                />
                <Switch
                  id="slider"
                  label="Tampil di slider beranda"
                  hint="Besar di bagian atas halaman depan."
                  checked={form.show_in_slider}
                  onChange={(value) => setForm({ ...form, show_in_slider: value })}
                  icon="layers"
                />
                <Switch
                  id="missed"
                  label="Tampil di kartu bawah beranda"
                  hint="Deretan kartu di bawah daftar berita."
                  checked={form.show_in_missed}
                  onChange={(value) => setForm({ ...form, show_in_missed: value })}
                  icon="beranda"
                />
              </div>
            </section>

            <section className="rounded-xl border border-[#e8edf4] bg-white p-4 sm:p-5">
              <h2 className="mb-3 text-[0.95rem] font-extrabold text-[#0b1d35]">Tanggal &amp; Urutan</h2>

              <Field id="tanggal" label="Tanggal tayang">
                <Input
                  id="tanggal"
                  type="date"
                  value={form.date}
                  onChange={(event) => setForm({ ...form, date: event.target.value })}
                />
              </Field>

              <Field
                id="urutan"
                label="Urutan tampil"
                hint="Angka kecil tampil lebih dulu."
                className="mt-3"
              >
                <Input
                  id="urutan"
                  type="number"
                  min="0"
                  value={form.sort_order}
                  onChange={(event) => setForm({ ...form, sort_order: event.target.value })}
                />
              </Field>
            </section>
          </div>

          {/* --- Aksi (menempel di bawah saat menggulir) --- */}
          <div className="sticky bottom-0 z-10 flex flex-wrap items-center gap-2 rounded-xl border border-[#e8edf4] bg-white/95 p-3 shadow-[0_-6px_20px_rgba(11,33,56,0.08)] backdrop-blur lg:col-span-2">
            <Button type="submit" icon="save" loading={saving}>
              {form.id ? 'Simpan Perubahan' : 'Simpan Berita'}
            </Button>
            <Button type="button" variant="ghost" onClick={tutupForm} disabled={saving}>
              Batal
            </Button>

            {form.id && (
              <Link
                href={`/berita/${posts.find((p) => p.id === form.id)?.slug ?? ''}`}
                target="_blank"
                className="ml-auto inline-flex items-center gap-1.5 text-[0.8rem] font-bold text-[#1266d2] hover:underline"
              >
                Lihat di website <Icon name="external" className="size-3.5" />
              </Link>
            )}
          </div>
        </form>
      </AdminShell>
    );
  }

  /* ------------------------------ Daftar ------------------------------ */

  return (
    <AdminShell>
      <Toast message={toast} onClose={() => setToast('')} />

      <ConfirmDialog
        open={Boolean(hapus)}
        title="Hapus berita ini?"
        message={`"${hapus?.title ?? ''}" akan dihapus permanen, termasuk gambarnya. Tindakan ini tidak bisa dibatalkan.`}
        confirmLabel="Ya, hapus"
        loading={hapusLoading}
        onConfirm={konfirmasiHapus}
        onCancel={() => setHapus(null)}
      />

      <PageHead
        breadcrumb="Berita"
        title="Kelola Berita"
        description="Semua berita website. Anda bisa menerbitkan, mengubah, atau menghapus langsung dari daftar ini."
      >
        <Button variant="outline" icon="external" onClick={() => window.open('/berita', '_blank')}>
          Lihat halaman berita
        </Button>
        <Button icon="plus" onClick={bukaFormBaru}>
          Tulis Berita
        </Button>
      </PageHead>

      <Alert type="error" message={error} onClose={() => setError('')} />

      {/* Ringkasan singkat */}
      <div className="mb-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
        {[
          { label: 'Semua', value: jumlah.total, tone: 'text-[#0b1d35]' },
          { label: 'Terbit', value: jumlah.terbit, tone: 'text-[#0e8a4f]' },
          { label: 'Draf', value: jumlah.draf, tone: 'text-[#b7791f]' },
          { label: 'Unggulan', value: jumlah.unggulan, tone: 'text-[#1266d2]' },
        ].map((item) => (
          <button
            key={item.label}
            type="button"
            disabled={loading}
            onClick={() => {
              if (item.label === 'Terbit') setFilterStatus('published');
              else if (item.label === 'Draf') setFilterStatus('draft');
              else if (item.label === 'Unggulan') setFilterStatus('featured');
              else setFilterStatus('');
              setSearch('');
            }}
            className="rounded-xl border border-[#e8edf4] bg-white px-4 py-3 text-left transition-colors hover:border-[#bcd7f8] hover:bg-[#fafcff] disabled:cursor-default disabled:hover:border-[#e8edf4] disabled:hover:bg-white"
          >
            <p className="text-[0.7rem] font-bold tracking-[0.05em] text-[#8894a6] uppercase">{item.label}</p>
            {/* Saat memuat tampil “—” supaya tidak terbaca sebagai angka 0. */}
            <p className={`mt-1 text-[1.4rem] leading-none font-black ${item.tone}`}>
              {loading ? '—' : item.value}
            </p>
          </button>
        ))}
      </div>

      {/* Saringan */}
      <div className="mb-4 flex flex-col gap-2 rounded-xl border border-[#e8edf4] bg-white p-3 sm:flex-row sm:items-center">
        <div className="relative min-w-0 flex-1">
          <Icon name="search" className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-[#9aa7b8]" />
          <input
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Cari judul, ringkasan, atau slug…"
            className="h-10 w-full rounded-lg border border-transparent bg-[#f6f9fc] pr-3 pl-9 text-[0.88rem] outline-none transition-colors placeholder:text-[#a6b2c2] focus:border-[#bcd7f8] focus:bg-white"
          />
        </div>

        <div className="flex gap-2">
          <Select
            value={filterCategory}
            onChange={(event) => setFilterCategory(event.target.value)}
            aria-label="Saring kategori"
            className="text-[0.84rem]"
          >
            <option value="">Semua kategori</option>
            {categories.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </Select>

          <Select
            value={filterStatus}
            onChange={(event) => setFilterStatus(event.target.value)}
            aria-label="Saring status"
            className="text-[0.84rem]"
          >
            <option value="">Semua status</option>
            <option value="published">Terbit</option>
            <option value="draft">Draf</option>
            <option value="featured">Unggulan</option>
            <option value="slider">Di slider</option>
          </Select>
        </div>
      </div>

      {loading ? (
        <Loading text="Memuat daftar berita…" />
      ) : filtered.length === 0 ? (
        <Empty
          title={posts.length === 0 ? 'Belum ada berita' : 'Tidak ada berita yang cocok'}
          hint={
            posts.length === 0
              ? 'Mulai dengan menulis berita pertama Anda.'
              : 'Coba ubah kata kunci atau saringan di atas.'
          }
          action={
            posts.length === 0 ? (
              <Button icon="plus" onClick={bukaFormBaru}>
                Tulis Berita
              </Button>
            ) : null
          }
        />
      ) : (
        <>
          <p className="mb-2 text-[0.78rem] font-bold text-[#8894a6]">
            Menampilkan {filtered.length} dari {posts.length} berita
          </p>

          {/* Kartu di ponsel, tabel di layar lebar */}
          <div className="flex flex-col gap-2.5 lg:hidden">
            {filtered.map((post) => (
              <article key={post.id} className="rounded-xl border border-[#e8edf4] bg-white p-3">
                <div className="flex gap-3">
                  <div
                    className="size-16 shrink-0 overflow-hidden rounded-lg border border-[#e8edf4] bg-[#f3f6fa] bg-cover bg-center"
                    style={post.image ? { backgroundImage: `url('${post.image}')` } : undefined}
                    aria-hidden="true"
                  />

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span
                        className={`rounded-full px-2 py-0.5 text-[0.68rem] font-extrabold ${post.published ? 'bg-[#e6f7ee] text-[#0e8a4f]' : 'bg-[#fef4e3] text-[#b7791f]'
                          }`}
                      >
                        {post.published ? 'Terbit' : 'Draf'}
                      </span>
                      <span className="rounded bg-[#f1f5fa] px-2 py-0.5 text-[0.68rem] font-bold text-[#546479]">
                        {post.category}
                      </span>
                      {post.featured && (
                        <span className="rounded bg-[#fdf0cf] px-2 py-0.5 text-[0.68rem] font-bold text-[#8a5a00]">
                          Unggulan
                        </span>
                      )}
                    </div>

                    <h3 className="mt-1.5 line-clamp-2 text-[0.9rem] leading-snug font-bold text-[#0b1d35]">
                      {post.title}
                    </h3>
                    <p className="mt-1 text-[0.74rem] text-[#8894a6]">
                      {tanggalIndonesia(post.date)} · {post.views} dibaca
                    </p>
                  </div>
                </div>

                <div className="mt-3 flex flex-wrap gap-1.5 border-t border-[#f4f6fa] pt-2.5">
                  <Button size="sm" variant="outline" icon="edit" onClick={() => bukaUbah(post)}>
                    Ubah
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    icon={post.published ? 'eye' : 'check'}
                    onClick={() => ubahCepat(post, { published: !post.published })}
                  >
                    {post.published ? 'Jadikan draf' : 'Terbitkan'}
                  </Button>
                  <Button
                    size="sm"
                    variant="dangerSoft"
                    icon="trash"
                    className="ml-auto"
                    onClick={() => setHapus(post)}
                  >
                    Hapus
                  </Button>
                </div>
              </article>
            ))}
          </div>

          <div className="hidden overflow-hidden rounded-xl border border-[#e8edf4] bg-white lg:block">
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-[0.86rem]">
                <thead>
                  <tr className="border-b border-[#eef2f7] bg-[#f8fafc] text-left text-[0.7rem] font-extrabold tracking-[0.05em] text-[#7b8798] uppercase">
                    <th className="px-4 py-3">Berita</th>
                    <th className="px-3 py-3">Status</th>
                    <th className="px-3 py-3">Tayang di</th>
                    <th className="px-3 py-3 text-right">Dibaca</th>
                    <th className="px-4 py-3 text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((post) => (
                    <tr
                      key={post.id}
                      className="border-b border-[#f4f6fa] transition-colors last:border-b-0 hover:bg-[#fafcff]"
                    >
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <div
                            className="size-12 shrink-0 rounded-lg border border-[#e8edf4] bg-[#f3f6fa] bg-cover bg-center"
                            style={post.image ? { backgroundImage: `url('${post.image}')` } : undefined}
                            aria-hidden="true"
                          />

                          <div className="min-w-0">
                            <button
                              type="button"
                              onClick={() => bukaUbah(post)}
                              className="line-clamp-1 max-w-[380px] text-left font-bold text-[#0b1d35] hover:text-[#1266d2] hover:underline"
                            >
                              {post.title}
                            </button>
                            <p className="mt-0.5 text-[0.74rem] text-[#9aa7b8]">
                              {post.category} · {tanggalIndonesia(post.date)}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="px-3 py-3">
                        <button
                          type="button"
                          onClick={() => ubahCepat(post, { published: !post.published })}
                          title={post.published ? 'Klik untuk jadikan draf' : 'Klik untuk terbitkan'}
                          className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[0.72rem] font-extrabold transition-colors ${post.published
                              ? 'bg-[#e6f7ee] text-[#0e8a4f] hover:bg-[#d4f0e2]'
                              : 'bg-[#fef4e3] text-[#b7791f] hover:bg-[#fbe7c6]'
                            }`}
                        >
                          <span className={`size-1.5 rounded-full ${post.published ? 'bg-[#0e8a4f]' : 'bg-[#b7791f]'}`} />
                          {post.published ? 'Terbit' : 'Draf'}
                        </button>
                      </td>

                      <td className="px-3 py-3">
                        <div className="flex gap-1">
                          {[
                            { key: 'featured', label: 'Unggulan', on: post.featured, cls: 'bg-[#fdf0cf] text-[#8a5a00]' },
                            { key: 'show_in_slider', label: 'Slider', on: post.show_in_slider, cls: 'bg-[#e3eeff] text-[#1266d2]' },
                            { key: 'show_in_missed', label: 'Beranda', on: post.show_in_missed, cls: 'bg-[#e6f7ee] text-[#0e8a4f]' },
                          ].map((flag) => (
                            <button
                              key={flag.key}
                              type="button"
                              onClick={() => ubahCepat(post, { [flag.key]: !flag.on })}
                              aria-pressed={flag.on}
                              title={`${flag.on ? 'Matikan' : 'Aktifkan'} ${flag.label.toLowerCase()}`}
                              className={`rounded-md px-2 py-1 text-[0.7rem] font-bold transition-colors ${flag.on ? flag.cls : 'bg-[#f1f4f8] text-[#b3bdca] hover:bg-[#e6ebf2]'
                                }`}
                            >
                              {flag.label}
                            </button>
                          ))}
                        </div>
                      </td>

                      <td className="px-3 py-3 text-right text-[0.82rem] font-bold text-[#546479]">
                        {post.views}
                      </td>

                      <td className="px-4 py-3 text-right whitespace-nowrap">
                        <div className="inline-flex gap-1">
                          <Button size="sm" variant="outline" icon="edit" onClick={() => bukaUbah(post)}>
                            Ubah
                          </Button>
                          <Button
                            size="sm"
                            variant="dangerSoft"
                            onClick={() => setHapus(post)}
                            aria-label={`Hapus ${post.title}`}
                          >
                            <Icon name="trash" className="size-3.5" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </AdminShell>
  );
}
