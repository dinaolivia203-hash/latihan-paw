"""buat tabel matkul

Revision ID: 48a25e76b24d
Revises: 
Create Date: 2026-12-09 18:25:13.963097

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


# revision identifiers, used by Alembic.
revision: str = '48a25e76b24d'
down_revision: Union[str, Sequence[str], None] = None
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    """Membuat tabel matkul."""
    op.create_table(
        "matkul",
        sa.Column("id", sa.Integer(), primary_key=True, nullable=False),
        sa.Column("kode", sa.String(length=12), nullable=False),
        sa.Column("nama", sa.Text(), nullable=False),
        sa.Column("sks", sa.Integer(), nullable=False),
        sa.UniqueConstraint("kode", name="matkul_kode_key"),
    )


def downgrade() -> None:
    """Menghapus tabel matkul."""
    op.drop_table("matkul")
