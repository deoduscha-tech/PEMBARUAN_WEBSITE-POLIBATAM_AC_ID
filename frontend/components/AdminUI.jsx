'use client';

import { useEffect, useRef, useState } from 'react';
import Icon from '@/components/AdminIcons';

/**
 * Komponen bersama panel admin.
 *
 * Semua halaman admin memakai komponen di sini supaya tampilannya seragam dan
 * perilakunya konsisten: ukuran input sama, label selalu di atas isian,
 * pesan galat menempel di isiannya, dan setiap tombol punya status memuat.
 */

/* ------------------------------------------------------------------ *
 * Gaya dasar
 * ------------------------------------------------------------------ */

export const inputBase =
  'h-11 w-full rounded-lg border bg-white px-3.5 text-[0.92rem] text-[#12203a] outline-none transition-all placeholder:text-[#a6b2c2] focus:ring-4';

const inputOk = 'border-[#dbe3ee] hover:border-[#c3d1e4] focus:border-[#1266d2] focus:ring-[#1266d2]/10';
const inputBad = 'border-[#f6b7b2] bg-[#fffbfa] focus:border-[#d92d20] focus:ring-[#d92d20]/10';

/* ------------------------------------------------------------------ *
 * Judul halaman
 * ------------------------------------------------------------------ */

export function PageHead({ title, description, children, breadcrumb }) {
  return (
    <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:flex-wrap sm:items-end sm:justify-between">
      <div className="min-w-0">
        {breadcrumb && (
          <nav
            aria-label="Breadcrumb"
            className="mb-1.5 flex items-center gap-1.5 text-[0.72rem] font-bold text-[#9aa7b8]"
          >
            <span>Admin</span>
            <span aria-hidden="true">/</span>
            <span className="text-[#33445c]">{breadcrumb}</span>
          </nav>
        )}
        <h1 className="text-[1.5rem] leading-tight font-black tracking-[-0.03em] text-[#0b1d35] sm:text-[1.7rem]">
          {title}
        </h1>
        {description && (
          <p className="mt-1.5 max-w-[75ch] text-[0.88rem] leading-relaxed text-[#65717f]">
            {description}
          </p>
        )}
      </div>

      {children && <div className="flex flex-wrap items-center gap-2">{children}</div>}
    </div>
  );
}

/* ------------------------------------------------------------------ *
 * Tombol
 * ------------------------------------------------------------------ */

export function Button({
  variant = 'primary',
  size = 'md',
  icon = null,
  iconRight = null,
  loading = false,
  className = '',
  children,
  ...props
}) {
  const variants = {
    primary:
      'bg-[#1266d2] text-white shadow-[0_6px_16px_-6px_rgba(18,102,210,0.7)] hover:bg-[#0f56b3]',
    dark: 'bg-[#0b2138] text-white hover:bg-[#12304f]',
    outline: 'border border-[#d5dfeb] bg-white text-[#33445c] hover:border-[#b7cdef] hover:bg-[#f7fafe]',
    ghost: 'text-[#1266d2] hover:bg-[#eaf2ff]',
    danger: 'bg-[#d92d20] text-white hover:bg-[#b42318]',
    dangerSoft: 'border border-[#f6c6c1] bg-[#fff6f5] text-[#b42318] hover:bg-[#feecea]',
  };

  const sizes = {
    sm: 'h-9 gap-1.5 px-3 text-[0.78rem]',
    md: 'h-11 gap-2 px-4 text-[0.84rem]',
    lg: 'h-12 gap-2 px-5 text-[0.88rem]',
    icon: 'size-9',
  };

  return (
    <button
      {...props}
      disabled={props.disabled || loading}
      className={`inline-flex shrink-0 items-center justify-center rounded-lg font-extrabold whitespace-nowrap transition-all disabled:cursor-not-allowed disabled:opacity-55 ${variants[variant] ?? variants.primary} ${sizes[size] ?? sizes.md} ${className}`}
    >
      {loading ? (
        <span className="size-4 animate-spin rounded-full border-2 border-current/30 border-t-current" />
      ) : (
        icon && <Icon name={icon} className="size-4 shrink-0" strokeWidth={2.4} />
      )}
      {children}
      {iconRight && !loading && <Icon name={iconRight} className="size-4 shrink-0" />}
    </button>
  );
}

/* ------------------------------------------------------------------ *
 * Isian form
 * ------------------------------------------------------------------ */

/**
 * Satu isian lengkap: label, kotak, petunjuk, dan pesan galat.
 * Semua halaman admin memakai komponen ini supaya tidak ada isian tanpa label.
 */
export function Field({
  id,
  label,
  hint,
  error,
  required = false,
  suffix,
  className = '',
  children,
}) {
  return (
    <div className={`min-w-0 ${className}`}>
      {label && (
        <label
          htmlFor={id}
          className="mb-1.5 flex items-baseline gap-1 text-[0.78rem] font-bold text-[#3a4a60]"
        >
          <span>{label}</span>
          {required && <span className="text-[#d92d20]">*</span>}
        </label>
      )}

      <div className="relative">
        {children}
        {suffix && (
          <span className="pointer-events-none absolute top-1/2 right-3.5 -translate-y-1/2 text-[0.8rem] font-semibold text-[#8894a6]">
            {suffix}
          </span>
        )}
      </div>

      {error ? (
        <p className="mt-1.5 flex items-start gap-1 text-[0.76rem] font-semibold text-[#b42318]">
          <Icon name="x" className="mt-0.5 size-3 shrink-0" strokeWidth={3} />
          {error}
        </p>
      ) : (
        hint && <p className="mt-1.5 text-[0.76rem] leading-relaxed text-[#8894a6]">{hint}</p>
      )}
    </div>
  );
}

export function Input({ className = '', invalid = false, suffixPad = false, ...props }) {
  return (
    <input
      {...props}
      className={`${inputBase} ${invalid ? inputBad : inputOk} ${suffixPad ? 'pr-14' : ''} ${className}`}
    />
  );
}

export function Textarea({ className = '', invalid = false, rows = 4, ...props }) {
  return (
    <textarea
      {...props}
      rows={rows}
      className={`${inputBase} h-auto py-2.5 leading-relaxed ${invalid ? inputBad : inputOk} ${className}`}
    />
  );
}

export function Select({ className = '', invalid = false, children, ...props }) {
  return (
    <div className="relative">
      <select
        {...props}
        className={`${inputBase} cursor-pointer appearance-none pr-9 ${invalid ? inputBad : inputOk} ${className}`}
      >
        {children}
      </select>
      <Icon
        name="arrowDown"
        className="pointer-events-none absolute top-1/2 right-3 size-3.5 -translate-y-1/2 text-[#8894a6]"
      />
    </div>
  );
}

/** Sakelar on/off dengan penjelasan — dipakai untuk status berita. */
export function Switch({ id, label, hint, checked, onChange, icon = 'check', disabled = false }) {
  return (
    <label
      htmlFor={id}
      className={`flex cursor-pointer items-start gap-3 rounded-xl border p-3.5 transition-colors ${
        disabled
          ? 'cursor-not-allowed opacity-60'
          : checked
            ? 'border-[#bcd7f8] bg-[#f4f9ff]'
            : 'border-[#e8edf4] bg-white hover:bg-[#fafcfe]'
      }`}
    >
      <span
        className={`mt-0.5 grid size-8 shrink-0 place-items-center rounded-lg ${
          checked ? 'bg-[#e3eeff] text-[#1266d2]' : 'bg-[#f1f4f8] text-[#9aa7b8]'
        }`}
      >
        <Icon name={icon} className="size-4" />
      </span>

      <span className="min-w-0 flex-1">
        <span className="block text-[0.86rem] font-bold text-[#0b1d35]">{label}</span>
        {hint && <span className="block text-[0.75rem] leading-snug text-[#8894a6]">{hint}</span>}
      </span>

      <span
        aria-hidden="true"
        className={`mt-1 h-5 w-9 shrink-0 rounded-full p-0.5 transition-colors ${
          checked ? 'bg-[#1266d2]' : 'bg-[#d5dde8]'
        }`}
      >
        <span
          className={`block size-4 rounded-full bg-white shadow transition-transform ${
            checked ? 'translate-x-4' : 'translate-x-0'
          }`}
        />
      </span>

      <input
        id={id}
        type="checkbox"
        checked={Boolean(checked)}
        disabled={disabled}
        onChange={(event) => onChange(event.target.checked)}
        className="sr-only"
      />
    </label>
  );
}

/* ------------------------------------------------------------------ *
 * Unggah gambar
 * ------------------------------------------------------------------ */

/**
 * Pemilih gambar: unggah dari komputer ATAU tempel URL.
 *
 * Sebelumnya form berita hanya punya kolom URL, sehingga admin harus mencari
 * alamat gambar sendiri. Sekarang cukup pilih berkas — hasilnya langsung
 * diunggah ke backend dan URL-nya otomatis terisi.
 */
export function UploadGambar({ value, onChange, uploadPath = '/admin/upload', hint }) {
  const inputRef = useRef(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');
  const [drag, setDrag] = useState(false);
  const [pilihUrl, setPilihUrl] = useState(false);

  async function kirim(file) {
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      setError('Ukuran gambar maksimal 5 MB.');
      return;
    }

    setUploading(true);
    setError('');

    const form = new FormData();
    form.append('file', file);

    try {
      const token = window.localStorage.getItem('p2m_admin_token');
      const response = await fetch(`/api${uploadPath}`, {
        method: 'POST',
        headers: token ? { Authorization: `Bearer ${token}`, Accept: 'application/json' } : {},
        body: form,
      });

      const payload = await response.json().catch(() => ({}));

      if (!response.ok) {
        setError(payload?.message ?? 'Gagal mengunggah gambar.');
        return;
      }

      onChange(payload.data.url);
    } catch (e) {
      setError('Tidak dapat menghubungi server. Coba lagi.');
    } finally {
      setUploading(false);
    }
  }

  return (
    <div>
      <div className="flex flex-wrap items-start gap-3">
        {/* Pratinjau */}
        <div className="relative size-[104px] shrink-0 overflow-hidden rounded-xl border border-[#e2e8f0] bg-[#f3f6fa]">
          {value ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={value} alt="Pratinjau gambar" className="size-full object-cover" />
          ) : (
            <span className="grid size-full place-items-center text-[#a6b2c2]">
              <Icon name="eye" className="size-6" />
            </span>
          )}
        </div>

        <div className="min-w-0 flex-1">
          <div
            onDragOver={(event) => {
              event.preventDefault();
              setDrag(true);
            }}
            onDragLeave={() => setDrag(false)}
            onDrop={(event) => {
              event.preventDefault();
              setDrag(false);
              kirim(event.dataTransfer.files?.[0]);
            }}
            className={`rounded-xl border-2 border-dashed px-4 py-3.5 text-center transition-colors ${
              drag ? 'border-[#1266d2] bg-[#f2f8ff]' : 'border-[#cfd8e3] bg-[#fafcfe]'
            }`}
          >
            <input
              ref={inputRef}
              type="file"
              accept="image/png,image/jpeg,image/webp,image/gif"
              className="hidden"
              onChange={(event) => kirim(event.target.files?.[0])}
            />

            <p className="text-[0.82rem] font-semibold text-[#33445c]">
              {uploading ? 'Mengunggah…' : 'Tarik gambar ke sini, atau'}
            </p>

            <div className="mt-2 flex flex-wrap items-center justify-center gap-2">
              <Button
                type="button"
                size="sm"
                variant="outline"
                icon="download"
                loading={uploading}
                onClick={() => inputRef.current?.click()}
              >
                Pilih dari Komputer
              </Button>

              {value && (
                <Button
                  type="button"
                  size="sm"
                  variant="dangerSoft"
                  icon="trash"
                  onClick={() => onChange('')}
                >
                  Hapus
                </Button>
              )}
            </div>

            <p className="mt-2 text-[0.7rem] text-[#a6b2c2]">JPG, PNG, WEBP, atau GIF · maks 5 MB</p>
          </div>

          <button
            type="button"
            onClick={() => setPilihUrl((v) => !v)}
            className="mt-2 text-[0.75rem] font-bold text-[#1266d2] hover:underline"
          >
            {pilihUrl ? 'Sembunyikan kolom URL' : 'Atau pakai alamat gambar (URL)'}
          </button>

          {pilihUrl && (
            <Input
              type="url"
              value={value ?? ''}
              onChange={(event) => onChange(event.target.value)}
              placeholder="https://…/foto.jpg"
              className="mt-1.5 text-[0.85rem]"
            />
          )}

          {error && <p className="mt-1.5 text-[0.76rem] font-semibold text-[#b42318]">{error}</p>}
          {hint && !error && <p className="mt-1.5 text-[0.75rem] text-[#8894a6]">{hint}</p>}
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ *
 * Wadah & pesan
 * ------------------------------------------------------------------ */

export function Panel({ title, desc, action, children, className = '', bodyClass = 'p-5' }) {
  return (
    <section className={`rounded-xl border border-[#e8edf4] bg-white ${className}`}>
      {(title || action) && (
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#f0f3f8] px-5 py-4">
          <div className="min-w-0">
            {title && <h2 className="text-[0.98rem] font-extrabold text-[#0b1d35]">{title}</h2>}
            {desc && <p className="mt-0.5 text-[0.78rem] text-[#8894a6]">{desc}</p>}
          </div>
          {action}
        </div>
      )}
      <div className={bodyClass}>{children}</div>
    </section>
  );
}

export function Alert({ type = 'error', message, onClose }) {
  if (!message) return null;

  const styles =
    type === 'error'
      ? ['border-[#f6c6c1] bg-[#fff6f5] text-[#912018]', 'x', 'text-[#d92d20]']
      : ['border-[#b7e6cd] bg-[#f0fdf6] text-[#05603a]', 'check', 'text-[#12b76a]'];

  return (
    <div
      role={type === 'error' ? 'alert' : 'status'}
      className={`mb-5 flex items-start gap-2.5 rounded-xl border px-4 py-3 text-[0.86rem] font-semibold ${styles[0]}`}
    >
      <Icon name={styles[1]} className={`mt-0.5 size-4 shrink-0 ${styles[2]}`} strokeWidth={2.6} />
      <span className="min-w-0 flex-1">{message}</span>
      {onClose && (
        <button
          type="button"
          onClick={onClose}
          aria-label="Tutup pesan"
          className="shrink-0 rounded p-0.5 opacity-60 hover:opacity-100"
        >
          <Icon name="x" className="size-3.5" />
        </button>
      )}
    </div>
  );
}

/** Notifikasi ringkas di pojok kanan bawah, hilang sendiri. */
export function Toast({ type = 'success', message, onClose, duration = 3500 }) {
  useEffect(() => {
    if (!message) return undefined;
    const timer = setTimeout(() => onClose?.(), duration);
    return () => clearTimeout(timer);
  }, [message, onClose, duration]);

  if (!message) return null;

  return (
    <div
      role="status"
      className={`fixed right-4 bottom-4 z-[60] flex max-w-[calc(100vw-32px)] items-center gap-2.5 rounded-xl px-4 py-3 text-[0.86rem] font-bold text-white shadow-[0_16px_40px_rgba(11,33,56,0.28)] ${
        type === 'error' ? 'bg-[#b42318]' : 'bg-[#0b2138]'
      }`}
    >
      <Icon name={type === 'error' ? 'x' : 'check'} className="size-4 shrink-0" strokeWidth={3} />
      <span>{message}</span>
      <button type="button" onClick={onClose} aria-label="Tutup" className="ml-1 opacity-70 hover:opacity-100">
        <Icon name="x" className="size-3.5" />
      </button>
    </div>
  );
}

/** Dialog konfirmasi — pengganti window.confirm agar jelas dan bisa dibatalkan. */
export function ConfirmDialog({ open, title, message, confirmLabel = 'Hapus', onConfirm, onCancel, loading = false }) {
  useEffect(() => {
    if (!open) return undefined;

    const onKey = (event) => {
      if (event.key === 'Escape') onCancel?.();
    };

    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open, onCancel]);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirm-title"
      className="fixed inset-0 z-[70] grid place-items-center bg-[#0b1d35]/45 p-4 backdrop-blur-sm"
      onClick={(event) => {
        if (event.target === event.currentTarget) onCancel?.();
      }}
    >
      <div className="w-full max-w-[420px] rounded-2xl bg-white p-6 shadow-[0_24px_60px_rgba(11,29,53,0.3)]">
        <span className="grid size-11 place-items-center rounded-xl bg-[#fff6f5] text-[#d92d20]">
          <Icon name="trash" className="size-5" />
        </span>

        <h2 id="confirm-title" className="mt-4 text-[1.05rem] font-extrabold text-[#0b1d35]">
          {title}
        </h2>
        <p className="mt-1.5 text-[0.86rem] leading-relaxed text-[#65717f]">{message}</p>

        <div className="mt-6 flex justify-end gap-2">
          <Button type="button" variant="outline" onClick={onCancel} disabled={loading}>
            Batal
          </Button>
          <Button type="button" variant="danger" onClick={onConfirm} loading={loading}>
            {confirmLabel}
          </Button>
        </div>
      </div>
    </div>
  );
}

export function Empty({ title, hint, action }) {
  return (
    <div className="rounded-xl border border-dashed border-[#cfd8e3] bg-[#fafcfe] px-6 py-10 text-center">
      <span className="mx-auto grid size-12 place-items-center rounded-full bg-[#eef2f7] text-[#9aa7b8]">
        <Icon name="berita" className="size-5" />
      </span>
      <p className="mt-3 font-bold text-[#33445c]">{title}</p>
      {hint && <p className="mx-auto mt-1 max-w-[46ch] text-[0.84rem] text-[#8894a6]">{hint}</p>}
      {action && <div className="mt-4 flex justify-center">{action}</div>}
    </div>
  );
}

export function Loading({ text = 'Memuat data…' }) {
  return (
    <div className="flex items-center gap-2.5 rounded-xl border border-[#e8edf4] bg-white px-5 py-8 text-[0.88rem] font-bold text-[#65717f]">
      <span className="size-4 animate-spin rounded-full border-2 border-[#1266d2]/25 border-t-[#1266d2]" />
      {text}
    </div>
  );
}

/** Kartu angka ringkas yang dipakai di beberapa halaman. */
export function StatCard({ label, value, hint, icon = 'chart', tone = 'blue' }) {
  const tones = {
    blue: 'bg-[#e8f1ff] text-[#1266d2]',
    green: 'bg-[#e6f7ee] text-[#0e8a4f]',
    amber: 'bg-[#fef4e3] text-[#b7791f]',
    violet: 'bg-[#efeafd] text-[#6d47d9]',
  };

  return (
    <div className="rounded-xl border border-[#e8edf4] bg-white p-4 transition-shadow hover:shadow-[0_10px_28px_rgba(11,33,56,0.07)] sm:p-5">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-[0.72rem] font-bold tracking-[0.05em] text-[#8894a6] uppercase">{label}</p>
          <p className="mt-2 text-[1.7rem] leading-none font-black tracking-[-0.03em] text-[#0b1d35] sm:text-[1.9rem]">
            {value}
          </p>
        </div>
        <span className={`grid size-10 shrink-0 place-items-center rounded-lg ${tones[tone] ?? tones.blue}`}>
          <Icon name={icon} className="size-[18px]" />
        </span>
      </div>
      {hint && <p className="mt-3 border-t border-[#f0f3f8] pt-2 text-[0.74rem] text-[#8894a6]">{hint}</p>}
    </div>
  );
}

/** Daftar butir yang bisa ditambah/dihapus — dipakai untuk paragraf & butir tupoksi. */
export function DaftarTeks({ items, onChange, placeholder = 'Tulis di sini…', tambahLabel = 'Tambah butir' }) {
  return (
    <div className="flex flex-col gap-2">
      {items.length === 0 && (
        <p className="rounded-lg border border-dashed border-[#cfd8e3] bg-[#fafcfe] px-3.5 py-4 text-center text-[0.82rem] text-[#8894a6]">
          Belum ada isi. Klik &quot;{tambahLabel}&quot; untuk mulai.
        </p>
      )}

      {items.map((row, index) => (
        <div key={index} className="flex items-start gap-2">
          <span className="mt-3 w-5 shrink-0 text-center text-[0.76rem] font-bold text-[#9aa7b8]">
            {index + 1}
          </span>
          <Textarea
            value={row.text}
            rows={3}
            placeholder={placeholder}
            onChange={(event) => {
              const next = items.map((item, i) => (i === index ? { text: event.target.value } : item));
              onChange(next);
            }}
          />
          <button
            type="button"
            onClick={() => onChange(items.filter((_, i) => i !== index))}
            aria-label={`Hapus butir ${index + 1}`}
            className="mt-1 grid size-9 shrink-0 place-items-center rounded-lg border border-[#e2e8f0] text-[#8894a6] transition-colors hover:border-[#f6c6c1] hover:bg-[#fff6f5] hover:text-[#d92d20]"
          >
            <Icon name="trash" className="size-4" />
          </button>
        </div>
      ))}

      <button
        type="button"
        onClick={() => onChange([...items, { text: '' }])}
        className="mt-1 inline-flex w-fit items-center gap-1.5 rounded-lg border border-dashed border-[#c3d1e4] px-3 py-2 text-[0.78rem] font-bold text-[#1266d2] transition-colors hover:border-[#1266d2] hover:bg-[#f2f8ff]"
      >
        <Icon name="plus" className="size-3.5" strokeWidth={2.6} />
        {tambahLabel}
      </button>
    </div>
  );
}
