const form = document.querySelector(".form");
const API_URL = "http://localhost:8080";

form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const formData = new FormData(form);
    const body = Object.fromEntries(formData.entries());

    try {
        const res = await fetch(`${API_URL}/vacancies`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            credentials: "include",
            body: JSON.stringify(body)
        });
        const data = await res.json();

        if (!res.ok) {
            alert(data.error || "Ошибка при создании вакансии (возможно, нужно войти в аккаунт)");
            if (res.status === 401) window.location.href = "/frontend/pages/login.html";
            return;
        }

        alert("Вакансия опубликована!");
        window.location.href = "/frontend/pages/home.html";
    } catch (err) {
        console.error(err);
        alert("Ошибка соединения с сервером");
    }
});
