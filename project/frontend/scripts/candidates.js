const listEl = document.getElementById("cand-list");
const searchEl = document.getElementById("cand-search");
let resumes = [];
let myVacancies = [];
let currentUser = null;

function el(tag, props, text) {
    const n = document.createElement(tag);
    if (props) Object.assign(n, props);
    if (text !== undefined) n.textContent = text;
    return n;
}

async function inviteCandidate(resume) {
    if (!currentUser) { location.href = "/frontend/pages/login.html"; return; }
    if (currentUser.role !== "employer") {
        alert("Приглашать кандидатов могут только работодатели.");
        return;
    }
    if (!myVacancies.length) {
        alert("У вас пока нет активных вакансий. Сначала создайте вакансию.");
        location.href = "/frontend/pages/add.html";
        return;
    }

    const listStr = myVacancies.map((v, idx) => (idx + 1) + ". " + v.title).join("\n");
    const choice = prompt("Выберите номер вакансии для приглашения (" + resume.user_name + "):\n\n" + listStr, "1");
    if (!choice) return;
    const selected = myVacancies[Number(choice) - 1];
    if (!selected) { alert("Неверный номер вакансии"); return; }

    const msg = prompt("Сообщение кандидату:", "Здравствуйте! Нас заинтересовало ваше резюме «" + resume.title + "». Приглашаем на интервью.");
    if (msg === null) return;

    const res = await fetch("/invitations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ candidate_id: resume.user_id, vacancy_id: selected.id, message: msg })
    });
    const data = await res.json();
    if (res.ok) alert("Приглашение успешно отправлено!");
    else alert(data.error || "Ошибка");
}

function render(items) {
    listEl.innerHTML = "";
    if (!items.length) {
        listEl.append(el("p", null, "Опубликованных резюме пока нет."));
        return;
    }
    for (const r of items) {
        const card = el("div", { className: "vacancy" });
        const top = el("div", { className: "vacancy-top" });
        const left = el("div");
        left.append(
            el("h2", { className: "vacancy__title" }, r.title),
            el("p", { className: "vacancy__company" }, r.user_name + " • " + r.user_email)
        );
        top.append(left, el("div", { className: "vacancy__salary" }, r.salary || "З/п по договорённости"));

        const badges = el("div", { className: "badges" });
        (r.skills || "").split(",").map(s => s.trim()).filter(Boolean).forEach(s => {
            badges.append(el("span", { className: "badge badge--tag" }, s));
        });

        const footer = el("div", { className: "vacancy-footer" });
        footer.append(r.portfolio_url ? el("a", { href: r.portfolio_url, target: "_blank" }, "Портфолио / CV") : el("span"));

        const btn = el("button", { className: "home-button" }, "Пригласить на вакансию");
        btn.addEventListener("click", () => inviteCandidate(r));
        footer.append(btn);

        card.append(top, badges, el("p", { className: "vacancy__description" }, r.experience || ""), footer);
        listEl.append(card);
    }
}

async function init() {
    try {
        const meRes = await fetch("/me", { credentials: "include" });
        if (meRes.ok) {
            currentUser = await meRes.json();
            if (currentUser.role === "employer") {
                const vRes = await fetch("/vacancies/my", { credentials: "include" });
                if (vRes.ok) myVacancies = await vRes.json();
            }
        }
    } catch (_) {}

    const res = await fetch("/resumes");
    if (res.ok) resumes = await res.json();
    render(resumes);
}

searchEl.addEventListener("input", () => {
    const q = searchEl.value.toLowerCase().trim();
    render(resumes.filter(r => (r.user_name + " " + r.title + " " + r.skills + " " + r.experience).toLowerCase().includes(q)));
});

init();
