from sqlalchemy import select
from sqlalchemy.orm import Session

from app.database import engine
from app.models import Item, Kategori

KATEGORI = [
    ("Kabel Jaringan", "Kabel dan alat jaringan laboratorium"),
    ("Perangkat input", "Alat masukan untuk komputer"),
    ("Perangkat output", "Alat keluaran untuk komputer"),
    ("Perabot", "Meja, kursi, dan perabot laboratorium"),
]

ITEM = [
    ("Kabel Straight", "KBJ-001", 20, "baik", "Kabel Jaringan"),
    ("Mikrofon", "PI-001", 3, "rusak", "Perangkat input"),
    ("Monitor", "PO-001", 30, "perlu servis", "Perangkat output"),
    ("Meja", "PR-001", 35, "baik", "Perabot"),
    ("Kursi", "PR-002", 35, "rusak", "Perabot"),
    ("Proyektor", "PO-002", 2, "baik", "Perangkat output"),
    ("Kabel Fiber Optik", "KBJ-002", 5, "baik", "Kabel Jaringan"),
    ("Keyboard", "PI-002", 30, "perlu servis", "Perangkat input"),
    ("Kabel Crossover", "KBJ-003", 30, "baik", "Kabel Jaringan"),
    ("Mouse", "PI-003", 30, "baik", "Perangkat input"),
]

with Session(engine) as db:
    for nama, deskripsi in KATEGORI:
        ada = db.scalar(select(Kategori).where(Kategori.nama == nama))
        if not ada:
            db.add(Kategori(nama=nama, deskripsi=deskripsi))
    db.commit()

    peta = {k.nama: k.id for k in db.scalars(select(Kategori)).all()}

    for nama, kode, jumlah, kondisi, kategori in ITEM:
        ada = db.scalar(select(Item).where(Item.kode_alat == kode))
        if not ada:
            db.add(
                Item(
                    nama=nama,
                    kode_alat=kode,
                    jumlah=jumlah,
                    kondisi=kondisi,
                    kategori_id=peta[kategori],
                )
            )
    db.commit()

    print("Seed selesai.")
    print("Kategori:", len(db.scalars(select(Kategori)).all()))
    print("Item:", len(db.scalars(select(Item)).all()))
