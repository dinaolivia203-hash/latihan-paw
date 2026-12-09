"use client";

import Link from "next/link";
import useKoleksi from "../hooks/useKoleksi.js";
import mahasiswa from "../mahasiswa.json";

export default function Beranda() {
  const { items, loading } = useKoleksi();
  const jumlahKategori = new Set(items.map((item) => item.kategori)).size;

  return (
    <section className="beranda-card">
      <h1>Inventaris Laboratorium</h1>
      <p>Tema: {mahasiswa.tema}</p>
      {loading ? (
        <p>Memuat ringkasan...</p>
      ) : (
        <p>
          Ada {items.length} alat dalam {jumlahKategori} kategori.
        </p>
      )}
      <Link href="/koleksi" className="btn btn-koleksi">
        Lihat semua Alat
      </Link>
    </section>
  );
}
