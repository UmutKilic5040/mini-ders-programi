from sqlalchemy import Column, Integer, String
from database import Base

class Ders(Base):
    __tablename__ = "dersler"

    id = Column(Integer, primary_key=True, index=True)
    ad = Column(String, nullable=False)
    gun = Column(String, nullable=False)
    saat = Column(String, nullable=False)
    derslik = Column(String, nullable=False)
    ogretim_uyesi = Column(String, nullable=True)