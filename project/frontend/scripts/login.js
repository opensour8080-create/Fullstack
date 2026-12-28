const API_URL = "http://localhost:8080";
const form = document.querySelector(".form");

async function handleSubmit(event) {
    event.preventDefault();
    const inputs = form.querySelectorAll("input");
    const body = {};

    inputs.forEach(input => {
        body[input.name] = input.value;
    });

    try {
        const res = await fetch(`${API_URL}/login`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            credentials: "include",
            body: JSON.stringify(body)
        });

        const data = await res.json();

        if (!res.ok) {
            alert(data.error || "Неверный логин или пароль");
            return;
        }

        window.location.href = "/frontend/pages/home.html";
    } catch (err) {
        console.error(err);
        alert("Ошибка соединения с сервером");
    }
}

form.addEventListener("submit", handleSubmit);
