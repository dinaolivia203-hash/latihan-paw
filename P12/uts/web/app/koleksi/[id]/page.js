"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import useKoleksi from "../../../hooks/useKoleksi.js";

export default function Detail() {
  const { id } = useParams();
  const router = useRouter();
  const { items, loading, hapus } = useKoleksi();
  const item = items.find((i) => String(i.id) === id);

  if (loading) return <p>Memuat data...</p>;
  if (!item) {
    return (
      <section>
        <h1>Item tidak ditemukan</h1>
        <Link href="/koleksi">Kembali ke koleksi</Link>
      </section>
    );
  }

  const konfirmasiHapus = async () => {
    if (window.confirm(`Hapus "${item.judul}"?`)) {
      try {
        await hapus(item.id);
        router.push("/koleksi");
      } catch (err) {
        window.alert(err.message);
      }
    }
  };

  return (
    <section>
      <h1>{item.judul}</h1>
      <dl>
        <dt>Kategori</dt>
        <dd>{item.kategori}</dd>
        <dt>Kode Alat</dt>
        <dd>{item.kodeAlat}</dd>
        <dt>Jumlah</dt>
        <dd>{item.jumlah}</dd>
        <dt>Kondisi</dt>
        <dd>{item.kondisi}</dd>
      </dl>
      <div className="aksi">
        <button type="button" className="btn btn-hapus" onClick={konfirmasiHapus}>
          Hapus
        </button>
        <Link href="/koleksi" className="btn btn-kembali">
          Kembali
        </Link>
      </div>
    </section>
  );
}
