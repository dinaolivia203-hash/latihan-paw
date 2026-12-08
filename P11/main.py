from fastapi import FastAPI, HTTPException, Response
from pydantic import BaseModel, Field
from fastapi.middleware.cors import CORSMiddleware

app = FastAPI(title="API KRS")

class MatkulIn(BaseModel):
    kode: str = Field(pattern=r"^IF\d{2}-\d{5}$")
    nama: str = Field(min_length=3)
    sks: int = Field(ge=1, le=6)


class MatkulOut(BaseModel):
    kode: str
    nama: str
    sks: int

DATA: list[dict] = [
    {"kode": "IF25-22014", "nama": "Pengembangan Aplikasi Web", "sks": 3},
    {"kode": "IF25-22017", "nama": "Pengembangan Aplikasi Mobile", "sks": 3},
    {"kode": "IF25-21012", "nama": "Basis Data", "sks": 3},
    {"kode": "IF25-21099", "nama": "Kerja Praktik", "sks": 2},
]

A = 3  # digit terakhir NIM; kalau 0, pakai 5
BATAS_BAWAAN = 5 + A


@app.get("/")
def beranda():
    return {"pesan": "API KRS berjalan"}


@app.get("/matkul")
def daftar_matkul(sks: int | None = None, batas: int = BATAS_BAWAAN):
    hasil = DATA

    if sks is not None:
        hasil = [m for m in hasil if m["sks"] == sks]

    return hasil[:batas]

@app.get("/matkul/{kode}")
def ambil_matkul(kode: str):
    for m in DATA:
        if m["kode"] == kode:
            return m

    raise HTTPException(
        status_code=404,
        detail=f"Matkul {kode} tidak ditemukan",
    )

@app.get("/halo/{nama}")
def halo(nama: str):
    return {"pesan": f"Halo, {nama}! Selamat datang di API KRS."}

@app.post("/matkul", response_model=MatkulOut, status_code=201)
def tambah_matkul(payload: MatkulIn):
    if any(m["kode"] == payload.kode for m in DATA):
        raise HTTPException(
            status_code=409,
            detail=f"Kode {payload.kode} sudah terdaftar",
        )

    baru = payload.model_dump()
    DATA.append(baru)
    return baru

@app.put("/matkul/{kode}", response_model=MatkulOut)
def ubah_matkul(kode: str, payload: MatkulIn):
    for i, m in enumerate(DATA):
        if m["kode"] == kode:
            DATA[i] = {
                "kode": kode,
                "nama": payload.nama,
                "sks": payload.sks,
            }
            return DATA[i]

    raise HTTPException(
        status_code=404,
        detail=f"Matkul {kode} tidak ditemukan",
    )

@app.delete("/matkul/{kode}", status_code=204)
def hapus_matkul(kode: str):
    for i, m in enumerate(DATA):
        if m["kode"] == kode:
            DATA.pop(i)
            return Response(status_code=204)

    raise HTTPException(
        status_code=404,
        detail=f"Matkul {kode} tidak ditemukan",
    )

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# TODO 1: GET /matkul dengan query sks (opsional) dan batas (bawaan 5 + A)
# TODO 2: GET /matkul/{kode}, 404 bila tidak ada
# TODO 3: model MatkulIn dan POST /matkul (201, 409 bila kode sudah ada)
# TODO 4: PUT /matkul/{kode} dan DELETE /matkul/{kode} (204)
# TODO tingkat 3: CORSMiddleware untuk http://localhost:3000
