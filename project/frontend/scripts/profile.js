const container = document.getElementById("list-container");
const titleEl = document.getElementById("section-title");
const params = new URLSearchParams(window.location.search);
const tab = params.get("tab") || "my-vacancies";

const API_URL = "http://localhost:8080";

document.getElementById("logout-btn").addEventListener("click", async () => {
    await fetch(`${API_URL}/logout`, { method: "POST", credentials: "include" });
    window.location.href = "/frontend/pages/home.html";
});

async function loadMyVacancies() {
    titleEl.textContent = "Мои вакансии";
    const res = await fetch(`${API_URL}/vacancies/my`, { credentials: "include" });
    if (res.status === 401) return window.location.href = "/frontend/pages/login.html";
    const list = await res.json();

    if (!list.length) {
        container.innerHTML = "<p>Вы еще не создали ни одной вакансии.</p>";
        return;
    }

    container.innerHTML = "";
    for (const v of list) {
        const card = document.createElement("div");
        card.className = "vacancy";
        card.innerHTML = `
            <h2 class="vacancy__title">${v.title}</h2>
            <h4 class="vacancy__company">Компания: <span>${v.company || "—"}</span></h4>
            <p class="vanancy__salary">Оплата: <span>${v.salary || "не указана"}</span></p>
            <p class="vanancy__description">Описание: <span>${v.description || ""}</span></p>
            <div style="display: flex; gap: 10px; margin-top: 10px;">
                <button class="home-button btn-responses">Посмотреть отклики</button>
                <button class="home-button btn-delete" style="background: #d9534f;">Удалить</button>
            </div>
            <div class="responses-box" style="margin-top: 10px; padding-left: 10px; border-left: 2px solid #ccc;"></div>
        `;

        card.querySelector(".btn-delete").addEventListener("click", async () => {
            if (!confirm("Удалить вакансию?")) return;
            await fetch(`${API_URL}/vacancies/${v.id}`, { method: "DELETE", credentials: "include" });
            card.remove();
        });

        card.querySelector(".btn-responses").addEventListener("click", async () => {
            const box = card.querySelector(".responses-box");
            const rRes = await fetch(`${API_URL}/vacancies/${v.id}/responses`, { credentials: "include" });
            const responses = await rRes.json();
            if (!responses.length) {
                box.innerHTML = "<p>Откликов пока нет.</p>";
                return;
            }
            box.innerHTML = responses.map(r => `<p>• <b>${r.name || r.email || "Кандидат"}</b> (${r.email || ""}) — статус: ${r.status || "pending"}</p>`).join("");
        });

        container.append(card);
    }
}

async function loadMyApplications() {
    titleEl.textContent = "Мои отклики";
    const res = await fetch(`${API_URL}/my-applications`, { credentials: "include" });
    if (res.status === 401) return window.location.href = "/frontend/pages/login.html";
    const list = await res.json();

    if (!list.length) {
        container.innerHTML = "<p>Вы еще никуда не откликались.</p>";
        return;
    }

    container.innerHTML = list.map(a => `
        <div class="vacancy">
            <h2 class="vacancy__title">${a.title || "Вакансия #" + a.vacancy_id}</h2>
            <h4 class="vacancy__company">Компания: <span>${a.company || "—"}</span></h4>
            <p class="vanancy__salary">Статус отклика: <span>${a.status || "pending"}</span></p>
        </div>
    `).join("");
}

if (tab === "applications") {
    loadMyApplications();
} else {
    loadMyVacancies();
}
