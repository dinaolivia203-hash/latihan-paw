"use client";

import { useCallback, useEffect, useState } from "react";
import { KoleksiContext } from "./koleksiContext.js";

const API = "http://127.0.0.1:8001";

export function KoleksiProvider({ children }) {
  const [items, setItems] = useState([]);
  const [kategori, setKategori] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const muat = useCallback(async () => {
    setLoading(true);
    try {
      const [resKategori, resItem] = await Promise.all([
        fetch(`${API}/kategori`),
        fetch(`${API}/item`),
      ]);
      if (!resKategori.ok || !resItem.ok) {
        throw new Error(`Gagal memuat data (status ${resKategori.status})`);
      }

      const daftarKategori = await resKategori.json();
      const daftarItem = await resItem.json();
      const peta = Object.fromEntries(
        daftarKategori.map((k) => [k.id, k.nama]),
      );

      setKategori(daftarKategori);
      setItems(
        daftarItem.map((i) => ({
          id: String(i.id),
          judul: i.nama,
          kategori: peta[i.kategori_id] ?? "-",
          kodeAlat: i.kode_alat,
          jumlah: i.jumlah,
          kondisi: i.kondisi,
        })),
      );
      setError(null);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    muat();
  }, [muat]);

  const tambah = useCallback(
    async (item) => {
      const kat = kategori.find((k) => k.nama === item.kategori);
      if (!kat) return { ok: false, pesan: "Kategori tidak ditemukan." };

      const payload = {
        nama: item.judul,
        kode_alat: item.kodeAlat,
        jumlah: Number(item.jumlah),
        kondisi: item.kondisi,
        kategori_id: kat.id,
      };

      try {
        const res = await fetch(`${API}/item`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        const data = await res.json().catch(() => ({}));

        if (res.status === 201) {
          await muat();
          return { ok: true };
        }
        if (res.status === 409) {
          return { ok: false, pesan: data.detail };
        }
        if (res.status === 422) {
          return { ok: false, pesan: "Validasi gagal. Periksa kembali input." };
        }
        return { ok: false, pesan: data.detail ?? `HTTP ${res.status}` };
      } catch (err) {
        return { ok: false, pesan: err.message };
      }
    },
    [kategori, muat],
  );

  const hapus = useCallback(
    async (id) => {
      const res = await fetch(`${API}/item/${id}`, { method: "DELETE" });
      if (res.status !== 204) throw new Error("Gagal menghapus data.");
      await muat();
    },
    [muat],
  );

  return (
    <KoleksiContext.Provider
      value={{ items, kategori, loading, error, tambah, hapus }}
    >
      {children}
    </KoleksiContext.Provider>
  );
}
