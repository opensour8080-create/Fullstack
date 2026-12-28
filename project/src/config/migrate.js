const pool = require("./db");

async function migrate() {
  try {
    await pool.query(`
      ALTER TABLE users ADD COLUMN IF NOT EXISTS position TEXT DEFAULT '';
      ALTER TABLE users ADD COLUMN IF NOT EXISTS bio TEXT DEFAULT '';
      ALTER TABLE users ADD COLUMN IF NOT EXISTS portfolio_url TEXT DEFAULT '';

      ALTER TABLE vacancies ADD COLUMN IF NOT EXISTS location TEXT DEFAULT 'Европа / Удалённо';
      ALTER TABLE vacancies ADD COLUMN IF NOT EXISTS work_format TEXT DEFAULT 'remote';
      ALTER TABLE vacancies ADD COLUMN IF NOT EXISTS employment_type TEXT DEFAULT 'full-time';
      ALTER TABLE vacancies ADD COLUMN IF NOT EXISTS experience_level TEXT DEFAULT 'middle';
      ALTER TABLE vacancies ADD COLUMN IF NOT EXISTS tags TEXT DEFAULT '';
    `);
    console.log("Миграция БД успешно выполнена!");
    process.exit(0);
  } catch (err) {
    console.error("Ошибка миграции:", err);
    process.exit(1);
  }
}
migrate();
