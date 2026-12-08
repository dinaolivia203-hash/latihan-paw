from sqlalchemy import select
from sqlalchemy.orm import Session

from app.database import engine
from app.models import Matkul

# Mencetak semua mata kuliah ber-SKS 3, diurutkan menurut nama.
with Session(engine) as db:
    hasil = db.scalars(
        select(Matkul).where(Matkul.sks == 3).order_by(Matkul.nama)
    ).all()

print("Mata kuliah ber-SKS 3 (urut nama):")
for m in hasil:
    print(f"- {m.kode}  {m.nama}  ({m.sks} SKS)")

print(f"Total: {len(hasil)} mata kuliah")
