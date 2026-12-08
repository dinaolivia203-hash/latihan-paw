"use client";

import { useEffect, useState } from "react";

const API = "http://127.0.0.1:8001";
const KOSONG = {
  nama: "",
  kode_alat: "",
  jumlah: "",
  kondisi: "baik",
  kategori_id: "",
};

export default function Beranda() {
  const [kategori, setKategori] = useState([]);
  const [item, setItem] = useState([]);
  const [status, setStatus] = useState("memuat");
  const [pesan, setPesan] = useState("");

  const [form, setForm] = useState(KOSONG);
  const [editId, setEditId] = useState(null);
  const [errors, setErrors] = useState({});
  const [info, setInfo] = useState("");
  const [mengirim, setMengirim] = useState(false);
  const [filter, setFilter] = useState("");

  async function muatData() {
    setStatus("memuat");
    try {
      const [resKategori, resItem] = await Promise.all([
        fetch(`${API}/kategori`),
        fetch(`${API}/item`),
      ]);
      if (!resKategori.ok || !resItem.ok) {
        throw new Error(`API membalas HTTP ${resKategori.status}`);
      }
      setKategori(await resKategori.json());
      setItem(await resItem.json());
      setStatus("siap");
    } catch (err) {
      setPesan(err.message);
      setStatus("gagal");
    }
  }

  useEffect(() => {
    muatData();
  }, []);

  useEffect(() => {
    if (kategori.length && !form.kategori_id) {
      setForm((f) => ({ ...f, kategori_id: String(kategori[0].id) }));
    }
  }, [kategori, form.kategori_id]);

  function ubahInput(e) {
    const { name, value } = e.target;
    setForm({ ...form, [name]: value });
  }

  function mulaiEdit(barang) {
    setEditId(barang.id);
    setForm({
      nama: barang.nama,
      kode_alat: barang.kode_alat,
      jumlah: String(barang.jumlah),
      kondisi: barang.kondisi,
      kategori_id: String(barang.kategori_id),
    });
    setErrors({});
    setInfo("");
  }

  function batal() {
    setEditId(null);
    setForm(KOSONG);
    setErrors({});
    setInfo("");
  }

  async function kirim(e) {
    e.preventDefault();
    setErrors({});
    setInfo("");
    setMengirim(true);

    const payload = {
      nama: form.nama.trim(),
      kode_alat: form.kode_alat.trim().toUpperCase(),
      jumlah: Number(form.jumlah),
      kondisi: form.kondisi,
      kategori_id: Number(form.kategori_id),
    };

    try {
      const res = await fetch(
        editId ? `${API}/item/${editId}` : `${API}/item`,
        {
          method: editId ? "PUT" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        },
      );
      const data = await res.json().catch(() => ({}));

      if (res.status === 200 || res.status === 201) {
        batal();
        setInfo(
          editId
            ? "Perubahan tersimpan di PostgreSQL."
            : "Alat baru tersimpan di PostgreSQL.",
        );
        await muatData();
        return;
      }

      if (res.status === 409) {
        setErrors({ kode_alat: data.detail });
        return;
      }

      if (res.status === 422 && Array.isArray(data.detail)) {
        const hasil = {};
        for (const err of data.detail) {
          hasil[err.loc[err.loc.length - 1]] = err.msg;
        }
        setErrors(hasil);
        return;
      }

      setInfo(data.detail ?? `Server membalas HTTP ${res.status}`);
    } catch (err) {
      setInfo(`Gagal mengirim: ${err.message}`);
    } finally {
      setMengirim(false);
    }
  }

  async function hapusBarang(barang) {
    if (!confirm(`Hapus ${barang.nama} (${barang.kode_alat})?`)) return;
    try {
      const res = await fetch(`${API}/item/${barang.id}`, {
        method: "DELETE",
      });
      if (res.status !== 204) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.detail ?? `HTTP ${res.status}`);
      }
      if (editId === barang.id) batal();
      setInfo("Alat dihapus dari PostgreSQL.");
      await muatData();
    } catch (err) {
      setInfo(`Gagal menghapus: ${err.message}`);
    }
  }

  const petaKategori = Object.fromEntries(kategori.map((k) => [k.id, k.nama]));
  const daftar = filter
    ? item.filter((i) => String(i.kategori_id) === filter)
    : item;

  return (
    <>
      <header className="hero">
        <p className="hero-label">Tugas 3 Pemrograman Aplikasi Web</p>
        <h1>Inventaris Laboratorium</h1>
        <p className="hero-sub">
          Dina Olivia &middot; 124140213 &middot; RA &mdash; dibuat dengan Next.js
          (App Router). Data diambil dengan <code>fetch</code> dari API FastAPI
          dan PostgreSQL, bukan dari <code>localStorage</code>.
        </p>
      </header>

      <main>
        <section className="stats">
          <article className="stat">
            <span>Jenis alat</span>
            <strong>{item.length}</strong>
          </article>
          <article className="stat">
            <span>Total unit</span>
            <strong>{item.reduce((n, i) => n + i.jumlah, 0)}</strong>
          </article>
          <article className="stat">
            <span>Perlu perhatian</span>
            <strong>{item.filter((i) => i.kondisi !== "baik").length}</strong>
          </article>
          <article className="stat">
            <span>Kategori</span>
            <strong>{kategori.length}</strong>
          </article>
        </section>

        <section className="panel">
          <div className="panel-head">
            <h2>{editId ? `Edit alat: ${form.nama}` : "Tambah alat"}</h2>
            {editId && (
              <button type="button" className="ghost" onClick={batal}>
                Batal edit
              </button>
            )}
          </div>

          <form onSubmit={kirim} noValidate>
            <div className="grid">
              <label>
                Nama alat
                <input
                  name="nama"
                  value={form.nama}
                  onChange={ubahInput}
                  placeholder="Kabel Straight"
                />
                <span className="error" role="alert">
                  {errors.nama}
                </span>
              </label>
              <label>
                Kode alat
                <input
                  name="kode_alat"
                  value={form.kode_alat}
                  onChange={ubahInput}
                  placeholder="KBJ-001"
                />
                <span className="error" role="alert">
                  {errors.kode_alat}
                </span>
              </label>
              <label>
                Jumlah
                <input
                  name="jumlah"
                  type="number"
                  min="0"
                  value={form.jumlah}
                  onChange={ubahInput}
                  placeholder="20"
                />
                <span className="error" role="alert">
                  {errors.jumlah}
                </span>
              </label>
              <label>
                Kondisi
                <select
                  name="kondisi"
                  value={form.kondisi}
                  onChange={ubahInput}
                >
                  <option value="baik">Baik</option>
                  <option value="rusak">Rusak</option>
                  <option value="perlu servis">Perlu servis</option>
                </select>
                <span className="error" role="alert">
                  {errors.kondisi}
                </span>
              </label>
              <label>
                Kategori
                <select
                  name="kategori_id"
                  value={form.kategori_id}
                  onChange={ubahInput}
                >
                  {kategori.map((k) => (
                    <option key={k.id} value={String(k.id)}>
                      {k.nama}
                    </option>
                  ))}
                </select>
                <span className="error" role="alert">
                  {errors.kategori_id}
                </span>
              </label>
            </div>
            <div className="actions">
              <button type="submit" disabled={mengirim}>
                {editId ? "Simpan perubahan" : "Tambah"}
              </button>
              <span className={info.includes("Gagal") ? "salah" : "sukses"} role="status">
                {info}
              </span>
            </div>
          </form>
        </section>

        <section className="panel">
          <div className="panel-head">
            <h2>Daftar alat</h2>
            <div className="filter">
              <label htmlFor="filter">Kategori</label>
              <select
                id="filter"
                value={filter}
                onChange={(e) => setFilter(e.target.value)}
              >
                <option value="">Semua</option>
                {kategori.map((k) => (
                  <option key={k.id} value={String(k.id)}>
                    {k.nama}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {status === "memuat" && <p className="status">Memuat data dari API...</p>}
          {status === "gagal" && (
            <p className="status salah" role="alert">
              Gagal memuat: {pesan}
            </p>
          )}

          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Kode</th>
                  <th>Nama alat</th>
                  <th>Kategori</th>
                  <th>Jumlah</th>
                  <th>Kondisi</th>
                  <th>Aksi</th>
                </tr>
              </thead>
              <tbody>
                {daftar.map((i) => (
                  <tr key={i.id}>
                    <td className="kode">{i.kode_alat}</td>
                    <td>{i.nama}</td>
                    <td>{petaKategori[i.kategori_id] ?? "-"}</td>
                    <td className="angka">{i.jumlah}</td>
                    <td>
                      <span className={`badge ${i.kondisi.replaceAll(" ", "-")}`}>
                        {i.kondisi}
                      </span>
                    </td>
                    <td className="aksi">
                      <button type="button" className="ghost" onClick={() => mulaiEdit(i)}>
                        Edit
                      </button>
                      <button type="button" className="danger" onClick={() => hapusBarang(i)}>
                        Hapus
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <p className="sumber">
          API: <code>{API}</code> &middot;{" "}
          <a href={`${API}/docs`} target="_blank" rel="noreferrer">
            Buka /docs
          </a>
        </p>
      </main>
    </>
  );
}
