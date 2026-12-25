from pydantic import BaseModel

class DersOlustur(BaseModel):
    ad: str
    gun: str
    saat: str
    derslik: str
    ogretim_uyesi: str | None = None

class DersYanit(DersOlustur):
    id: int

    class Config:
        from_attributes = True