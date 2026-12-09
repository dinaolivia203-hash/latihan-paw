"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const MENU = [
  { ke: "/", label: "Beranda" },
  { ke: "/koleksi", label: "Koleksi" },
  { ke: "/tambah", label: "Tambah" },
  { ke: "/statistik", label: "Statistik" },
  { ke: "/tentang", label: "Tentang" },
];

export default function Layout({ children }) {
  const pathname = usePathname();

  return (
    <div className="kerangka">
      <header className="kepala">
        <strong>Daftar Investaris Laboratorium</strong>
        <nav className="menu">
          {MENU.map(({ ke, label }) => (
            <Link
              key={ke}
              href={ke}
              className={pathname === ke ? "active" : undefined}
            >
              {label}
            </Link>
          ))}
        </nav>
      </header>
      <main className="isi">{children}</main>
      <footer className="kaki">Ujian Tengah Semester Pengembangan Aplikasi Web</footer>
    </div>
  );
}
