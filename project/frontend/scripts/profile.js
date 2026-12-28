
async function renderMultiResumes(container, el, reloadFn) {
    const myRes = await (await fetch("/resumes/my", { credentials: "include" })).json();
    const h = el("h3", null, "Опубликованные резюме (" + myRes.length + ")");
    h.style.marginBottom = "10px";
    container.append(h);

    for (const r of myRes) {
        const card = el("div", { className: "vacancy" });
        const del = el("button", { className: "home-button" }, "Удалить резюме");
        del.style.cssText = "background:#dc2626; width:fit-content; margin-top:8px;";
        del.addEventListener("click", async () => {
            await fetch("/resumes/" + r.id, { method: "DELETE", credentials: "include" });
            reloadFn();
        });
        card.append(
            el("h2", { className: "vacancy__title" }, r.title + (r.salary ? " — " + r.salary : "")),
            el("p", { className: "vacancy__company" }, "Навыки: " + (r.skills || "не указаны")),
            el("p", null, r.experience || ""),
            del
        );
        container.append(card);
    }

    const f = el("form", { className: "vacancy" });
    f.append(el("h3", null, "+ Создать новое резюме"));
    const mk = (name, ph) => { const i = el("input", { name, placeholder: ph }); i.style.cssText = "padding:10px; border:1px solid #ccc; border-radius:6px;"; return i; };
    f.append(
        mk("title", "Желаемая должность (например: Fullstack Developer)"),
        mk("salary", "Ожидаемая зарплата (например: €4 500 net)"),
        mk("skills", "Ключевые навыки через запятую (React, Node.js, SQL)"),
        mk("portfolio_url", "Ссылка на GitHub / LinkedIn / CV"),
        mk("experience", "Опыт работы и достижения")
    );
    const btn = el("button", { type: "submit", className: "home-button" }, "Опубликовать резюме в базе");
    btn.style.width = "fit-content";
    f.append(btn);
    f.addEventListener("submit", async (e) => {
        e.preventDefault();
        const res = await fetch("/resumes", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            credentials: "include",
            body: JSON.stringify(Object.fromEntries(new FormData(f).entries()))
        });
        if (res.ok) { alert("Резюме опубликовано!"); reloadFn(); }
        else { const d = await res.json(); alert(d.error || "Ошибка"); }
    });
    container.append(f);
}

const container = document.getElementById("list-container");
const titleEl = document.getElementById("section-title");
const params = new URLSearchParams(window.location.search);
let currentTab = params.get("tab") || "";
let currentUser = null;

const STATUS_MAP = {
    pending: { label: "На рассмотрении", cls: "status-pending" },
    invited: { label: "Приглашён на интервью", cls: "status-invited" },
    rejected: { label: "Отказ", cls: "status-rejected" }
};

document.getElementById("logout-btn").addEventListener("click", async () => {
    await fetch("/logout", { method: "POST", credentials: "include" });
    location.href = "/frontend/pages/home.html";
});

function el(tag, props, text) {
    const node = document.createElement(tag);
    if (props) Object.assign(node, props);
    if (text !== undefined) node.textContent = text;
    return node;
}

async function checkAuth() {
    const res = await fetch("/me", { credentials: "include" });
    if (!res.ok) { location.href = "/frontend/pages/login.html"; return null; }
    return await res.json();
}

function setupRoleTabs() {
    const tabsBar = document.querySelector(".tab-btn").parentElement;
    tabsBar.innerHTML = "";
    const addTab = (text, tabName, href, outline) => {
        const b = el("button", { className: "home-button" + (outline ? " btn-outline" : "") }, text);
        if (tabName) {
            b.dataset.tab = tabName;
            b.addEventListener("click", () => { currentTab = tabName; renderTab(); });
        } else if (href) {
            b.addEventListener("click", () => { location.href = href; });
        }
        tabsBar.append(b);
    };

    if (currentUser.role === "employer") {
        addTab("Мои вакансии и кандидаты", "my-vacancies", null, false);
        addTab("+ Создать вакансию", null, "/frontend/pages/add.html", true);
        addTab("База резюме", null, "/frontend/pages/candidates.html", true);
        addTab("Профиль компании", "settings", null, true);
        if (!currentTab) currentTab = "my-vacancies";
    } else {
        addTab("Моё резюме", "settings", null, false);
        addTab("Мои отклики", "applications", null, true);
        addTab("Искать вакансии", null, "/frontend/pages/home.html", true);
        if (!currentTab || currentTab === "my-vacancies") currentTab = "settings";
    }
}

async function loadMyVacancies() {
    titleEl.textContent = "Кабинет работодателя: Ваши вакансии и отклики";
    const list = await (await fetch("/vacancies/my", { credentials: "include" })).json();
    container.innerHTML = "";
    if (!list.length) {
        container.append(el("p", null, "У вас пока нет вакансий. Нажмите «+ Создать вакансию»."));
        return;
    }

    for (const v of list) {
        const card = el("div", { className: "vacancy" });
        card.append(
            el("h2", { className: "vacancy__title" }, v.title),
            el("p", { className: "vacancy__company" }, (v.company || "—") + " • " + (v.location || "Удалённо") + " • " + (v.salary || "З/п не указана"))
        );

        const row = el("div");
        row.style.cssText = "display:flex; gap:10px; margin-top:10px;";
        const respBtn = el("button", { className: "home-button" }, "Отклики");
        const delBtn = el("button", { className: "home-button" }, "Удалить");
        delBtn.style.background = "#dc2626";
        const box = el("div");
        box.style.marginTop = "12px";

        delBtn.addEventListener("click", async () => {
            if (!confirm("Удалить вакансию?")) return;
            if ((await fetch("/vacancies/" + v.id, { method: "DELETE", credentials: "include" })).ok) card.remove();
        });

        respBtn.addEventListener("click", async () => {
            const responses = await (await fetch("/vacancies/" + v.id + "/responses", { credentials: "include" })).json();
            box.innerHTML = "";
            if (!responses.length) { box.append(el("p", null, "Откликов пока нет.")); return; }

            for (const r of responses) {
                const st = STATUS_MAP[r.status] || STATUS_MAP.pending;
                const item = el("div");
                item.style.cssText = "padding:12px; border:1px solid #e5e7eb; border-radius:8px; margin-bottom:8px; background:#f9fafb;";
                item.append(
                    el("b", null, r.name + " (" + r.email + ") — " + (r.position || "Кандидат") + " [" + st.label + "]"),
                    el("p", null, r.bio ? "Опыт: " + r.bio : ""),
                    el("p", null, r.cover_letter ? "Письмо: " + r.cover_letter : "")
                );
                if (r.portfolio_url) {
                    const link = el("a", { href: r.portfolio_url, target: "_blank" }, "Портфолио / CV");
                    item.append(link);
                }
                const actions = el("div");
                actions.style.cssText = "display:flex; gap:8px; margin-top:8px;";
                const inv = el("button", { className: "home-button" }, "Пригласить");
                inv.style.background = "#059669";
                const rej = el("button", { className: "home-button" }, "Отказать");
                rej.style.background = "#dc2626";

                const setSt = async (status) => {
                    await fetch("/applications/" + r.id + "/status", {
                        method: "PATCH",
                        headers: { "Content-Type": "application/json" },
                        credentials: "include",
                        body: JSON.stringify({ status })
                    });
                    respBtn.click();
                };
                inv.addEventListener("click", () => setSt("invited"));
                rej.addEventListener("click", () => setSt("rejected"));
                actions.append(inv, rej);
                item.append(actions);
                box.append(item);
            }
        });

        row.append(respBtn, delBtn);
        card.append(row, box);
        container.append(card);
    }
}
async function loadMyApplications() {
    titleEl.textContent = "Кабинет соискателя: Мои отклики";
    const list = await (await fetch("/my-applications", { credentials: "include" })).json();
    container.innerHTML = "";
    if (!list.length) {
        container.append(el("p", null, "Вы еще не откликались на вакансии."));
        return;
    }
    for (const a of list) {
        const st = STATUS_MAP[a.status] || STATUS_MAP.pending;
        const card = el("div", { className: "vacancy" });
        card.append(
            el("h2", { className: "vacancy__title" }, a.title + " — [" + st.label + "]"),
            el("p", { className: "vacancy__company" }, (a.company || "—") + " • " + (a.salary || "З/п не указана")),
            el("p", null, a.cover_letter ? "Ваше письмо: " + a.cover_letter : "")
        );
        container.append(card);
    }
}

async function loadSettings() {
    const isEmp = currentUser.role === "employer";
    titleEl.textContent = isEmp ? "Профиль компании / HR" : "Моё резюме (видно работодателям в Базе резюме)";
    container.innerHTML = "";

    if (!isEmp) { await renderMultiResumes(container, el, loadSettings); }
    const form = el("form", { className: "vacancy" });
    const addField = (label, name, val, type, ph) => {
        const lbl = el("label");
        lbl.append(el("b", null, label));
        const inp = el("input", { name, value: val || "", type: type || "text", placeholder: ph || "" });
        inp.style.cssText = "padding:10px; border:1px solid #ccc; border-radius:6px;";
        form.append(lbl, inp);
    };

    const roleLbl = el("label");
    roleLbl.append(el("b", null, "Роль аккаунта:"));
    const sel = el("select", { name: "role" });
    sel.style.cssText = "padding:10px; border:1px solid #ccc; border-radius:6px;";
    sel.append(
        el("option", { value: "seeker", selected: !isEmp }, "Соискатель (ищу работу)"),
        el("option", { value: "employer", selected: isEmp }, "Работодатель / HR")
    );
    form.append(roleLbl, sel);

    addField(isEmp ? "Название компании / Имя HR:" : "Имя и фамилия:", "name", currentUser.name, "text");
    addField("Email:", "email", currentUser.email, "email");

    if (!isEmp) {
        addField("Желаемая должность (обязательно для Базы резюме):", "position", currentUser.position, "text", "Frontend Developer (React)");
        addField("Ожидаемая зарплата:", "expected_salary", currentUser.expected_salary, "text", "€3 500 net");
        addField("Ключевые навыки (через запятую):", "skills", currentUser.skills, "text", "React, Node.js, English B2");
        addField("Ссылка на GitHub / LinkedIn / CV:", "portfolio_url", currentUser.portfolio_url, "url", "https://github.com...");
    }
    addField(isEmp ? "О компании:" : "О себе и опыте работы:", "bio", currentUser.bio, "text", "Опыт работы, проекты...");

    const btn = el("button", { type: "submit", className: "home-button" }, "Сохранить");
    btn.style.width = "fit-content";
    form.append(btn);

    form.addEventListener("submit", async (e) => {
        e.preventDefault();
        const body = Object.fromEntries(new FormData(form).entries());
        const res = await fetch("/register/" + currentUser.userId, {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            credentials: "include",
            body: JSON.stringify(body)
        });
        const data = await res.json();
        if (res.ok) {
            currentUser = { ...currentUser, ...data, userId: data.id };
            alert("Данные сохранены!");
            setupRoleTabs();
            renderTab();
        } else {
            alert(data.error || "Ошибка");
        }
    });

    container.append(form);
}

async function renderTab() {
    if (!currentUser) {
        currentUser = await checkAuth();
        if (!currentUser) return;
        setupRoleTabs();
    }
    document.querySelectorAll(".tab-btn").forEach(b => b.classList.toggle("btn-outline", b.dataset.tab !== currentTab));
    if (currentTab === "applications") await loadMyApplications();
    else if (currentTab === "settings") loadSettings();
    else await loadMyVacancies();
}

renderTab();
