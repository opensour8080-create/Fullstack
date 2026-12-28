const db = require("../config/db");

module.exports = {
  async findByUserAndVacancy(userId, vacancyId) {
    const { rows } = await db.query("SELECT * FROM applications WHERE user_id = $1 AND vacancy_id = $2", [userId, vacancyId]);
    return rows[0] || null;
  },
  async create({ userId, vacancyId, coverLetter }) {
    const { rows } = await db.query(
      `INSERT INTO applications (user_id, vacancy_id, cover_letter) VALUES ($1, $2, $3) RETURNING *`,
      [userId, vacancyId, coverLetter || ""]
    );
    return rows[0];
  },
  async findByApplicant(userId) {
    const { rows } = await db.query(
      `SELECT a.id, a.cover_letter, a.status, a.created_at,
              v.id AS vacancy_id, v.title, v.company, v.salary, v.location, v.work_format
       FROM applications a JOIN vacancies v ON a.vacancy_id = v.id
       WHERE a.user_id = $1 ORDER BY a.created_at DESC`,
      [userId]
    );
    return rows;
  },
  async findByVacancy(vacancyId) {
    const { rows } = await db.query(
      `SELECT a.id, a.cover_letter, a.status, a.created_at,
              u.id AS user_id, u.name, u.email, u.position, u.bio, u.portfolio_url
       FROM applications a JOIN users u ON a.user_id = u.id
       WHERE a.vacancy_id = $1 ORDER BY a.created_at DESC`,
      [vacancyId]
    );
    return rows;
  },
  async updateStatus(appId, ownerId, status) {
    const { rows } = await db.query(
      `UPDATE applications a SET status = $1
       FROM vacancies v
       WHERE a.id = $2 AND a.vacancy_id = v.id AND v.user_id = $3
       RETURNING a.*`,
      [status, appId, ownerId]
    );
    return rows[0] || null;
  }
};
