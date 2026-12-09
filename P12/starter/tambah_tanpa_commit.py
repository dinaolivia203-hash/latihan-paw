from sqlalchemy import select
from sqlalchemy.orm import Session

from app.database import engine
from app.models import Matkul

KODE = "IF25-23002"

with Session(engine) as db:
    db.add(Matkul(kode=KODE, nama="Sistem Terdistribusi", sks=3))
    # db.commit()  <-- sengaja dihapus untuk percobaan
    print(f"{KODE} ditambahkan ke session TANPA commit.")

# Setelah blok selesai, Session ditutup -> transaksi di-rollback
with Session(engine) as db:
    ada = db.scalar(select(Matkul).where(Matkul.kode == KODE))
    print("Setelah sesi ditutup, data ada?", ada is not None)