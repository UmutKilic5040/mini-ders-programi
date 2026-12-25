from fastapi import FastAPI, Depends, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.security import OAuth2PasswordRequestForm
from sqlalchemy.orm import Session
from typing import List

import models
import schemas
import auth
from database import engine, get_db

app = FastAPI(title="Mini Ders Programı API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.post("/token")
def giris_yap(form_data: OAuth2PasswordRequestForm = Depends()):
    if (
        form_data.username != auth.DEMO_USER["username"]
        or not auth.sifre_dogrula(form_data.password, auth.DEMO_USER["hashed_password"])
    ):
        raise HTTPException(
            status_code=401,
            detail="Kullanıcı adı veya şifre hatalı."
        )

    access_token = auth.token_olustur(data = {"sub": form_data.username})
    return {"access_token": access_token, "token_type": "bearer"}

@app.get("/dersler", response_model=List[schemas.DersYanit])
def dersleri_getir(db: Session = Depends(get_db)):
    return db.query(models.Ders).all()

@app.post("/dersler", response_model=schemas.DersYanit, status_code=201)
def ders_ekle(
    ders: schemas.DersOlustur,
    db: Session = Depends(get_db),
    kullanici: str = Depends(auth.mevcut_kullaniciyi_getir),
):
    cakisma = db.query(models.Ders).filter(
        models.Ders.gun == ders.gun,
        models.Ders.saat == ders.saat,
        models.Ders.derslik == ders.derslik
    ).first()

    if cakisma:
        raise HTTPException(
            status_code=400,
            detail=f"Çakışma! {ders.gun} {ders.saat} saatinde {ders.derslik} dersliğinde '{cakisma.ad}' dersi var."
        )
    
    yeni_ders = models.Ders(**ders.model_dump())
    db.add(yeni_ders)
    db.commit()
    db.refresh(yeni_ders)
    return yeni_ders

@app.delete("/dersler/{ders_id}")
def ders_sil(
    ders_id: int,
    db: Session = Depends(get_db),
    kullanici: str = Depends(auth.mevcut_kullaniciyi_getir),
):
    ders = db.query(models.Ders).filter(models.Ders.id == ders_id).first()
    if not ders:
        raise HTTPException(status_code=404, detail="Ders bulunamadı.")
    db.delete(ders)
    db.commit()
    return{"mesaj": "Ders silindi."}