const API_URL = "/api/dersler";
const TOKEN_URL = "/api/token";

function tokenAl() {
    return localStorage.getItem("jwt_token");
}

function oturumArayuzunuGuncelle() {
    const token = tokenAl();
    const loginForm = document.getElementById("loginForm");
    const oturumBilgisi = document.getElementById("oturumBilgisi");
    const kullaniciYazi = document.getElementById("kullaniciYazi");

    if (token) {
        loginForm.style.display = "none";
        oturumBilgisi.style.display = "flex";
        kullaniciYazi.textContent = "Giriş yapıldı (Yetkili)";
    } else {
        loginForm.style.display = "flex";
        oturumBilgisi.style.display = "none";
    }
}

document.getElementById("loginForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    const mesaj = document.getElementById("mesaj");
    mesaj.textContent = "";

    const formData = new URLSearchParams();
    formData.append("username", document.getElementById("username").value);
    formData.append("password", document.getElementById("password").value);

    const res = await fetch(TOKEN_URL, {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: formData
    });

    if (!res.ok) {
        const hata = await res.json();
        mesaj.textContent = hata.detail || "Giriş başarısız.";
        return;
    }

    const data = await res.json();
    localStorage.setItem("jwt_token", data.access_token);
    e.target.reset();
    oturumArayuzunuGuncelle();
});

document.getElementById("cikisBtn").addEventListener("click", () => {
    localStorage.removeItem("jwt_token");
    oturumArayuzunuGuncelle();
});

async function dersleriYukle() {
    const res = await fetch(API_URL);
    const dersler = await res.json();
    const tbody = document.getElementById("dersTablosu");
    tbody.innerHTML = "";

    dersler.forEach(d => {
        tbody.innerHTML += `
            <tr>
                <td>${d.ad}</td>
                <td>${d.gun}</td>
                <td>${d.saat}</td>
                <td>${d.derslik}</td>
                <td><button class="sil" onclick="dersSil(${d.id})">Sil</button></td>
            </tr>
        `;
    });
}

document.getElementById("dersForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    const mesaj = document.getElementById("mesaj");
    mesaj.textContent = "";

    const token = tokenAl();
    if (!token) {
        mesaj.textContent = "Ders eklemek için önce giriş yapmalısınız.";
        return;
    }

    const veri = {
        ad: document.getElementById("ad").value,
        gun: document.getElementById("gun").value,
        saat: document.getElementById("saat").value,
        derslik: document.getElementById("derslik").value
    };

    const res = await fetch(API_URL, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify(veri)
    });

    if (!res.ok) {
        const hata = await res.json();
        mesaj.textContent = hata.detail || "İşlem başarısız.";
        return;
    }

    e.target.reset();
    dersleriYukle();
});

async function dersSil(id) {
    const mesaj = document.getElementById("mesaj");
    mesaj.textContent = "";

    const token = tokenAl();
    if (!token) {
        mesaj.textContent = "Ders silmek için önce giriş yapmalısınız.";
        return;
    }

    const res = await fetch(`${API_URL}/${id}`, {
        method: "DELETE",
        headers: {
            "Authorization": `Bearer ${token}`
        }
    });

    if (!res.ok) {
        const hata = await res.json();
        mesaj.textContent = hata.detail || "Silme işlemi başarısız.";
        return;
    }

    dersleriYukle();
}

oturumArayuzunuGuncelle();
dersleriYukle();