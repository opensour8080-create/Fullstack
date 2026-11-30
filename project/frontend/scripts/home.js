const vacanciesContainer = document.querySelector(".vacancies");
const vacancyTemplate = document.querySelector("#vacancy");
const userContainer = document.querySelector(".user");
const loginButton = document.querySelector("#login-button");
const userMenu = document.querySelector(".user__menu");
const userButton = document.querySelector(".user__icon");
const searchInput = document.querySelector("#search-input");

const vacancies = [
    {
        id: "1",
        title: "Вакансия 1",
        description: "Описание 1",
        company: "Компания 1",
        salary: "Зарплата 1",
        user_id: "1",
        created_at: "26.11.2026"
    }, {
        id: "2",
        title: "Вакансия 2",
        description: "Описание 2",
        company: "Компания 2",
        salary: "Зарплата 2",
        user_id: "2",
        created_at: "26.11.2026"
    }, {
        id: "3",
        title: "Вакансия 3",
        description: "Описание 3",
        company: "Компания 3",
        salary: "Зарплата 3",
        user_id: "3",
        created_at: "26.11.2026"
    }
];

const user = {
    id: "1",
    name: "kop"
};

async function sendApplication(vacancy) {
    const user = await getUser();
    if (user) {
        // Вызов функции отправки API запроса на отклик по вакансии
        alert("Заявка отправлена");
    } else {
        window.location.href = "/frontend/pages/login.html";
    }
}

function renderVacancy(vacancy) {
    const clone = vacancyTemplate.content.cloneNode(true).querySelector(".vacancy");
    vacanciesContainer.append(clone);

    clone.querySelector(".vacancy__title").textContent = vacancy.title;
    clone.querySelector(".vacancy__company span").textContent = vacancy.company;
    clone.querySelector(".vanancy__salary span").textContent = vacancy.salary;
    clone.querySelector(".vanancy__description span").textContent = vacancy.description;
    clone.querySelector(".vanancy__createAT span").textContent = vacancy.created_at;

    const applicationBtn = clone.querySelector(".respond-button");
    applicationBtn.addEventListener("click", () => sendApplication(vacancy));
}

function showUser(user) {
    if (user) {
        loginButton.style.display = "none";
    } else {
        userContainer.style.display = "none";
    }
}

async function getUser() {
    // Здесь должен быть вызов функции API запроса для получения
    return user;
}

async function getVacancies() {
    // Здесь должен быть вызов функции API запроса для получения вакансии
    return vacancies;
}

async function init() {
    const user = await getUser();
    const vacancies = await getVacancies();
    vacancies.forEach(renderVacancy);
    showUser(user);
}

init();

userButton.addEventListener("click", () => {
    userMenu.classList.toggle("user__menu--active");
});

searchInput.addEventListener("input", () => {
    const cards = vacanciesContainer.children;

    for (let i = 0; i < cards.length; i++) {
        const tags = cards[i].children;
        cards[i].style.display = (
            conformity(tags[0]) ||
            conformity(tags[1]) ||
            conformity(tags[2]) ||
            conformity(tags[3]) ||
            conformity(tags[4]))
            ? "flex" : "none";
    }
});

function conformity(x) {
    return x.textContent.toLowerCase().includes(searchInput.value.toLowerCase());
}