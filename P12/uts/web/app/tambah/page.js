"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import useKoleksi from "../../hooks/useKoleksi.js";

const AWAL = { judul: "", kategori: "Kabel Jaringan", kodeAlat: "", jumlah: "", kondisi: "baik" };

export default function Tambah() {
  const { tambah } = useKoleksi();
  const router = useRouter();
  const [form, setForm] = useState(AWAL);
  const [galat, setGalat] = useState("");
  const [menyimpan, setMenyimpan] = useState(false);

  const ubah = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const simpan = async (e) => {
    e.preventDefault();
    if (form.judul.trim().length < 3) {
      setGalat("Judul wajib diisi, minimal 3 karakter.");
      return;
    }

    setMenyimpan(true);
    const hasil = await tambah({ ...form, judul: form.judul.trim() });
    setMenyimpan(false);

    if (hasil.ok) {
      router.push("/koleksi");
    } else {
      setGalat(hasil.pesan);
    }
  };

  return (
    <form className="formulir" onSubmit={simpan} noValidate>
      <h1>Tambah Data Inventaris</h1>

      <label htmlFor="judul">Judul</label>
      <input id="judul" name="judul" value={form.judul} onChange={ubah} />
      {galat && <p role="alert">{galat}</p>}

      <label htmlFor="kategori">Kategori</label>
      <select id="kategori" name="kategori" value={form.kategori} onChange={ubah}>
        <option>Kabel Jaringan</option>
        <option>Perangkat input</option>
        <option>Perangkat output</option>
        <option>Perabot</option>
      </select>

      <label htmlFor="kodeAlat">Kode Alat</label>
      <input id="kodeAlat" name="kodeAlat" value={form.kodeAlat} onChange={ubah} />

      <label htmlFor="jumlah">Jumlah</label>
      <input id="jumlah" name="jumlah" value={form.jumlah} onChange={ubah} />

      <label htmlFor="kondisi">Kondisi</label>
      <select id="kondisi" name="kondisi" value={form.kondisi} onChange={ubah}>
        <option value="baik">baik</option>
        <option value="rusak">rusak</option>
        <option value="perlu servis">perlu servis</option>
      </select>

      <button type="submit" disabled={menyimpan}>
        Simpan
      </button>
    </form>
  );
}
