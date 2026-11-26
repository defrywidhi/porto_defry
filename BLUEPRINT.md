# Blueprint Website Portofolio — Defry

Dokumen ini merupakan acuan utama perancangan dan pengembangan website portofolio personal berdasarkan hasil analisis kebutuhan (System Analysis).

---

## 1. Tujuan & Target Pengguna

* **Tujuan Utama:** Menjadi pusat kumpulan proyek yang pernah dibuat sekaligus media presentasi profesional saat melamar kerja (dilampirkan pada CV/lamaran).
* **Target Pengguna:**
  1. **HRD / Recruiter:** Membutuhkan gambaran cepat (30–60 detik) mengenai profil, keahlian, proyek utama, serta akses instan untuk mengunduh CV dan menghubungi kandidat.
  2. **Technical User / Tech Lead:** Membutuhkan akses langsung ke **Live Demo**, **Source Code (GitHub)**, dan studi kasus singkat tiap proyek.
* **Aksi Utama (CTA):**
  * **Primary CTA:** Download CV (PDF) & Hubungi Saya (Email / LinkedIn).
  * **Secondary CTA:** Lihat Live Demo & Repository GitHub di setiap proyek.

---

## 2. Ruang Lingkup Fitur (MVP)

1. **Hero & Profil Singkat:** Nama, peran utama, ringkasan nilai jual (1–2 kalimat), tombol Lihat Proyek, Download CV, dan ikon GitHub/LinkedIn.
2. **Tentang Saya & Tech Stack:** Deskripsi singkat latar belakang/pengalaman serta daftar teknologi yang dikuasai.
3. **Showcase Proyek:** Grid proyek pilihan dengan filter kategori, tag teknologi, tautan Live Demo & GitHub, serta halaman detail studi kasus per proyek.
4. **Integrasi GitHub:** Menampilkan ringkasan profil/statistik dan beberapa repository terbaru (di-fetch saat *build* / ISR agar tidak membebani sisi klien).
5. **Multibahasa (ID / EN):** Toggle pergantian bahasa Indonesia dan Inggris.
6. **Bagian Kontak & Footer:** Tautan langsung ke Email, LinkedIn, dan GitHub.

---

## 3. Batasan Sistem & Prioritas Kualitas

* **Anggaran & Hosting:** Rp 0 (*Free Tier*), dideploy menggunakan **Vercel** (terhubung otomatis dengan repository GitHub).
* **Pengelolaan Konten:** Menggunakan **File-based Content** (`src/data/projects.ts` / JSON / MDX) di dalam repository Git. Tidak menggunakan Admin Dashboard pada fase MVP agar tetap gratis, aman, ringan, dan mudah di-upgrade ke Headless CMS di kemudian hari.
* **Prioritas Utama:**
  1. **Performa:** Loading cepat, Core Web Vitals optimal (SSG/ISR, `next/image`, minim JavaScript di klien).
  2. **SEO:** `generateMetadata` dinamis per halaman & bahasa, Open Graph untuk preview link saat dibagikan, `sitemap.xml`, dan `robots.txt`.
  3. **Animasi:** Halus dan ringan menggunakan **Framer Motion** (misal: *scroll reveal* dengan `viewport={{ once: true }}` dan *micro-interaction* pada kartu/tombol).

---

## 4. Tech Stack

* **Framework:** Next.js (App Router) + TypeScript
* **Styling:** Tailwind CSS
* **Animasi:** Framer Motion
* **Deployment:** Vercel (Free Tier)

---

## 5. Sitemap & Routing

* `/` → Redirect otomatis ke `/id` atau `/en`
* `/id` & `/en` → Halaman Utama (One-Page Showcase)
* `/id/projects/[slug]` & `/en/projects/[slug]` → Halaman Detail Proyek
* `/cv-id.pdf` & `/cv-en.pdf` → File CV statis

---

## 6. Wireframe Teks

### A. Halaman Utama (`/[locale]`)

```text
+-----------------------------------------------------------------------+
| [Nama/Logo]       Tentang   Proyek   Kontak     [ID | EN] [Download CV]|  <- Sticky Navbar
+-----------------------------------------------------------------------+

+-----------------------------------------------------------------------+
|  HERO SECTION                                                         |
|  Halo, saya [Nama Anda]                                               |
|  [Peran Utama, mis: Fullstack / Frontend Developer]                   |
|  "1-2 kalimat singkat tentang fokus & nilai yang Anda tawarkan."      |
|                                                                       |
|  [ Lihat Proyek ]   [ Download CV ]       (Icon: GitHub | LinkedIn)   |
+-----------------------------------------------------------------------+

+-----------------------------------------------------------------------+
|  TENTANG SAYA & KEAHLIAN                                              |
|  Paragraf singkat (3-4 baris) tentang latar belakang, pengalaman,     |
|  dan jenis masalah yang biasa Anda selesaikan.                        |
|                                                                       |
|  Tech Stack:                                                          |
|  [Next.js] [React] [TypeScript] [Tailwind] [Node.js] [PostgreSQL] ... |
+-----------------------------------------------------------------------+

+-----------------------------------------------------------------------+
|  PROYEK PILIHAN                                    [Semua][Web][App]  |
|                                                                       |
|  +-----------------------+  +-----------------------+                 |
|  | [Thumbnail / Preview] |  | [Thumbnail / Preview] |                 |
|  | Nama Proyek 1         |  | Nama Proyek 2         |                 |
|  | Ringkasan 1-2 baris.. |  | Ringkasan 1-2 baris.. |                 |
|  | [Next.js] [Tailwind]  |  | [React] [Express]     |                 |
|  | [Detail] [Demo] [Git] |  | [Detail] [Demo] [Git] |                 |
|  +-----------------------+  +-----------------------+                 |
+-----------------------------------------------------------------------+

+-----------------------------------------------------------------------+
|  AKTIVITAS GITHUB (Di-fetch saat build / ISR agar nol lag)            |
|  Statistik ringkas (Total Repo, Bahasa Utama) + 3-4 Repo Terbaru      |
|  [ Lihat Profil GitHub -> ]                                           |
+-----------------------------------------------------------------------+

+-----------------------------------------------------------------------+
|  KONTAK                                                               |
|  "Tertarik bekerja sama atau sedang mencari kandidat untuk tim Anda?" |
|  [ Kirim Email ]   [ LinkedIn ]   [ GitHub ]                          |
+-----------------------------------------------------------------------+
|  © 2026 [Nama Anda]. Built with Next.js.                              |  <- Footer
+-----------------------------------------------------------------------+
```

### B. Halaman Detail Proyek (`/[locale]/projects/[slug]`)

```text
+-----------------------------------------------------------------------+
|  <- Kembali ke Daftar Proyek                                          |
|                                                                       |
|  NAMA PROYEK                                                          |
|  Ringkasan singkat proyek dalam 1-2 kalimat.                          |
|  Peran: [Frontend/Fullstack]  |  Tahun: [2025]                        |
|  [ Live Demo ↗ ]   [ Source Code (GitHub) ↗ ]                         |
|                                                                       |
|  +-----------------------------------------------------------------+  |
|  |                    [Screenshot / Preview Utama]                 |  |
|  +-----------------------------------------------------------------+  |
|                                                                       |
|  1. Latar Belakang & Masalah                                          |
|  2. Solusi & Fitur Utama                                              |
|  3. Teknologi yang Digunakan                                          |
|  4. Tantangan & Hasil                                                 |
+-----------------------------------------------------------------------+
```

---

## 7. Skema Data Proyek (`src/data/projects.ts`)

```ts
export type LocalizedText = {
  id: string;
  en: string;
};

export type Project = {
  slug: string;
  title: LocalizedText;
  summary: LocalizedText;
  description: LocalizedText;
  category: "web" | "mobile" | "other";
  role: LocalizedText;
  techStack: string[];
  thumbnail: string;
  demoUrl?: string;
  githubUrl: string;
  year: string;
  featured: boolean;
};
```

---

## 8. Tahapan Pengerjaan (Roadmap)

- [x] **Tahap 1 — Inisialisasi Proyek:** Setup Next.js (App Router), TypeScript, Tailwind CSS, dan Framer Motion.
- [x] **Tahap 2 — Fondasi i18n & Layout:** Routing `/id` dan `/en`, kamus teks multibahasa, Navbar, Footer, dan konfigurasi SEO dasar.
- [ ] **Tahap 3 — Data & Konten:** Pembuatan struktur `src/data/projects.ts`, profil, dan integrasi fetch GitHub API (ISR).
- [ ] **Tahap 4 — Implementasi UI & Animasi:** Membangun seluruh section halaman utama dan halaman detail proyek dengan animasi ringan.
- [ ] **Tahap 5 — Optimasi & Deployment:** Audit performa (Lighthouse), pengecekan SEO/Open Graph, dan deploy ke Vercel.
