# EuroJobs — Fullstack Job Board Platform (Аналог hh.ru / LinkedIn Jobs)

Полнофункциональный веб-портал для поиска работы и подбора персонала с разделением ролей (**Соискатель** и **Работодатель**), конструктором резюме, каталогом компаний, HR-воронкой, встроенным чатом, инспектором PostgreSQL и автоматическими E2E-тестами.

## Технологический стек
* **Backend:** Node.js, Express 5, `express-session` (сессии на cookie `connect.sid`), `bcrypt`
* **Database:** PostgreSQL (`pg`)
* **Frontend:** Vanilla JavaScript (ES6+), HTML5, CSS3, Reverse Proxy (`frontend-server.js`)
* **Testing:** Встроенный раннер `node:test` + `node:assert`

## Структура проекта
* `project/server.js` — Backend API (порт `8080`)
* `project/frontend-server.js` — Static-сервер и Reverse Proxy на порт `8080` для сохранения кук на одном домене (порт `5500`)
* `project/test.js` — Интеграционные E2E-тесты полного цикла работы портала
* `project/src/middlewares/requireAuth.js` — Проверка авторизации (`401 Unauthorized`)
* `project/src/middlewares/requireRole.js` — Разграничение ролей `seeker` / `employer` (`403 Forbidden`)
* `project/src/routers/` — Маршруты API (`router_user`, `router_vacancies`, `router_resumes`, `router_features`, `router_dbview`)
* `project/frontend/pages/` — Страницы интерфейса (`home.html`, `vacancy.html`, `candidates.html`, `companies.html`, `profile.html`, `add.html`, `login.html`, `register.html`, `db.html`)

## Разграничение ролей и функциональность

### 1. Соискатель (`role: seeker`)
* **Регистрация:** выбор карточки «Я ищу работу» на `register.html`.
* **Конструктор нескольких резюме (`resumes`):** создание и удаление неограниченного количества резюме под разные позиции (должность, зарплата, навыки, опыт, ссылка на GitHub/CV).
* **Поиск и фильтрация (`home.html`):** живой поиск по тексту и тегам, фильтры по формату (`Remote`, `Hybrid`, `Office`), уровню (`Junior`, `Middle`, `Senior`), занятости (`Full-time`, `Part-time`, `Contract`) и «Избранное».
* **Отклики и приглашения:** отклик на вакансии с сопроводительным письмом, отслеживание статусов (`На рассмотрении`, `Приглашён на интервью`, `Отказ`), принятие или отклонение приглашений от HR.

### 2. Работодатель (`role: employer`)
* **Регистрация:** выбор карточки «Я ищу сотрудников» на `register.html`.
* **Управление вакансиями:** публикация (`add.html`), редактирование и удаление своих вакансий, счётчик просмотров.
* **База резюме (`candidates.html`):** поиск специалистов по стеку и должностям с кнопкой «Пригласить на вакансию».
* **HR-воронка и чат:** просмотр откликов, смена статуса кандидата (`Пригласить` / `Отказать`), встроенный чат внутри карточки отклика.

## Схема базы данных PostgreSQL (6 таблиц)
1. **`users`** — аккаунты (`id`, `name`, `email`, `password`, `role`, `position`, `expected_salary`, `skills`, `bio`, `portfolio_url`, `created_at`).
2. **`vacancies`** — вакансии (`id`, `user_id`, `title`, `company`, `location`, `salary`, `work_format`, `experience_level`, `employment_type`, `tags`, `description`, `views`, `created_at`).
3. **`resumes`** — резюме соискателей (`id`, `user_id`, `title`, `salary`, `skills`, `experience`, `portfolio_url`, `is_public`, `created_at`).
4. **`applications`** — отклики кандидатов (`id`, `user_id`, `vacancy_id`, `cover_letter`, `status`, `created_at`).
5. **`invitations`** — прямые приглашения от HR (`id`, `employer_id`, `candidate_id`, `vacancy_id`, `message`, `status`, `created_at`).
6. **`messages`** — встроенный чат по откликам (`id`, `application_id`, `sender_id`, `text`, `created_at`).

## Запуск и тестирование
1. Перейдите в папку проекта и установите зависимости: `cd project && npm install`
2. Настройте `project/.env` (`DB_USER`, `DB_HOST`, `DB_NAME`, `DB_PASSWORD`, `DB_PORT`).
3. Запустите оба сервера: `node server.js & node frontend-server.js`
4. Откройте сайт: `http://localhost:5500/frontend/pages/home.html`
5. Инспектор БД (SQL-таблицы в браузере): `http://localhost:5500/frontend/pages/db.html`
6. Запуск E2E-тестов: `npm test`

## Основные эндпоинты API
* **Авторизация:** `POST /register`, `POST /login`, `POST /logout`, `GET /me`, `PUT /register/:id`, `GET /companies`
* **Вакансии:** `GET /vacancies`, `GET /vacancies/:id`, `GET /vacancies/my`, `POST /vacancies`, `PUT /vacancies/:id`, `DELETE /vacancies/:id`
* **Резюме:** `GET /resumes`, `GET /resumes/my`, `POST /resumes`, `DELETE /resumes/:id`
* **Отклики и чат:** `POST /vacancies/:id/apply`, `GET /my-applications`, `GET /vacancies/:id/responses`, `PATCH /applications/:id/status`, `GET /applications/:id/messages`, `POST /applications/:id/messages`
* **Приглашения и БД:** `POST /invitations`, `GET /my-invitations`, `PATCH /invitations/:id`, `GET /admin/db`

## Тестовые аккаунты (пароль: `password`)
* **Работодатели:** `hr@fintech-berlin.de`, `jobs@nordiccloud.se`, `talent@ams-digital.nl`, `recruiting@swisssecure.ch`
* **Соискатели:** `alex.dev@eurojobs.eu`, `elena.qa@eurojobs.eu`, `markus.devops@eurojobs.eu`, `maria.junior@eurojobs.eu`
