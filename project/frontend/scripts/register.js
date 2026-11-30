const form = document.querySelector(".form");

function handleSubmit(event) {
    event.preventDefault();
    const inputs = form.querySelectorAll("input");
    const body = {};

    inputs.forEach(input => {
        body[input.name] = input.value;
    });

    console.log(body)
}

form.addEventListener("submit", handleSubmit);