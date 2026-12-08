from sqlalchemy import select
from sqlalchemy.orm import Session

from app.database import engine
from app.models import Matkul

KODE = "IF25-23002"
NAMA = "Sistem Terdistribusi"
SKS = 3

with Session(engine) as db:
    db.add(Matkul(kode=KODE, nama=NAMA, sks=SKS))
    # db.commit()  <-- sengaja dihapus untuk percobaan Bagian 2 nomor 4
    print(f"{KODE} ditambahkan ke session TANPA commit.")

# Setelah blok selesai, Session ditutup dan perubahan di-rollback.
with Session(engine) as db:
    ada = db.scalar(select(Matkul).where(Matkul.kode == KODE))
    print("Setelah sesi ditutup, data ada di database?", ada is not None)
