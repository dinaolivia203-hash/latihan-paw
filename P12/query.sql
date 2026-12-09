-- Bagian 1 - Basis Data KRS
-- NIM: 124140213

-- 1. Basis data dibuat dengan:
--    CREATE DATABASE krs_124140213;
--    psql -U postgres -d krs_124140213 -f schema.sql
--    psql -U postgres -d krs_124140213 -f seed.sql

-- 2. Tambah diri sendiri + ambil 3 mata kuliah (semester 3)
INSERT INTO mahasiswa (nim, nama)
VALUES ('124140213', 'Dina Olivia')
ON CONFLICT (nim) DO NOTHING;

INSERT INTO krs (mahasiswa_id, matkul_id, semester)
SELECT m.id, k.id, 3
FROM mahasiswa m
JOIN matkul k ON k.kode IN ('IF25-22014', 'IF25-21012', 'IF25-21020')
WHERE m.nim = '124140213'
ON CONFLICT DO NOTHING;

-- 3. KRS lengkap semester 3 (JOIN tiga tabel)
SELECT m.nim, m.nama, k.kode, k.nama AS matkul, k.sks, kr.semester
FROM krs kr
JOIN mahasiswa m ON m.id = kr.mahasiswa_id
JOIN matkul k     ON k.id = kr.matkul_id
WHERE kr.semester = 3
ORDER BY m.nim, k.kode;

-- 4. Total SKS per mahasiswa yang > 6
SELECT m.nim, m.nama, SUM(k.sks) AS total_sks
FROM krs kr
JOIN mahasiswa m ON m.id = kr.mahasiswa_id
JOIN matkul k     ON k.id = kr.matkul_id
GROUP BY m.nim, m.nama
HAVING SUM(k.sks) > 6
ORDER BY total_sks DESC;