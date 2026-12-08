import type { Locale } from "./config";

export type Dictionary = {
  meta: {
    title: string;
    description: string;
  };
  nav: {
    about: string;
    projects: string;
    contact: string;
    downloadCv: string;
  };
  hero: {
    greeting: string;
    role: string;
    tagline: string;
    viewProjects: string;
    downloadCv: string;
  };
  about: {
    title: string;
    description: string;
    techStackTitle: string;
  };
  projects: {
    title: string;
    subtitle: string;
    filterAll: string;
    filterWeb: string;
    filterMobile: string;
    filterOther: string;
    viewDetail: string;
    liveDemo: string;
    sourceCode: string;
    backToProjects: string;
    roleLabel: string;
    yearLabel: string;
    backgroundTitle: string;
    solutionTitle: string;
    techTitle: string;
    resultTitle: string;
  };
  github: {
    title: string;
    subtitle: string;
    viewProfile: string;
    totalRepos: string;
    topLanguages: string;
  };
  contact: {
    title: string;
    subtitle: string;
    sendEmail: string;
    linkedin: string;
    github: string;
  };
  footer: {
    rights: string;
    builtWith: string;
  };
};

const dictionaries: Record<Locale, Dictionary> = {
  id: {
    meta: {
      title: "Defry — Portofolio Developer",
      description:
        "Portofolio personal Defry yang menampilkan proyek-proyek web dan aplikasi, keahlian teknis, serta pengalaman pengembangan perangkat lunak.",
    },
    nav: {
      about: "Tentang",
      projects: "Proyek",
      contact: "Kontak",
      downloadCv: "Unduh CV",
    },
    hero: {
      greeting: "Halo, saya Defry",
      role: "Web & Software Developer",
      tagline:
        "Membangun aplikasi web yang cepat, terstruktur, dan nyaman digunakan dengan fokus pada performa serta pengalaman pengguna.",
      viewProjects: "Lihat Proyek",
      downloadCv: "Unduh CV",
    },
    about: {
      title: "Tentang Saya",
      description:
        "Saya seorang developer yang berfokus pada pengembangan aplikasi web modern. Saya senang mengubah ide menjadi produk digital yang rapi, cepat, dan mudah dipelihara.",
      techStackTitle: "Teknologi Utama",
    },
    projects: {
      title: "Proyek Pilihan",
      subtitle: "Beberapa proyek yang telah saya bangun dan kembangkan.",
      filterAll: "Semua",
      filterWeb: "Web",
      filterMobile: "Mobile",
      filterOther: "Lainnya",
      viewDetail: "Detail",
      liveDemo: "Live Demo",
      sourceCode: "GitHub",
      backToProjects: "Kembali ke Daftar Proyek",
      roleLabel: "Peran",
      yearLabel: "Tahun",
      backgroundTitle: "Latar Belakang & Masalah",
      solutionTitle: "Solusi & Fitur Utama",
      techTitle: "Teknologi yang Digunakan",
      resultTitle: "Tantangan & Hasil",
    },
    github: {
      title: "Aktivitas GitHub",
      subtitle: "Ringkasan repositori dan kontribusi kode terbaru saya.",
      viewProfile: "Lihat Profil GitHub",
      totalRepos: "Total Repositori",
      topLanguages: "Bahasa Utama",
    },
    contact: {
      title: "Mari Terhubung",
      subtitle:
        "Tertarik bekerja sama atau sedang mencari kandidat untuk tim Anda? Jangan ragu untuk menghubungi saya.",
      sendEmail: "Kirim Email",
      linkedin: "LinkedIn",
      github: "GitHub",
    },
    footer: {
      rights: "Hak cipta dilindungi.",
      builtWith: "Dibangun dengan Next.js.",
    },
  },
  en: {
    meta: {
      title: "Defry — Developer Portfolio",
      description:
        "Personal portfolio of Defry showcasing web and software projects, technical skills, and development experience.",
    },
    nav: {
      about: "About",
      projects: "Projects",
      contact: "Contact",
      downloadCv: "Download CV",
    },
    hero: {
      greeting: "Hi, I'm Defry",
      role: "Web & Software Developer",
      tagline:
        "Building fast, well-structured, and user-friendly web applications with a strong focus on performance and clean user experience.",
      viewProjects: "View Projects",
      downloadCv: "Download CV",
    },
    about: {
      title: "About Me",
      description:
        "I'm a developer focused on building modern web applications. I enjoy turning ideas into clean, fast, and maintainable digital products.",
      techStackTitle: "Core Tech Stack",
    },
    projects: {
      title: "Featured Projects",
      subtitle: "A selection of projects I have built and worked on.",
      filterAll: "All",
      filterWeb: "Web",
      filterMobile: "Mobile",
      filterOther: "Other",
      viewDetail: "Details",
      liveDemo: "Live Demo",
      sourceCode: "GitHub",
      backToProjects: "Back to Projects",
      roleLabel: "Role",
      yearLabel: "Year",
      backgroundTitle: "Background & Problem",
      solutionTitle: "Solution & Key Features",
      techTitle: "Technologies Used",
      resultTitle: "Challenges & Results",
    },
    github: {
      title: "GitHub Activity",
      subtitle: "A snapshot of my public repositories and recent code.",
      viewProfile: "View GitHub Profile",
      totalRepos: "Public Repos",
      topLanguages: "Top Languages",
    },
    contact: {
      title: "Get in Touch",
      subtitle:
        "Interested in working together or hiring for your team? Feel free to reach out.",
      sendEmail: "Send Email",
      linkedin: "LinkedIn",
      github: "GitHub",
    },
    footer: {
      rights: "All rights reserved.",
      builtWith: "Built with Next.js.",
    },
  },
};

export function getDictionary(locale: Locale): Dictionary {
  return dictionaries[locale];
}
