# Panduan Memahami Proyek Koperasi Merah Putih Hub

Dokumen ini dibuat sebagai catatan onboarding untuk memahami proyek yang diimpor dari orang lain. Fokusnya adalah menjelaskan tujuan aplikasi, batas fungsional, tech stack, struktur folder, alur data, dan hal-hal penting yang perlu diperhatikan sebelum melanjutkan pengembangan.

## 1. Ringkasan Singkat

Proyek ini adalah aplikasi web untuk **Koperasi Merah Putih Desa Cimuning**. Aplikasi punya dua sisi utama:

1. **Portal publik Desa Cimuning**
   - Route: `/`
   - Berisi berita desa, program, kegiatan, countdown agenda, dan direktori UMKM.
   - Bisa dibuka tanpa login.

2. **Dashboard internal koperasi**
   - Route utama: `/dashboard`
   - Butuh login berbasis role.
   - Dipakai untuk POS kasir, produk, anggota, simpanan, pinjaman, UMKM, berita, kegiatan, laporan, pengaturan, dan manajemen pengguna.

Secara visual dan fitur, aplikasi ini terlihat seperti prototipe operasional yang sudah cukup kaya. Namun secara data dan keamanan, proyek ini masih sangat bergantung pada `localStorage`, sehingga belum siap dianggap sebagai sistem produksi koperasi yang aman.

## 2. Tujuan Produk

Tujuan besar proyek ini adalah membuat satu sistem terpadu untuk:

- Menyediakan portal informasi Desa Cimuning.
- Mengelola berita dan agenda desa yang tampil ke publik.
- Mengelola direktori UMKM warga.
- Menjalankan kasir digital/POS koperasi.
- Mengelola produk, stok, transaksi, dan laporan POS.
- Mengelola anggota koperasi.
- Mencatat simpanan anggota.
- Mengelola pengajuan pinjaman dan angsuran.
- Menyediakan laporan keuangan sederhana.
- Mengatur pengguna berdasarkan role: `admin`, `kasir`, dan `anggota`.

Dengan kata lain, proyek ini mencoba menggabungkan **portal desa**, **sistem koperasi**, **POS**, dan **direktori UMKM** dalam satu aplikasi.

## 3. Tech Stack

Tech stack yang terbaca dari `package.json`, konfigurasi, dan source:

| Area | Teknologi |
| --- | --- |
| Framework frontend | React 19 |
| Routing dan SSR | TanStack Router + TanStack Start |
| Build tool | Vite 7 |
| Config wrapper | `@lovable.dev/vite-tanstack-config` |
| Styling | Tailwind CSS 4, CSS variables, custom theme |
| UI primitives | Radix UI + shadcn-style components |
| Icons | `lucide-react` |
| Chart | Chart.js, react-chartjs-2, Recharts |
| Forms/validation packages | react-hook-form, zod, resolvers, walau belum dominan dipakai |
| Backend/data scaffold | Supabase client tersedia, tapi belum dipakai untuk data utama |
| Deploy target | Cloudflare Workers via Wrangler |
| Lint/format | ESLint 9, Prettier 3 |

Catatan penting:

- Proyek ini memakai TanStack Start, bukan Next.js.
- `vite.config.ts` memakai config Lovable dan mengarahkan server SSR ke `src/server.ts`.
- `wrangler.jsonc` menunjukkan target Cloudflare Worker dengan `main: "src/server.ts"`.
- Ada `bun.lock` dan `package-lock.json`. Sebaiknya pilih satu package manager untuk pengembangan berikutnya. Karena `package-lock.json` ada, jalur paling aman untuk sekarang adalah `npm`.

## 4. Struktur Folder Penting

```text
.
+-- src/
|   +-- routes/                    # File-based routes TanStack Router
|   +-- components/                # Layout, PortalLink, ui-kit, dan komponen shadcn
|   +-- lib/                       # Auth lokal, storage lokal, upload helper, error page
|   +-- integrations/supabase/     # Supabase client dan generated types
|   +-- assets/                    # Logo/gambar lokal
|   +-- router.tsx                 # Router + React Query context
|   +-- start.ts                   # TanStack Start instance + middleware error
|   +-- server.ts                  # Cloudflare/SSR fetch wrapper
|   +-- styles.css                 # Tailwind theme, animasi, token warna
+-- supabase/
|   +-- config.toml                # Supabase project id
+-- public/
+-- package.json
+-- vite.config.ts
+-- wrangler.jsonc
+-- components.json
```

## 5. Cara Menjalankan

Perintah dari `package.json`:

```bash
npm run dev
npm run build
npm run preview
npm run lint
npm run format
```

Jika dependency belum ada:

```bash
npm install
```

Catatan:

- Folder `node_modules` ada di workspace lokal, tapi `.gitignore` sudah mengabaikannya.
- Folder ini tidak terbaca sebagai repository Git aktif saat dicek, jadi kemungkinan hasil ekstrak ZIP/import, bukan clone Git lengkap.
- File `.env` ada dan berisi konfigurasi Supabase. Jangan commit nilai rahasia dari `.env`.

## 6. Routing dan Modul

Route publik:

| Route | File | Fungsi |
| --- | --- | --- |
| `/` | `src/routes/index.tsx` | Portal berita Desa Cimuning, program, kegiatan, countdown, direktori UMKM |
| `/login` | `src/routes/login.tsx` | Login, daftar anggota, reset password lokal |

Route internal berada di layout `/_app`, tetapi URL akhirnya tetap pendek seperti `/dashboard`, `/pos`, dan seterusnya.

| Route | File | Role utama | Fungsi |
| --- | --- | --- | --- |
| `/dashboard` | `_app.dashboard.tsx` | semua | Ringkasan role, statistik, chart, aksi cepat |
| `/admin/berita` | `_app.admin.berita.tsx` | admin | CRUD berita dan upload gambar lokal |
| `/admin/kegiatan` | `_app.admin.kegiatan.tsx` | admin | CRUD kegiatan, banner, highlight countdown |
| `/admin/pengguna` | `_app.admin.pengguna.tsx` | admin | Kelola akun, role, status, reset password |
| `/pos` | `_app.pos.index.tsx` | admin/kasir | Kasir, keranjang, pembayaran, struk |
| `/pos/produk` | `_app.pos.produk.tsx` | admin/kasir | CRUD produk, harga, stok |
| `/pos/laporan` | `_app.pos.laporan.tsx` | admin | Laporan transaksi POS, filter periode, export CSV |
| `/anggota` | `_app.anggota.tsx` | admin | CRUD anggota koperasi |
| `/simpanan` | `_app.simpanan.tsx` | admin/anggota | Catat dan lihat simpanan |
| `/pinjaman` | `_app.pinjaman.tsx` | admin/anggota | Ajukan pinjaman, approval, cairkan, bayar angsuran |
| `/simpan-pinjam` | `_app.simpan-pinjam.tsx` | internal | Halaman navigasi modul simpan-pinjam |
| `/umkm` | `_app.umkm.index.tsx` | semua | Direktori dan kelola UMKM |
| `/umkm/daftar` | `_app.umkm.daftar.tsx` | admin | Tambah UMKM |
| `/laporan` | `_app.laporan.tsx` | admin | Laporan keuangan sederhana dan print/PDF |
| `/pengaturan` | `_app.pengaturan.tsx` | admin | Bunga, denda, reset data demo |

## 7. Role dan Hak Akses

Role didefinisikan di `src/lib/storage.ts`:

```ts
export type Role = "admin" | "kasir" | "anggota";
```

Hak menu didefinisikan di `src/components/AppLayout.tsx`.

Ringkasannya:

- `admin`
  - Akses hampir semua modul.
  - Bisa mengelola pengguna, berita, kegiatan, laporan, anggota, produk, POS, simpanan, pinjaman, UMKM, pengaturan.

- `kasir`
  - Akses dashboard, POS, produk, dan UMKM.
  - Tidak punya akses laporan keuangan besar, anggota, pengaturan, atau manajemen pengguna.

- `anggota`
  - Akses dashboard, simpanan, pinjaman, dan UMKM.
  - Pada simpanan, data difilter berdasarkan `anggotaId`.

Catatan batas akses:

- Proteksi route masih dilakukan di frontend dengan `useAuth()` dan redirect.
- Beberapa halaman admin melakukan redirect manual bila role bukan admin.
- Karena semua data ada di `localStorage`, kontrol role ini tidak bisa dianggap aman untuk produksi.

## 8. Sistem Auth Saat Ini

Auth berada di `src/lib/auth.tsx`.

Karakteristiknya:

- Session disimpan di `localStorage` dengan key `kmp_session_v1`.
- User dicari dari data lokal `loadDB().users`.
- Password disimpan sebagai string biasa di data lokal.
- Register mandiri hanya membuat role `anggota`.
- Reset password hanya berdasarkan username, tanpa verifikasi identitas.
- Role login dipilih dari form login.

Ini berarti auth saat ini cocok untuk demo/prototipe, bukan production.

Hal yang perlu diperbaiki jika proyek ingin serius dipakai:

- Pindah ke Supabase Auth atau backend auth lain.
- Hash password jika tetap memakai database sendiri.
- Jangan simpan password di frontend.
- Jangan tampilkan credential demo di UI produksi.
- Tambahkan proteksi server/RLS untuk data.
- Tambahkan session yang tervalidasi dari backend.

## 9. Data Layer Saat Ini

Data utama berada di `src/lib/storage.ts`.

Key `localStorage`:

- `kmp_data_v1`: seluruh data aplikasi.
- `kmp_session_v1`: session login.
- `kmp_splash_seen_v1`: splash portal di `sessionStorage`.

Model data lokal:

- `users`
- `anggota`
- `produk`
- `transaksi`
- `simpanan`
- `pinjaman`
- `umkm`
- `berita`
- `program`
- `kegiatan`
- `config`

Fungsi penting:

- `loadDB()`: baca data lokal, fallback ke seed.
- `saveDB(db)`: simpan data.
- `updateDB(fn)`: load, mutate, save.
- `resetDB()`: hapus data lokal dan kembali ke seed.
- `fmtRp(n)`: format rupiah.
- `todayISO()`: tanggal hari ini format `YYYY-MM-DD`.
- `uid(prefix)`: id semi-random.
- `nextAnggotaId(db)`: generate nomor anggota.

Sifat data:

- Persisten hanya di browser pengguna.
- Data tiap browser/perangkat bisa berbeda.
- Tidak ada sinkronisasi antar user.
- Tidak ada audit trail.
- Tidak ada backup.
- Upload gambar berita/kegiatan disimpan sebagai data URL di `localStorage`.
- Batas upload gambar helper adalah 1.5 MB per file.

## 10. Supabase

Folder `src/integrations/supabase` berisi:

- `client.ts`: Supabase client client-side/SSR.
- `client.server.ts`: Supabase admin client dengan service role untuk server.
- `auth-middleware.ts`: middleware bearer token untuk server function.
- `types.ts`: generated database types.

Namun pada saat dibaca:

- Aplikasi utama tidak mengimpor `supabase` di route selain file integration itu sendiri.
- `types.ts` menunjukkan tabel public masih kosong.
- `supabase/config.toml` hanya berisi `project_id`.
- `.env` berisi key seperti `SUPABASE_URL`, `SUPABASE_PUBLISHABLE_KEY`, dan varian `VITE_*`.

Kesimpulan:

Supabase sudah disiapkan sebagai scaffolding, tetapi belum menjadi sumber data aplikasi. Migrasi terbesar proyek ini kemungkinan adalah memindahkan `localStorage` ke Supabase database + auth + storage.

## 11. Modul Fitur

### Portal Publik

File: `src/routes/index.tsx`

Fitur:

- Splash intro sekali per sesi.
- Header portal dan tab Beranda/Berita/Program/Kegiatan.
- Breaking news ticker.
- Countdown untuk kegiatan `highlight` yang akan datang.
- Headline berita dan berita pilihan.
- Statistik total berita, program aktif, agenda, UMKM.
- Search global untuk berita, program, kegiatan, UMKM.
- Direktori UMKM aktif.
- Link WhatsApp untuk UMKM.
- CTA daftar/login.

Batas:

- Detail berita belum punya halaman detail.
- Isi berita panjang disimpan, tapi portal lebih banyak menampilkan ringkasan.
- Data publik tetap dari `localStorage`, jadi admin dan publik hanya konsisten di browser yang sama.

### Dashboard

File: `src/routes/_app.dashboard.tsx`

Fitur:

- Sambutan sesuai role.
- Quick actions berbeda per role.
- Statistik anggota aktif, total simpanan, pinjaman berjalan, omset hari ini.
- Chart transaksi 7 hari dan komposisi simpanan.
- Transaksi terakhir dan angsuran jatuh tempo.
- Ringkasan UMKM.

Batas:

- Semua perhitungan berasal dari data lokal.
- Chart tidak mengambil data server.

### POS Kasir

File:

- `src/routes/_app.pos.index.tsx`
- `src/routes/_app.pos.produk.tsx`
- `src/routes/_app.pos.laporan.tsx`

Fitur:

- Cari produk.
- Tambah produk ke keranjang.
- Atur qty, diskon, metode bayar.
- Validasi pembayaran tunai kurang.
- Simpan transaksi.
- Stok otomatis berkurang.
- Struk pembayaran dan print.
- CRUD produk.
- Laporan POS per hari, 7 hari, bulan ini.
- Export CSV.

Batas:

- Tombol `Tahan` belum mengimplementasikan penyimpanan transaksi tertahan.
- Tidak ada barcode scanner.
- Tidak ada refund/void transaksi.
- Tidak ada audit stok.
- Laba di laporan global bisa tidak akurat jika harga produk berubah setelah transaksi, karena margin dihitung dari data produk saat ini.

### Anggota, Simpanan, Pinjaman

File:

- `src/routes/_app.anggota.tsx`
- `src/routes/_app.simpanan.tsx`
- `src/routes/_app.pinjaman.tsx`
- `src/routes/_app.simpan-pinjam.tsx`

Fitur anggota:

- Tambah/edit/hapus anggota.
- Cari anggota.
- Status: Aktif, Tidak Aktif, Keluar.

Fitur simpanan:

- Catat setoran/penarikan.
- Jenis: Pokok, Wajib, Sukarela, Berjangka.
- Anggota hanya melihat simpanan sesuai `anggotaId`.

Fitur pinjaman:

- Ajukan pinjaman.
- Simulasi angsuran flat dan efektif/anuitas.
- Status: Diajukan, Disetujui, Ditolak, Cair, Lunas.
- Bayar angsuran per jadwal.
- Otomatis ubah status ke Lunas jika semua angsuran dibayar.

Batas:

- User anggota baru dari register belum otomatis dibuatkan data `anggota`.
- Pengajuan pinjaman tidak difilter khusus untuk anggota yang sedang login.
- Approval/pencairan masih bisa tampak sebagai aksi frontend, belum server-secured.
- Tidak ada dokumen kontrak, agunan, denda, atau histori pembayaran detail.

### UMKM

File:

- `src/routes/_app.umkm.index.tsx`
- `src/routes/_app.umkm.daftar.tsx`

Fitur:

- Admin melihat semua UMKM.
- Non-admin hanya melihat UMKM aktif.
- Filter kategori dan search.
- Admin bisa tambah, aktif/nonaktifkan, hapus.
- Link WhatsApp.
- UMKM aktif tampil di portal publik.

Batas:

- Belum ada edit UMKM.
- Produk UMKM tidak bisa dikelola dari UI tambah UMKM saat ini.
- Rating diisi manual/default, belum dari review.

### Berita dan Kegiatan

File:

- `src/routes/_app.admin.berita.tsx`
- `src/routes/_app.admin.kegiatan.tsx`

Fitur berita:

- Tambah/edit/hapus berita.
- Upload foto.
- Kategori: Pengumuman, Berita, Sosial, Pembangunan.

Fitur kegiatan:

- Tambah/edit/hapus kegiatan.
- Upload banner.
- Kategori: Gotong Royong, Posyandu, Rapat, Pelatihan, Perayaan, Olahraga.
- Tandai satu kegiatan sebagai highlight countdown.

Batas:

- Upload gambar disimpan di `localStorage`, bukan storage cloud.
- Tidak ada slug/detail route.
- Tidak ada publish/draft selain keberadaan data.

### Manajemen Pengguna

File: `src/routes/_app.admin.pengguna.tsx`

Fitur:

- Statistik akun.
- Filter role dan status.
- Tambah pengguna.
- Ubah role.
- Aktif/nonaktifkan akun.
- Reset password.
- Hapus akun.
- Proteksi dasar agar admin tidak mengubah/menghapus dirinya sendiri.

Batas:

- Semua password tersimpan plaintext di localStorage.
- Tidak ada email/OTP/verifikasi.
- Tidak ada password hashing.
- Tidak ada backend policy.

### Laporan dan Pengaturan

File:

- `src/routes/_app.laporan.tsx`
- `src/routes/_app.pengaturan.tsx`

Fitur laporan:

- Total simpanan.
- Total pinjaman cair.
- Omset POS total.
- Estimasi SHU.
- Neraca sederhana.
- Arus kas ringkas.
- Print/PDF via `window.print()`.

Fitur pengaturan:

- Bunga simpanan.
- Denda keterlambatan.
- Reset data demo.

Batas:

- Nilai bunga simpanan/denda belum terlihat dipakai secara luas.
- Laporan masih sederhana dan belum memenuhi standar akuntansi koperasi.

## 12. UI dan Styling

UI custom utama:

- `src/components/ui-kit.tsx`
  - `PageHeader`
  - `Card`
  - `StatCard`
  - `Btn`
  - `Input`
  - `Select`
  - `Field`
  - `Badge`
  - `Empty`

UI shadcn/Radix:

- Ada banyak file di `src/components/ui/*`.
- Tidak semuanya dipakai langsung di route saat ini, tapi tersedia sebagai library komponen.

Styling:

- `src/styles.css` menggunakan Tailwind 4.
- Warna dominan: merah primer, hitam/putih, hijau success, kuning warning.
- Ada dark mode class `.dark`.
- Ada animasi portal, splash, route loader, ticker, reveal-up.

Catatan encoding:

- Beberapa output file tampak menampilkan karakter mojibake, misalnya tanda hubung panjang, simbol copyright, atau emoji yang berubah menjadi teks aneh. Ini kemungkinan masalah encoding saat file dibuat/ditampilkan.
- Jika ingin merapikan proyek, normalisasi encoding ke UTF-8 bisa jadi pekerjaan terpisah.

## 13. Batas Proyek Saat Ini

Ini bagian paling penting kalau kamu akan melanjutkan proyek.

### Batas Teknis

- Data utama belum memakai backend.
- Supabase belum digunakan oleh fitur aplikasi.
- Tidak ada migration SQL.
- Tidak ada test.
- Tidak ada repository Git aktif di folder ini saat dicek.
- Ada dua lockfile: `bun.lock` dan `package-lock.json`.
- Banyak operasi masih memakai `alert()` dan `confirm()`.
- Belum ada error handling data yang kuat.
- Belum ada loading state async karena data masih lokal.

### Batas Keamanan

- Password tersimpan plaintext.
- Auth hanya frontend/localStorage.
- Role check bukan proteksi server.
- Data bisa dimodifikasi dari devtools browser.
- Credential demo ada di seed dan login UI.
- Upload gambar sebagai data URL bisa memperbesar localStorage.

### Batas Produk

- Portal berita belum punya halaman detail.
- POS belum punya transaksi tertahan, retur, void, barcode, shift kasir, cash drawer.
- Pinjaman belum punya dokumen, agunan, denda, approval bertingkat, histori pembayaran lengkap.
- Simpanan belum punya mutasi per anggota yang server-backed.
- Laporan masih estimasi kasar.
- UMKM belum punya edit detail, review, katalog lengkap, atau approval flow yang matang.
- Pendaftaran anggota belum otomatis sinkron dengan tabel anggota.

## 14. Prioritas Jika Ingin Melanjutkan

Urutan yang disarankan:

1. **Tentukan target proyek**
   - Apakah ini demo/prototipe untuk presentasi, atau sistem yang akan benar-benar dipakai?
   - Jika hanya demo, lanjutkan polishing UI dan fitur kecil.
   - Jika produksi, data/auth harus diprioritaskan.

2. **Rapikan project hygiene**
   - Jadikan folder ini repo Git.
   - Pilih satu package manager.
   - Jalankan lint/build.
   - Buat README dasar.
   - Pastikan `.env` tidak bocor.

3. **Migrasi auth**
   - Gunakan Supabase Auth.
   - Buat role/profile table.
   - Terapkan proteksi route dan RLS.

4. **Migrasi data dari localStorage ke Supabase**
   - Buat tabel: users/profiles, anggota, produk, transaksi, transaksi_items, simpanan, pinjaman, angsuran, umkm, berita, kegiatan, config.
   - Pindahkan fungsi `loadDB/updateDB` menjadi repository/service layer async.
   - Tambahkan loading/error state.

5. **Bangun storage gambar**
   - Berita/kegiatan/UMKM sebaiknya pakai Supabase Storage.
   - Jangan simpan gambar besar di localStorage.

6. **Kuatkan modul prioritas**
   - Kalau koperasi fokus jualan: prioritaskan POS, stok, laporan, shift kasir.
   - Kalau koperasi fokus simpan pinjam: prioritaskan anggota, simpanan, pinjaman, angsuran, audit.
   - Kalau fokus portal desa: prioritaskan detail berita, SEO, manajemen konten.

7. **Tambahkan test dan validasi**
   - Unit test untuk perhitungan angsuran.
   - Test utility format dan generator ID.
   - E2E sederhana untuk login, POS, simpanan, pinjaman.

## 15. File yang Paling Perlu Kamu Baca Dulu

Urutan baca yang paling efisien:

1. `src/lib/storage.ts`
   - Ini jantung data aplikasi.

2. `src/lib/auth.tsx`
   - Ini menjelaskan login/session/role.

3. `src/components/AppLayout.tsx`
   - Ini peta menu dan akses role.

4. `src/routes/index.tsx`
   - Ini portal publik.

5. `src/routes/_app.dashboard.tsx`
   - Ini ringkasan internal.

6. Modul sesuai prioritas:
   - POS: `_app.pos.index.tsx`, `_app.pos.produk.tsx`, `_app.pos.laporan.tsx`
   - Simpan pinjam: `_app.anggota.tsx`, `_app.simpanan.tsx`, `_app.pinjaman.tsx`
   - Portal admin: `_app.admin.berita.tsx`, `_app.admin.kegiatan.tsx`
   - User: `_app.admin.pengguna.tsx`

7. `src/styles.css`
   - Untuk memahami tema, warna, dan animasi.

8. `src/integrations/supabase/*`
   - Untuk memahami scaffolding backend yang belum dipakai.

## 16. Kesimpulan

Proyek ini sudah punya tampilan dan cakupan fitur yang cukup ambisius. Secara produk, arahnya jelas: menjadi pusat informasi Desa Cimuning sekaligus sistem operasional Koperasi Merah Putih.

Namun fondasi datanya masih demo/local. Jadi batas paling besar bukan di UI, melainkan di **persistensi data, keamanan, dan integrasi backend**. Kalau kamu diminta melanjutkan proyek ini, keputusan pertama yang perlu dibuat adalah apakah kamu akan:

- melanjutkan sebagai prototipe demo yang dipoles, atau
- mengubahnya menjadi aplikasi produksi dengan Supabase sebagai backend sungguhan.

Kalau targetnya produksi, pekerjaan paling penting adalah migrasi dari `localStorage` ke backend, memperbaiki auth, membuat database schema, dan mengunci akses role lewat server/RLS.
