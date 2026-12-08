# Admin portofolio dan sinkronisasi GitHub

Admin berada di `/admin`. Fitur ini memakai Supabase Auth untuk autentikasi dan
Supabase Postgres untuk status publikasi, pasangan repository GitHub, serta teks
kustom. Hanya repository yang dipasangkan dengan proyek portofolio yang dibaca
metadatanya; repository lain di profil GitHub tidak akan diimpor.

## Persiapan Supabase

1. Buat project Supabase dan salin URL project, anon key, serta service-role key.
2. Jalankan file migration berikut secara berurutan pada SQL Editor Supabase:
   - `supabase/migrations/202612080001_portfolio_project_settings.sql`
   - `supabase/migrations/202612080002_portfolio_db_projects.sql`
   - `supabase/migrations/202612080003_seed_static_projects.sql`
3. Buat satu user admin di Supabase Auth dengan email yang sama dengan
   `ADMIN_EMAIL`. Matikan pendaftaran publik setelah user dibuat.
4. Jangan pernah menaruh service-role key di variabel `NEXT_PUBLIC_*` atau di
   kode browser. RLS aktif pada tabel; aplikasi server memakai service-role key
   setelah memeriksa sesi admin.

## Environment variables

Tambahkan di environment lokal/deployment:

```text
SUPABASE_URL=https://<project-ref>.supabase.co
SUPABASE_ANON_KEY=<supabase-anon-key>
SUPABASE_SERVICE_ROLE_KEY=<supabase-service-role-key>
ADMIN_EMAIL=<email-admin-supabase>
GITHUB_TOKEN=<opsional-token-github-read-only>
```

`GITHUB_TOKEN` opsional; tanpa token, GitHub API tetap dapat dipakai dengan
rate limit publik. Bila digunakan, cukup beri izin baca metadata repository dan
simpan sebagai secret server-side.

## Pasangan repository & pembaruan metadata

- Pasangan repository (`defrywidhi/nama-repo`) dapat diatur langsung dari halaman
  `/admin` pada masing-masing proyek, atau dikosongkan bila proyek tidak
  terhubung ke repository.
- Anda juga bisa menambahkan proyek baru langsung dari `/admin` dengan menempel
  link repository publik milik `defrywidhi` (`https://github.com/defrywidhi/nama-repo`).
  Proyek hasil impor otomatis berstatus **Draft** (tersembunyi) sampai Anda
  melengkapi detailnya dan mencentang **Tampilkan di situs**.
- Untuk auto-fill lengkap (judul ID/EN, deskripsi, kategori, tech stack, role,
  dan studi kasus) langsung dari `README.md` proyek, ikuti format di
  `docs/PORTFOLIO_README_TEMPLATE.md`. Anda juga bisa menekan **Isi ulang dari
  README** pada kartu proyek kapan saja setelah memperbarui README.
- Metadata GitHub (star, fork, bahasa, waktu pembaruan) diambil langsung di
  server menggunakan Next.js cache (`"use cache"` dengan `cacheLife("days")`),
  sehingga otomatis diperbarui harian tanpa perlu cron job maupun `CRON_SECRET`.
- Konten kurasi (judul, deskripsi, urutan, dan status publikasi) tersimpan
  terpisah di Supabase dan tidak pernah ditimpa oleh data GitHub.
