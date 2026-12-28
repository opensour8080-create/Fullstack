const express = require("express");
const router = express.Router();
const pool = require("../config/db");
const { apiAuth } = require("../middlewares/requireAuth");
const requireRole = require("../middlewares/requireRole");

router.post("/invitations", apiAuth, requireRole("employer"), async (req, res, next) => {
  try {
    const { candidate_id, vacancy_id, message } = req.body;
    if (!candidate_id || !vacancy_id) return res.status(400).json({ error: "Выберите вакансию" });
    const vRes = await pool.query("SELECT id FROM vacancies WHERE id = $1 AND user_id = $2", [vacancy_id, req.session.userId]);
    if (!vRes.rows.length) return res.status(403).json({ error: "Можно приглашать только на свои вакансии" });
    const { rows } = await pool.query(
      "INSERT INTO invitations (employer_id, candidate_id, vacancy_id, message) VALUES ($1, $2, $3, $4) RETURNING *",
      [req.session.userId, candidate_id, vacancy_id, message || ""]
    );
    res.status(201).json(rows[0]);
  } catch (e) { next(e); }
});

router.get("/my-invitations", apiAuth, async (req, res, next) => {
  try {
    const { rows } = await pool.query(
      "SELECT i.*, v.title, v.company, v.salary, v.location, u.name AS employer_name FROM invitations i JOIN vacancies v ON i.vacancy_id = v.id JOIN users u ON i.employer_id = u.id WHERE i.candidate_id = $1 ORDER BY i.created_at DESC",
      [req.session.userId]
    );
    res.json(rows);
  } catch (e) { next(e); }
});

router.patch("/invitations/:id", apiAuth, async (req, res, next) => {
  try {
    const { rows } = await pool.query(
      "UPDATE invitations SET status = $1 WHERE id = $2 AND candidate_id = $3 RETURNING *",
      [req.body.status, req.params.id, req.session.userId]
    );
    if (!rows.length) return res.status(404).json({ error: "Not found" });
    res.json(rows[0]);
  } catch (e) { next(e); }
});

router.get("/applications/:id/messages", apiAuth, async (req, res, next) => {
  try {
    const { rows } = await pool.query(
      "SELECT m.*, u.name AS sender_name, u.role AS sender_role FROM messages m JOIN users u ON m.sender_id = u.id WHERE m.application_id = $1 ORDER BY m.created_at ASC",
      [req.params.id]
    );
    res.json(rows);
  } catch (e) { next(e); }
});

router.post("/applications/:id/messages", apiAuth, async (req, res, next) => {
  try {
    const { text } = req.body;
    if (!text || !text.trim()) return res.status(400).json({ error: "Пустое сообщение" });
    const { rows } = await pool.query(
      "INSERT INTO messages (application_id, sender_id, text) VALUES ($1, $2, $3) RETURNING *",
      [req.params.id, req.session.userId, text.trim()]
    );
    res.status(201).json(rows[0]);
  } catch (e) { next(e); }
});

module.exports = router;
