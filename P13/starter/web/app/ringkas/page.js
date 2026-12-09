"use client";

import { useRef, useState } from "react";

const API = "http://127.0.0.1:8002";

export default function Ringkas() {
  const [teks, setTeks] = useState("");
  const [status, setStatus] = useState("");
  const [galat, setGalat] = useState("");
  const [hasil, setHasil] = useState("");
  const [memuat, setMuat] = useState(false);
  const pengendali = useRef(null);

  async function jalankan() {
    setGalat("");
    setHasil("");
    setMuat(true);
    setStatus(
      "Memproses... perkiraan 2 detik (mode tiruan) atau lebih lama dengan model sungguhan.",
    );

    const controller = new AbortController();
    pengendali.current = controller;

    try {
      const res = await fetch(`${API}/ringkas`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ teks }),
        signal: controller.signal,
      });
      const data = await res.json().catch(() => ({}));

      if (res.status === 200) {
        const poin = Array.isArray(data.poin) ? data.poin.join("\n") : "";
        setHasil(`${poin}\nKategori: ${data.kategori ?? "-"}`);
        setStatus("Selesai. Kamu boleh mengedit hasilnya di bawah.");
      } else if (res.status === 422) {
        setGalat("Teks wajib 50 sampai 4300 karakter.");
        setStatus("Gagal: masukan tidak valid.");
      } else if (res.status === 502) {
        setGalat("Model gagal merespons. Coba lagi nanti.");
        setStatus("Gagal memanggil model.");
      } else {
        setGalat(data.detail ?? `Server membalas HTTP ${res.status}`);
        setStatus("Gagal.");
      }
    } catch (err) {
      if (err.name === "AbortError") {
        setStatus("Dibatalkan.");
      } else {
        setGalat(`Gagal menghubungi API: ${err.message}`);
        setStatus("Gagal.");
      }
    } finally {
      if (pengendali.current === controller) pengendali.current = null;
      setMuat(false);
    }
  }

  function batal() {
    pengendali.current?.abort();
  }

  return (
    <main>
      <h1>Ringkas pengumuman</h1>

      <label htmlFor="teks">Teks pengumuman</label>
      <textarea
        id="teks"
        value={teks}
        onChange={(e) => setTeks(e.target.value)}
        placeholder="Tempel pengumuman kampus di sini..."
        disabled={memuat}
      />

      <button type="button" onClick={jalankan} disabled={memuat || !teks}>
        Ringkas
      </button>
      <button type="button" className="batal" onClick={batal} disabled={!memuat}>
        Batal
      </button>

      <p className="status" role="status">
        {status}
      </p>
      {galat && (
        <p className="galat" role="alert">
          {galat}
        </p>
      )}

      {hasil && (
        <section>
          <span className="label-ai">Dibuat AI</span>
          <label htmlFor="hasil">Hasil ringkasan (bisa diedit)</label>
          <textarea
            id="hasil"
            value={hasil}
            onChange={(e) => setHasil(e.target.value)}
          />
        </section>
      )}
    </main>
  );
}
