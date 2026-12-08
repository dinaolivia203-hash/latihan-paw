-- ============================================================
-- P12 Bagian 1 - Basis Data KRS
-- Nama  : Dina Olivia
-- NIM   : 124140213
-- Basis data: krs_124140213
-- ============================================================

-- 1. Membuat basis data dan memuat skema + data awal.
--    Dijalankan sekali dari folder P12/starter:
--      psql -U postgres -c "CREATE DATABASE krs_124140213;"
--      psql -U postgres -d krs_124140213 -f schema.sql
--      psql -U postgres -d krs_124140213 -f seed.sql
--
--    schema.sql membuat tabel mahasiswa, matkul, dan krs.
--    seed.sql mengisi 3 mahasiswa, 5 matkul, dan 6 baris krs.

-- 2. Menambahkan diri sendiri ke tabel mahasiswa,
--    lalu mengambil tiga mata kuliah lewat INSERT ke krs.
INSERT INTO mahasiswa (nim, nama)
VALUES ('124140213', 'Dina Olivia')
ON CONFLICT (nim) DO NOTHING;

INSERT INTO krs (mahasiswa_id, matkul_id, semester)
SELECT m.id, k.id, 3
FROM mahasiswa m
JOIN matkul k ON k.kode IN ('IF25-22014', 'IF25-21012', 'IF25-21020')
WHERE m.nim = '124140213'
ON CONFLICT DO NOTHING;

-- 3. Query KRS lengkap semester 3 dengan JOIN tiga tabel.
SELECT m.nim,
       m.nama,
       k.kode,
       k.nama AS matkul,
       k.sks,
       kr.semester
FROM krs kr
JOIN mahasiswa m ON m.id = kr.mahasiswa_id
JOIN matkul k     ON k.id = kr.matkul_id
WHERE kr.semester = 3
ORDER BY m.nim, k.kode;

-- 4. Total SKS per mahasiswa yang di atas 6,
--    memakai GROUP BY dan HAVING.
SELECT m.nim,
       m.nama,
       SUM(k.sks) AS total_sks
FROM krs kr
JOIN mahasiswa m ON m.id = kr.mahasiswa_id
JOIN matkul k     ON k.id = kr.matkul_id
GROUP BY m.nim, m.nama
HAVING SUM(k.sks) > 6
ORDER BY total_sks DESC, m.nim;
