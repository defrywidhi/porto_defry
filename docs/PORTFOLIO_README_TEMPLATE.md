# Template README untuk Auto-Fill Portofolio

Salin blok komentar HTML di bawah ini dan tempelkan di bagian mana saja pada `README.md` repository proyek Anda (biasanya di baris paling atas). Karena berbentuk komentar HTML (`<!-- ... -->`), blok ini **tidak akan terlihat** saat `README.md` dirender di GitHub, tetapi akan dibaca otomatis oleh halaman `/admin` portofolio saat Anda mengimpor atau menekan **Isi ulang dari README**.

## Blok Template

```markdown
<!-- portfolio
title_id: Nama Proyek (Bahasa Indonesia)
title_en: Project Name (English)
summary_id: Ringkasan singkat proyek dalam bahasa Indonesia untuk kartu portofolio.
summary_en: Short project summary in English for the portfolio card.
category: web
year: 2026
role_id: Fullstack Developer
role_en: Fullstack Developer
tech_stack: Next.js, TypeScript, Tailwind CSS, PostgreSQL
demo_url: https://contoh-demo.vercel.app
background_id: Jelaskan masalah atau latar belakang mengapa proyek ini dibuat.
background_en: Explain the problem or background behind building this project.
solution_id: Poin solusi pertama | Poin solusi kedua | Poin solusi ketiga
solution_en: First solution point | Second solution point | Third solution point
result_id: Jelaskan hasil atau dampak dari proyek ini.
result_en: Explain the outcome or impact of this project.
-->
```

## Aturan Pengisian

- **Satu key per baris** dengan format `key: nilai`. Key di luar daftar di atas akan diabaikan.
- **`category`**: hanya boleh salah satu dari `web`, `mobile`, atau `other`.
- **`year`**: 4 digit angka (contoh: `2026`).
- **`demo_url`**: harus diawali `https://` (maksimal 300 karakter).
- **`tech_stack`**: pisahkan dengan koma (`,`), maksimal 12 item, masing-masing maksimal 40 karakter.
- **`solution_id` / `solution_en`**: pisahkan tiap poin dengan ` | ` (pipa). Saat disimpan, tiap poin otomatis menjadi baris terpisah.
- **Batas panjang teks**:
  - `title_id`, `title_en`, `role_id`, `role_en`: maksimal 160 karakter
  - `summary_id`, `summary_en`: maksimal 1000 karakter
  - `background_*`, `solution_*`, `result_*`: maksimal 2000 karakter
- **Field yang dikosongkan atau tidak valid** akan diabaikan dan otomatis fallback ke metadata GitHub (nama repo, deskripsi repo, bahasa utama + topics, homepage, dan tahun pembuatan repo).

## Cara Kerja di `/admin`

1. Hanya berlaku untuk repository **publik** milik `defrywidhi` (`https://github.com/defrywidhi/nama-repo`).
2. Saat **Impor** proyek baru, sistem membaca metadata GitHub lalu menimpanya dengan field valid dari blok `<!-- portfolio -->` di `README.md`. Proyek baru selalu masuk sebagai **Draft**.
3. Jika Anda memperbarui blok `<!-- portfolio -->` di `README.md` di kemudian hari, klik **Isi ulang dari README** pada kartu proyek di `/admin`. Tombol ini **hanya menimpa key yang ada di blok README** — status publikasi, urutan tampil, dan pasangan repo tidak ikut berubah.
