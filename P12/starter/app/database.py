import os
from dotenv import load_dotenv
from sqlalchemy import create_engine
from sqlalchemy.orm import DeclarativeBase, Session

load_dotenv()
engine = create_engine(os.environ["DATABASE_URL"])

class Base(DeclarativeBase):
    pass

# Membuka Session untuk setiap request, lalu menutupnya kembali.
def get_db():
    db = Session(engine)
    try:
        yield db
    finally:
        db.close()
