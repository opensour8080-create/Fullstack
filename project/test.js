const test = require("node:test");
const assert = require("node:assert/strict");
require("dotenv").config();
const pool = require("./src/config/db");

const app = require("./src/app");
const server = app.listen(8081);
const API = "http://localhost:8081";

function createClient() {
  let cookie = "";
  return async (url, method = "GET", body = null) => {
    const headers = { "Content-Type": "application/json" };
    if (cookie) headers["Cookie"] = cookie;
    const res = await fetch(API + url, {
      method,
      headers,
      body: body ? JSON.stringify(body) : undefined
    });
    const setCookie = res.headers.get("set-cookie");
    if (setCookie) cookie = setCookie.split(";")[0];
    const data = res.status === 204 ? null : await res.json().catch(() => null);
    return { status: res.status, data };
  };
}

test("Полный E2E сценарий EuroJobs (Работодатель + Соискатель)", async (t) => {
  const employer = createClient();
  const seeker = createClient();
  const ts = Date.now();
  const empEmail = `emp_${ts}@test.eu`;
  const seekEmail = `seek_${ts}@test.eu`;

  let vacancyId;
  let applicationId;
  let invitationId;

  await t.test("1. Регистрация Работодателя и Соискателя", async () => {
    const r1 = await employer("/register", "POST", {
      name: "Test EuroCorp",
      email: empEmail,
      password: "password123",
      role: "employer"
    });
    assert.equal(r1.status, 201);
    assert.equal(r1.data.role, "employer");

    const r2 = await seeker("/register", "POST", {
      name: "Ivan Tester",
      email: seekEmail,
      password: "password123",
      role: "seeker"
    });
    assert.equal(r2.status, 201);
    assert.equal(r2.data.role, "seeker");
  });

  await t.test("2. Разграничение прав (Соискатель не может создать вакансию)", async () => {
    const res = await seeker("/vacancies", "POST", {
      title: "Fake Vacancy",
      company: "Hacker"
    });
    assert.equal(res.status, 403);
  });

  await t.test("3. Работодатель создает и редактирует вакансию", async () => {
    const createRes = await employer("/vacancies", "POST", {
      title: "Fullstack Node.js Engineer",
      company: "Test EuroCorp",
      location: "Berlin",
      salary: "€5000",
      work_format: "remote",
      experience_level: "senior",
      employment_type: "full-time",
      tags: "Node.js, PostgreSQL",
      description: "Test description"
    });
    assert.equal(createRes.status, 201);
    vacancyId = createRes.data.id;

    const updRes = await employer(`/vacancies/${vacancyId}`, "PUT", {
      ...createRes.data,
      salary: "€5500"
    });
    assert.equal(updRes.status, 200);
    assert.equal(updRes.data.salary, "€5500");
  });

  await t.test("4. Соискатель публикует резюме и откликается на вакансию", async () => {
    const resCv = await seeker("/resumes", "POST", {
      title: "Senior Node.js Developer",
      salary: "€5200",
      skills: "Node.js, React, Docker",
      experience: "5 years",
      portfolio_url: "https://github.com"
    });
    assert.equal(resCv.status, 201);

    const applyRes = await seeker(`/vacancies/${vacancyId}/apply`, "POST", {
      coverLetter: "Готов приступить к работе!"
    });
    assert.equal(applyRes.status, 201);
    applicationId = applyRes.data.id;

    // Повторный отклик должен вернуть 409
    const dupRes = await seeker(`/vacancies/${vacancyId}/apply`, "POST", {
      coverLetter: "Второй раз"
    });
    assert.equal(dupRes.status, 409);
  });

  await t.test("5. HR меняет статус отклика и общается в чате с кандидатом", async () => {
    const stRes = await employer(`/applications/${applicationId}/status`, "PATCH", {
      status: "invited"
    });
    assert.equal(stRes.status, 200);
    assert.equal(stRes.data.status, "invited");

    const msg1 = await employer(`/applications/${applicationId}/messages`, "POST", {
      text: "Добрый день! Ждем вас на интервью."
    });
    assert.equal(msg1.status, 201);

    const msg2 = await seeker(`/applications/${applicationId}/messages`, "POST", {
      text: "Спасибо, буду рад!"
    });
    assert.equal(msg2.status, 201);

    const chat = await seeker(`/applications/${applicationId}/messages`);
    assert.equal(chat.status, 200);
    assert.equal(chat.data.length, 2);
  });

  await t.test("6. Работодатель приглашает кандидата из Базы резюме, кандидат принимает", async () => {
    const meSeeker = await seeker("/me");
    const invRes = await employer("/invitations", "POST", {
      candidate_id: meSeeker.data.userId,
      vacancy_id: vacancyId,
      message: "Приглашаем в команду!"
    });
    assert.equal(invRes.status, 201);
    invitationId = invRes.data.id;

    const accRes = await seeker(`/invitations/${invitationId}`, "PATCH", {
      status: "accepted"
    });
    assert.equal(accRes.status, 200);
    assert.equal(accRes.data.status, "accepted");
  });

  await t.test("7. Очистка тестовых данных из БД", async () => {
    await pool.query("DELETE FROM users WHERE email IN ($1, $2)", [empEmail, seekEmail]);
    await pool.end();
    server.close();
  });
});
