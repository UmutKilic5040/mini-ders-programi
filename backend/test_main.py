from fastapi.testclient import TestClient
from main import app

client = TestClient(app)

def token_al():
    yanit = client.post(
        "/token",
        data={"username": "admin", "password": "1234"}
    )
    assert yanit.status_code == 200
    return yanit.json()["access_token"]

def test_dersleri_listele():
    yanit = client.get("/dersler")
    assert yanit.status_code == 200
    assert isinstance(yanit.json(), list)

def test_yetkisiz_ders_ekleme():
    yanit = client.post(
        "/dersler",
        json={
            "ad": "Yetkisiz Ders",
            "gun": "Cuma",
            "saat": "23:00-23:50",
            "derslik": "T999"
        }
    )
    assert yanit.status_code == 401


def test_ders_ekle_cakisma_ve_sil():
    token = token_al()
    headers = {"Authorization": f"Bearer {token}"}

    test_ders = {
        "ad": "Pytest Test Dersi",
        "gun": "Cuma",
        "saat": "22:00-22:50",
        "derslik": "T999",
        "ogretim_uyesi": "Test Hoca"
    }

    ekle1 = client.post("/dersler", json=test_ders, headers=headers)
    assert ekle1.status_code == 201
    ders_id = ekle1.json()["id"]

    try:
        ekle2 = client.post("/dersler", json=test_ders, headers=headers)
        assert ekle2.status_code == 400
    finally:
        sil = client.delete(f"/dersler/{ders_id}", headers=headers)
        assert sil.status_code == 200