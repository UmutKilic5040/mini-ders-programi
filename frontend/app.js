const API_URL = "/api/dersler";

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
    document.getElementById("mesaj").textContent = "";

    const veri = {
        ad: document.getElementById("ad").value,
        gun: document.getElementById("gun").value,
        saat: document.getElementById("saat").value,
        derslik: document.getElementById("derslik").value
    };

    const res = await fetch(API_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(veri)
    });

    if (!res.ok) {
        const hata = await res.json();
        document.getElementById("mesaj").textContent = hata.detail;
        return;
    }

    e.target.reset();
    dersleriYukle();
});

async function dersSil(id) {
    await fetch(`${API_URL}/${id}`, { method: "DELETE" });
    dersleriYukle();
}

dersleriYukle();