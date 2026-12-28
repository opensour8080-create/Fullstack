const box = document.getElementById("vacancies-list");
const search = document.getElementById("search-input");
const fmt = document.getElementById("filter-format");
const lvl = document.getElementById("filter-level");
const typ = document.getElementById("filter-type");
let all = [], me = null;

function el(t, cls, txt) {
  const n = document.createElement(t);
  if (cls) n.className = cls;
  if (txt !== undefined) n.textContent = txt;
  return n;
}

function draw(list) {
  box.innerHTML = "";
  if (!list.length) { box.append(el("p", "", "Вакансий не найдено.")); return; }
  for (const v of list) {
    const card = el("div", "vacancy");
    const top = el("div", "vacancy-top");
    const left = el("div");
    const a = el("a", "vacancy__title", v.title);
    a.href = "/frontend/pages/vacancy.html?id=" + v.id;
    a.style.textDecoration = "none";
    left.append(a, el("p", "vacancy__company", (v.company || "") + " • " + (v.location || "Удалённо")));
    top.append(left, el("div", "vacancy__salary", v.salary || "По договорённости"));

    const badges = el("div", "badges");
    badges.append(el("span", "badge", v.work_format || "remote"), el("span", "badge badge--gray", v.experience_level || "middle"));

    const foot = el("div", "vacancy-footer");
    const btn = el("button", "home-button", "Откликнуться");
    btn.onclick = async () => {
      if (!me) { location.href = "/frontend/pages/login.html"; return; }
      const coverLetter = prompt("Сопроводительное письмо:", "");
      if (coverLetter === null) return;
      const r = await fetch("/vacancies/" + v.id + "/apply", {
        method: "POST", headers: { "Content-Type": "application/json" }, credentials: "include",
        body: JSON.stringify({ coverLetter })
      });
      const d = await r.json();
      alert(r.ok ? "Отклик отправлен!" : (d.error || "Ошибка"));
    };
    foot.append(el("span", "vacancy__date", v.tags || ""), btn);
    card.append(top, badges, el("p", "vacancy__description", v.description || ""), foot);
    box.append(card);
  }
}

function filter() {
  const q = (search?.value || "").toLowerCase().trim();
  draw(all.filter(v =>
    (!fmt?.value || v.work_format === fmt.value) &&
    (!lvl?.value || v.experience_level === lvl.value) &&
    (!typ?.value || v.employment_type === typ.value) &&
    (!q || (v.title + " " + v.company + " " + v.tags + " " + v.description).toLowerCase().includes(q))
  ));
}

(async () => {
  try { const r = await fetch("/me", { credentials: "include" }); if (r.ok) me = await r.json(); } catch (_) {}
  if (me) {
    document.getElementById("login-button").style.display = "none";
    const u = document.querySelector(".user");
    u.style.display = "block";
    document.querySelector(".user__icon").onclick = () => location.href = "/frontend/pages/profile.html";
  } else {
    document.getElementById("login-button").onclick = () => location.href = "/frontend/pages/login.html";
  }
  const res = await fetch("/vacancies");
  if (res.ok) all = await res.json();
  filter();
})();

[search, fmt, lvl, typ].forEach(i => i && i.addEventListener("input", filter));
