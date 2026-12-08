"use client";

import { useEffect, useState } from "react";
import KartuMatkul from "../components/KartuMatkul";

const API = "http://127.0.0.1:8000";
const KOSONG = { kode: "", nama: "", sks: "" };

export default function Beranda() {
  const [matkul, setMatkul] = useState([]);
  const [status, setStatus] = useState("memuat");
  const [pesan, setPesan] = useState("");

  const [form, setForm] = useState(KOSONG);
  const [errors, setErrors] = useState({});
  const [info, setInfo] = useState("");
  const [mengirim, setMengirim] = useState(false);

  async function muatData() {
    try {
      const res = await fetch(`${API}/matkul`);
      if (!res.ok) {
        throw new Error(`Server membalas HTTP ${res.status}`);
      }
      const data = await res.json();
      setMatkul(data);
      setStatus("siap");
    } catch (err) {
      setPesan(err.message);
      setStatus("gagal");
    }
  }

  useEffect(() => {
    muatData();
  }, []);

  function ubahInput(e) {
    const { name, value } = e.target;
    setForm({ ...form, [name]: value });
  }

  async function kirim(e) {
    e.preventDefault();
    setErrors({});
    setInfo("");
    setMengirim(true);

    try {
      const res = await fetch(`${API}/matkul`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });

      const data = await res.json().catch(() => ({}));

      if (res.status === 201) {
        setForm(KOSONG);
        setInfo("Mata kuliah berhasil ditambahkan.");
        await muatData();
        return;
      }

      if (res.status === 422 && Array.isArray(data.detail)) {
        const hasil = {};
        for (const err of data.detail) {
          const field = err.loc[err.loc.length - 1];
          hasil[field] = err.msg;
        }
        setErrors(hasil);
        return;
      }

      if (res.status === 409) {
        setErrors({ kode: data.detail });
        return;
      }

      setInfo(`Server membalas HTTP ${res.status}`);
    } catch (err) {
      setInfo(`Gagal mengirim: ${err.message}`);
    } finally {
      setMengirim(false);
    }
  }

  const totalSks = matkul.reduce((jumlah, m) => jumlah + m.sks, 0);

  return (
    <main>
      <h1>Mata kuliah</h1>

      <form onSubmit={kirim} noValidate>
        <h2>Tambah mata kuliah</h2>

        <p>
          <label htmlFor="kode">Kode</label>
          <br />
          <input
            id="kode"
            name="kode"
            value={form.kode}
            onChange={ubahInput}
            placeholder="IF25-22100"
          />
          {errors.kode && (
            <span role="alert" style={{ color: "crimson", display: "block" }}>
              {errors.kode}
            </span>
          )}
        </p>

        <p>
          <label htmlFor="nama">Nama</label>
          <br />
          <input
            id="nama"
            name="nama"
            value={form.nama}
            onChange={ubahInput}
            placeholder="Pemrograman Web Lanjut"
          />
          {errors.nama && (
            <span role="alert" style={{ color: "crimson", display: "block" }}>
              {errors.nama}
            </span>
          )}
        </p>

        <p>
          <label htmlFor="sks">SKS</label>
          <br />
          <input
            id="sks"
            name="sks"
            type="number"
            value={form.sks}
            onChange={ubahInput}
            placeholder="3"
          />
          {errors.sks && (
            <span role="alert" style={{ color: "crimson", display: "block" }}>
              {errors.sks}
            </span>
          )}
        </p>

        <button type="submit" disabled={mengirim}>
          {mengirim ? "Mengirim..." : "Tambah"}
        </button>

        {info && <p role="status">{info}</p>}
      </form>

      <p>Total SKS: {totalSks}</p>

      {status === "memuat" && <p>Memuat mata kuliah...</p>}

      {status === "gagal" && (
        <p role="alert">
          Gagal memuat: {pesan}. Periksa apakah API berjalan dan CORS sudah
          aktif.
        </p>
      )}

      {status === "siap" &&
        matkul.map((m) => <KartuMatkul key={m.kode} {...m} />)}
    </main>
  );
}