const db = require('../config/db');

module.exports = {
  async findAll() {
    const { rows } = await db.query("SELECT * FROM vacancies ORDER BY created_at DESC");
    return rows;
  },
  async findByUserId(userId) {
    const { rows } = await db.query("SELECT * FROM vacancies WHERE user_id = $1 ORDER BY created_at DESC", [userId]);
    return rows;
  },
  async findById(id) {
    const { rows } = await db.query("SELECT * FROM vacancies WHERE id = $1", [id]);
    return rows[0] || null;
  },
  async create({ title, description, company, salary, location, work_format, employment_type, experience_level, tags, userId }) {
    const { rows } = await db.query(
      `INSERT INTO vacancies (title, description, company, salary, location, work_format, employment_type, experience_level, tags, user_id)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10) RETURNING *`,
      [
        title,
        description || "",
        company || "",
        salary || "",
        location || "Европа / Удалённо",
        work_format || "remote",
        employment_type || "full-time",
        experience_level || "middle",
        tags || "",
        userId
      ]
    );
    return rows[0];
  },
  async update(id, { title, description, company, salary, location, work_format, employment_type, experience_level, tags }) {
    const { rows } = await db.query(
      `UPDATE vacancies
       SET title=$1, description=$2, company=$3, salary=$4, location=$5, work_format=$6, employment_type=$7, experience_level=$8, tags=$9
       WHERE id=$10 RETURNING *`,
      [
        title,
        description || "",
        company || "",
        salary || "",
        location || "Европа / Удалённо",
        work_format || "remote",
        employment_type || "full-time",
        experience_level || "middle",
        tags || "",
        id
      ]
    );
    return rows[0] || null;
  },
  async remove(id) {
    const { rowCount } = await db.query("DELETE FROM vacancies WHERE id = $1", [id]);
    return rowCount > 0;
  },
};
