from sqlalchemy import select
from sqlalchemy.orm import Session

from app.database import engine
from app.models import Matkul

KODE = "IF25-23001"
NAMA = "Keamanan Informasi"
SKS = 3

with Session(engine) as db:
    sudah_ada = db.scalar(select(Matkul).where(Matkul.kode == KODE))

    if sudah_ada:
        print(f"{KODE} sudah ada: {sudah_ada.nama} ({sudah_ada.sks} SKS).")
        print("Data tetap ada karena sebelumnya sudah di-commit ke PostgreSQL.")
    else:
        db.add(Matkul(kode=KODE, nama=NAMA, sks=SKS))
        db.commit()
        print(f"{KODE} berhasil ditambahkan dan di-commit ke PostgreSQL.")
