"use client";

import { useEffect, useState } from "react";
import KartuMatkul from "../components/KartuMatkul";

const API = "http://127.0.0.1:8000";

export default function Beranda() {
  const [matkul, setMatkul] = useState([]);
  const [status, setStatus] = useState("memuat");
  const [pesan, setPesan] = useState("");

  useEffect(() => {
    let aktif = true;

    async function ambilData() {
      try {
        const res = await fetch(`${API}/matkul`);
        if (!res.ok) {
          throw new Error(`Server membalas HTTP ${res.status}`);
        }

        const data = await res.json();
        if (aktif) {
          setMatkul(data);
          setStatus("siap");
        }
      } catch (err) {
        if (aktif) {
          setPesan(err.message);
          setStatus("gagal");
        }
      }
    }

    ambilData();

    return () => {
      aktif = false;
    };
  }, []);

  const totalSks = matkul.reduce((jumlah, m) => jumlah + m.sks, 0);

  return (
    <main>
      <h1>Mata kuliah</h1>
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
