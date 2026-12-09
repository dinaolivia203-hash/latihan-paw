from sqlalchemy import CheckConstraint, ForeignKey, Integer, String, Text
from sqlalchemy.orm import Mapped, mapped_column, relationship

from .database import Base


class Kategori(Base):
    __tablename__ = "kategori"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    nama: Mapped[str] = mapped_column(String(50), unique=True, nullable=False)
    deskripsi: Mapped[str | None] = mapped_column(Text)

    items: Mapped[list["Item"]] = relationship(back_populates="kategori")


class Item(Base):
    __tablename__ = "item"

    __table_args__ = (
        CheckConstraint("jumlah >= 0", name="item_jumlah_check"),
        CheckConstraint(
            "kondisi IN ('baik', 'rusak', 'perlu servis')",
            name="item_kondisi_check",
        ),
    )

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    nama: Mapped[str] = mapped_column(String(100), nullable=False)
    kode_alat: Mapped[str] = mapped_column(String(20), unique=True, nullable=False)
    jumlah: Mapped[int] = mapped_column(Integer, nullable=False, default=0)
    kondisi: Mapped[str] = mapped_column(String(20), nullable=False, default="baik")
    kategori_id: Mapped[int] = mapped_column(
        ForeignKey("kategori.id"), nullable=False
    )

    kategori: Mapped[Kategori] = relationship(back_populates="items")
