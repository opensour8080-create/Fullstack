const express = require("express");
const path = require("path");
const http = require("http");

const app = express();
const port = 5500;

console.log(__dirname)

app.use("/frontend", express.static(path.join(__dirname, "frontend")));
app.get("/", (req, res) => res.redirect("/frontend/pages/home.html"));

// Проксируем все API-запросы на бэкенд (порт 8080), чтобы куки сессии сохранялись
app.use((req, res) => {
  const proxyReq = http.request({
    hostname: "localhost",
    port: 8080,
    path: req.url,
    method: req.method,
    headers: req.headers
  }, (proxyRes) => {
    res.writeHead(proxyRes.statusCode, proxyRes.headers);
    proxyRes.pipe(res);
  });
  req.pipe(proxyReq);
});

app.listen(port, () => console.log(`Фронтенд запущен: http://localhost:${port}`));
