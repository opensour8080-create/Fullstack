const API_URL = "http://localhost:8080";

const vacanciesContainer = document.querySelector(".vacancies");
const vacancyTemplate = document.querySelector("#vacancy");
const userContainer = document.querySelector(".user");
const loginButton = document.querySelector("#login-button");
const userMenu = document.querySelector(".user__menu");
const userButton = document.querySelector(".user__icon");
const searchInput = document.querySelector("#search-input");

async function sendApplication(vacancy) {
    const user = await getUser();
    if (!user) {
        window.location.href = "/frontend/pages/login.html";
        return;
    }

    try {
        const res = await fetch(`${API_URL}/vacancies/${vacancy.id}/apply`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            credentials: "include",
            body: JSON.stringify({})
        });

        const data = await res.json();

        if (!res.ok) {
            alert(data.error || "Не удалось отправить отклик");
            return;
        }

        alert("Заявка успешно отправлена!");
    } catch (err) {
        console.error(err);
        alert("Ошибка соединения с сервером");
    }
}

function renderVacancy(vacancy) {
    const clone = vacancyTemplate.content.cloneNode(true).querySelector(".vacancy");
    vacanciesContainer.append(clone);

    clone.querySelector(".vacancy__title").textContent = vacancy.title || "Без названия";
    clone.querySelector(".vacancy__company span").textContent = vacancy.company || "Не указана";
    clone.querySelector(".vanancy__salary span").textContent = vacancy.salary || "Не указана";
    clone.querySelector(".vanancy__description span").textContent = vacancy.description || "";
    
    const dateStr = vacancy.created_at 
        ? new Date(vacancy.created_at).toLocaleDateString("ru-RU") 
        : "";
    clone.querySelector(".vanancy__createAT span").textContent = dateStr;

    const applicationBtn = clone.querySelector(".respond-button");
    applicationBtn.addEventListener("click", () => sendApplication(vacancy));
}

function showUser(user) {
    if (user) {
        loginButton.style.display = "none";
        userContainer.style.display = "block";
    } else {
        userContainer.style.display = "none";
        loginButton.style.display = "block";
    }
}

async function getUser() {
    try {
        const res = await fetch(`${API_URL}/me`, { method: 'GET', credentials: "include" });
        if (!res.ok) return null;
        return await res.json();
    } catch (err) {
        return null;
    }
}

async function getVacancies() {
    try {
        const res = await fetch(`${API_URL}/vacancies`, { credentials: "include" });
        if (!res.ok) return [];
        return await res.json();
    } catch (err) {
        console.error("Ошибка загрузки вакансий:", err);
        return [];
    }
}

async function init() {
    const user = await getUser();
    const vacancies = await getVacancies();
    vacancies.forEach(renderVacancy);
    showUser(user);
}

init();

loginButton.addEventListener("click", () => {
    window.location.href = "/frontend/pages/login.html";
});

userButton.addEventListener("click", () => {
    userMenu.classList.toggle("user__menu--active");
});

searchInput.addEventListener("input", async (e) => {
    const value = e.target.value
    const vacancies = await getVacancies();
    const filtered = vacancies.filter(vac => {
        return vac.title.toLowerCase().includes(value.trim().toLowerCase())
            ||  vac.description.toLowerCase().includes(value.trim().toLowerCase())
            ||  vac.company.toLowerCase().includes(value.trim().toLowerCase())
            ||  vac.salary.toLowerCase().includes(value.trim().toLowerCase())
    })

    vacanciesContainer.innerHTML = ''
    filtered.forEach(renderVacancy)
});

const menuButtons = document.querySelectorAll(".user__menu__btn");
if (menuButtons.length >= 3) {
    menuButtons[0].addEventListener("click", () => window.location.href = "/frontend/pages/profile.html?tab=my-vacancies");
    menuButtons[1].addEventListener("click", () => window.location.href = "/frontend/pages/add.html");
    menuButtons[2].addEventListener("click", () => window.location.href = "/frontend/pages/profile.html?tab=applications");
}
