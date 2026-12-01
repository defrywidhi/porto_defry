import type { Locale } from "@/i18n/config";

export type LocalizedText = Record<Locale, string>;

export type ProjectCategory = "web" | "mobile" | "other";

export type Project = {
  slug: string;
  title: LocalizedText;
  summary: LocalizedText;
  category: ProjectCategory;
  role: LocalizedText;
  techStack: string[];
  thumbnail?: string;
  demoUrl?: string;
  githubUrl: string;
  year: string;
  featured: boolean;
  caseStudy: {
    background: LocalizedText;
    solution: Record<Locale, string[]>;
    result: LocalizedText;
  };
};

export const projects: Project[] = [
  {
    slug: "portfolio-website",
    title: {
      id: "Website Portofolio Personal",
      en: "Personal Portfolio Website",
    },
    summary: {
      id: "Website portofolio multibahasa (ID/EN) berbasis Next.js dengan fokus pada performa tinggi, SEO optimal, dan integrasi GitHub.",
      en: "Bilingual (ID/EN) personal portfolio built with Next.js, focused on high performance, optimal SEO, and GitHub integration.",
    },
    category: "web",
    role: {
      id: "Fullstack Developer",
      en: "Fullstack Developer",
    },
    techStack: ["Next.js", "TypeScript", "Tailwind CSS", "Framer Motion"],
    demoUrl: "https://defry.vercel.app",
    githubUrl: "https://github.com/defrywidhi",
    year: "2026",
    featured: true,
    caseStudy: {
      background: {
        id: "Dibutuhkan media terpusat untuk menampilkan kumpulan proyek secara profesional bagi HRD maupun Technical User saat melamar kerja.",
        en: "Needed a centralized platform to professionally showcase projects for recruiters and technical leads during job applications.",
      },
      solution: {
        id: [
          "Arsitektur static-first dengan Next.js App Router untuk waktu muat cepat.",
          "Dukungan multibahasa (ID & EN) serta metadata SEO dinamis per halaman.",
          "Integrasi GitHub API dengan caching agar data repositori selalu terbarui tanpa membebani klien.",
        ],
        en: [
          "Static-first architecture with Next.js App Router for fast page loads.",
          "Bilingual (ID & EN) support with dynamic per-page SEO metadata.",
          "Cached GitHub API integration to keep repository data fresh with zero client lag.",
        ],
      },
      result: {
        id: "Menghasilkan situs portofolio yang ringan, ramah SEO, mudah diperbarui melalui file data, dan siap dideploy gratis di Vercel.",
        en: "Delivered a lightweight, SEO-friendly portfolio that is easy to maintain via file-based data and ready for free Vercel deployment.",
      },
    },
  },
  {
    slug: "task-management-app",
    title: {
      id: "Aplikasi Manajemen Tugas",
      en: "Task Management App",
    },
    summary: {
      id: "Aplikasi web untuk mengelola daftar pekerjaan harian, prioritas, dan progres proyek tim secara terstruktur.",
      en: "Web application for organizing daily tasks, priorities, and team project progress in a structured workflow.",
    },
    category: "web",
    role: {
      id: "Frontend Developer",
      en: "Frontend Developer",
    },
    techStack: ["React", "TypeScript", "Tailwind CSS", "REST API"],
    githubUrl: "https://github.com/defrywidhi",
    year: "2025",
    featured: true,
    caseStudy: {
      background: {
        id: "Pencatatan tugas yang tersebar di berbagai catatan membuat pelacakan prioritas dan tenggat waktu menjadi tidak efisien.",
        en: "Scattered task notes made tracking priorities and deadlines inefficient.",
      },
      solution: {
        id: [
          "Antarmuka papan tugas yang responsif dengan filter status dan pencarian instan.",
          "Struktur komponen modular menggunakan React dan TypeScript.",
          "Desain minimalis yang memudahkan fokus pada tugas prioritas tinggi.",
        ],
        en: [
          "Responsive task board interface with status filters and instant search.",
          "Modular component architecture built with React and TypeScript.",
          "Minimalist UI designed to keep focus on high-priority items.",
        ],
      },
      result: {
        id: "Mempercepat pengelolaan alur kerja harian dengan antarmuka yang bersih dan responsif di desktop maupun perangkat mobile.",
        en: "Streamlined daily workflow management with a clean, responsive interface across desktop and mobile devices.",
      },
    },
  },
  {
    slug: "inventory-dashboard",
    title: {
      id: "Dashboard Inventaris & Laporan",
      en: "Inventory & Reporting Dashboard",
    },
    summary: {
      id: "Sistem pencatatan stok barang dan ringkasan laporan transaksi untuk membantu operasional usaha kecil.",
      en: "Stock tracking and transaction reporting dashboard built to support small business operations.",
    },
    category: "other",
    role: {
      id: "Fullstack Developer",
      en: "Fullstack Developer",
    },
    techStack: ["Next.js", "Node.js", "PostgreSQL", "Tailwind CSS"],
    githubUrl: "https://github.com/defrywidhi",
    year: "2025",
    featured: true,
    caseStudy: {
      background: {
        id: "Pencatatan stok secara manual rentan terhadap kesalahan hitung dan menyulitkan pembuatan rekap bulanan.",
        en: "Manual stock tracking was prone to counting errors and slowed down monthly reporting.",
      },
      solution: {
        id: [
          "CRUD produk dan riwayat keluar-masuk barang yang tersimpan terpusat di PostgreSQL.",
          "Ringkasan metrik stok menipis dan rekap transaksi otomatis.",
          "Validasi data di sisi server untuk menjaga konsistensi stok.",
        ],
        en: [
          "Centralized product CRUD and stock movement history stored in PostgreSQL.",
          "Automated low-stock alerts and transaction summary metrics.",
          "Server-side validation to ensure stock data consistency.",
        ],
      },
      result: {
        id: "Mengurangi kesalahan pencatatan manual dan mempercepat proses pengecekan stok harian.",
        en: "Reduced manual recording errors and accelerated daily inventory checks.",
      },
    },
  },
];

export function getAllProjects(): Project[] {
  return projects;
}

export function getFeaturedProjects(): Project[] {
  return projects.filter((project) => project.featured);
}

export function getProjectBySlug(slug: string): Project | undefined {
  return projects.find((project) => project.slug === slug);
}
