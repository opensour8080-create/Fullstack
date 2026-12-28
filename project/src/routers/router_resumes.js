const express = require("express");
const router = express.Router();
const pool = require("../config/db");
const { apiAuth } = require("../middlewares/requireAuth");
const requireRole = require("../middlewares/requireRole");

router.get("/resumes", async (req, res, next) => {
  try {
    const q = "SELECT r.*, u.name AS user_name, u.email AS user_email FROM resumes r JOIN users u ON r.user_id = u.id WHERE r.is_public = true ORDER BY r.created_at DESC";
    const { rows } = await pool.query(q);
    res.json(rows);
  } catch (e) { next(e); }
});

router.get("/resumes/my", apiAuth, async (req, res, next) => {
  try {
    const { rows } = await pool.query("SELECT * FROM resumes WHERE user_id = $1 ORDER BY created_at DESC", [req.session.userId]);
    res.json(rows);
  } catch (e) { next(e); }
});

router.post("/resumes", apiAuth, requireRole("seeker"), async (req, res, next) => {
  try {
    const { title, salary, skills, experience, portfolio_url } = req.body;
    if (!title || !title.trim()) return res.status(400).json({ error: "Укажите должность" });
    const { rows } = await pool.query(
      "INSERT INTO resumes (user_id, title, salary, skills, experience, portfolio_url, is_public) VALUES ($1,$2,$3,$4,$5,$6,true) RETURNING *",
      [req.session.userId, title.trim(), salary || "", skills || "", experience || "", portfolio_url || ""]
    );
    res.status(201).json(rows[0]);
  } catch (e) { next(e); }
});

router.delete("/resumes/:id", apiAuth, async (req, res, next) => {
  try {
    await pool.query("DELETE FROM resumes WHERE id = $1 AND user_id = $2", [req.params.id, req.session.userId]);
    res.status(204).end();
  } catch (e) { next(e); }
});

router.get("/companies", async (req, res, next) => {
  try {
    const q = "SELECT u.id, u.name, u.email, u.bio, COUNT(v.id)::int AS vacancies_count FROM users u LEFT JOIN vacancies v ON v.user_id = u.id WHERE u.role = 'employer' GROUP BY u.id ORDER BY vacancies_count DESC";
    const { rows } = await pool.query(q);
    res.json(rows);
  } catch (e) { next(e); }
});

module.exports = router;
