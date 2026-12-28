const pool = require("../config/db");

module.exports = function requireRole(role) {
  return async (req, res, next) => {
    try {
      if (!req.session || !req.session.userId) return res.status(401).json({ error: "Требуется вход" });
      const { rows } = await pool.query("SELECT role FROM users WHERE id = $1", [req.session.userId]);
      if (!rows.length || rows[0].role !== role) {
        return res.status(403).json({ error: "Недостаточно прав для вашей роли" });
      }
      next();
    } catch (e) { next(e); }
  };
};
