const express = require("express");
const port = 8080;
const app = require("./src/app");

app.listen(port, () => {
  console.log(`Бэкенд запущен: http://localhost:${port}`);
});
