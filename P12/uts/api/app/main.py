from typing import Literal

from fastapi import Depends, FastAPI, HTTPException, Response
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.database import get_db
from app.models import Item, Kategori

app = FastAPI(title="API Inventaris Laboratorium")
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3000",
        "http://127.0.0.1:3000",
        "http://localhost:5173",
        "http://127.0.0.1:5173",
    ],
    allow_methods=["*"],
    allow_headers=["*"],
)


class KategoriOut(BaseModel):
    id: int
    nama: str
    deskripsi: str | None = None

    model_config = {"from_attributes": True}


class ItemIn(BaseModel):
    nama: str = Field(min_length=3, max_length=100)
    kode_alat: str = Field(pattern=r"^[A-Z]{2,3}-\d{3}$")
    jumlah: int = Field(ge=0)
    kondisi: Literal["baik", "rusak", "perlu servis"]
    kategori_id: int


class ItemOut(BaseModel):
    id: int
    nama: str
    kode_alat: str
    jumlah: int
    kondisi: str
    kategori_id: int

    model_config = {"from_attributes": True}


@app.get("/")
def beranda():
    return {"pesan": "API Inventaris Laboratorium berjalan"}


@app.get("/kategori", response_model=list[KategoriOut])
def daftar_kategori(db: Session = Depends(get_db)):
    return db.scalars(select(Kategori).order_by(Kategori.nama)).all()


@app.get("/item", response_model=list[ItemOut])
def daftar_item(kategori_id: int | None = None, db: Session = Depends(get_db)):
    query = select(Item).order_by(Item.nama)
    if kategori_id is not None:
        query = query.where(Item.kategori_id == kategori_id)
    return db.scalars(query).all()


@app.get("/item/{item_id}", response_model=ItemOut)
def ambil_item(item_id: int, db: Session = Depends(get_db)):
    item = db.get(Item, item_id)
    if not item:
        raise HTTPException(status_code=404, detail="Item tidak ditemukan")
    return item


@app.post("/item", response_model=ItemOut, status_code=201)
def tambah_item(payload: ItemIn, db: Session = Depends(get_db)):
    if db.scalar(select(Item).where(Item.kode_alat == payload.kode_alat)):
        raise HTTPException(
            status_code=409,
            detail=f"Kode alat {payload.kode_alat} sudah terdaftar",
        )
    if not db.get(Kategori, payload.kategori_id):
        raise HTTPException(status_code=422, detail="kategori_id tidak ditemukan")

    item = Item(**payload.model_dump())
    db.add(item)
    db.commit()
    db.refresh(item)
    return item


@app.put("/item/{item_id}", response_model=ItemOut)
def ubah_item(item_id: int, payload: ItemIn, db: Session = Depends(get_db)):
    item = db.get(Item, item_id)
    if not item:
        raise HTTPException(status_code=404, detail="Item tidak ditemukan")

    duplikat = db.scalar(
        select(Item).where(
            Item.kode_alat == payload.kode_alat,
            Item.id != item_id,
        )
    )
    if duplikat:
        raise HTTPException(
            status_code=409,
            detail=f"Kode alat {payload.kode_alat} sudah terdaftar",
        )
    if not db.get(Kategori, payload.kategori_id):
        raise HTTPException(status_code=422, detail="kategori_id tidak ditemukan")

    item.nama = payload.nama
    item.kode_alat = payload.kode_alat
    item.jumlah = payload.jumlah
    item.kondisi = payload.kondisi
    item.kategori_id = payload.kategori_id
    db.commit()
    db.refresh(item)
    return item


@app.delete("/item/{item_id}", status_code=204)
def hapus_item(item_id: int, db: Session = Depends(get_db)):
    item = db.get(Item, item_id)
    if not item:
        raise HTTPException(status_code=404, detail="Item tidak ditemukan")

    db.delete(item)
    db.commit()
    return Response(status_code=204)
