
const pool = require("../config/db");

const toUser = (r) => ({
  id: r.id,
  name: r.name,
  email: r.email,
  role: r.role || "seeker",
  position: r.position || "",
  bio: r.bio || "",
  portfolio_url: r.portfolio_url || "",
  skills: r.skills || "",
  expected_salary: r.expected_salary || ""
});

module.exports = {
  async create({ name, email, passwordHash, role }) {
    const { rows } = await pool.query(
      "INSERT INTO users(name, email, password, role) VALUES($1,$2,$3,$4) RETURNING *",
      [name, email, passwordHash, role || "seeker"]
    );
    return toUser(rows[0]);
  },
  async findById(id) {
    const { rows } = await pool.query("SELECT * FROM users WHERE id=$1", [id]);
    return rows[0] ? toUser(rows[0]) : null;
  },
  async findByEmail(email) {
    const { rows } = await pool.query("SELECT * FROM users WHERE email=$1", [email]);
    return rows[0] || null;
  },
  async findAllSeekers() {
    const { rows } = await pool.query(
      "SELECT * FROM users WHERE role = 'seeker' AND position != '' ORDER BY id DESC"
    );
    return rows.map(toUser);
  },
  async update(id, { name, email, passwordHash, role, position, bio, portfolio_url, skills, expected_salary }) {
    const vals = [name, email, role, position || "", bio || "", portfolio_url || "", skills || "", expected_salary || ""];
    if (passwordHash) {
      const { rows } = await pool.query(
        "UPDATE users SET name=$1, email=$2, role=COALESCE($3, role), position=$4, bio=$5, portfolio_url=$6, skills=$7, expected_salary=$8, password=$9 WHERE id=$10 RETURNING *",
        [...vals, passwordHash, id]
      );
      return rows[0] ? toUser(rows[0]) : null;
    } else {
      const { rows } = await pool.query(
        "UPDATE users SET name=$1, email=$2, role=COALESCE($3, role), position=$4, bio=$5, portfolio_url=$6, skills=$7, expected_salary=$8 WHERE id=$9 RETURNING *",
        [...vals, id]
      );
      return rows[0] ? toUser(rows[0]) : null;
    }
  }
};
