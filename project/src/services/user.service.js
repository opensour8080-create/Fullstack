
const bcrypt = require("bcrypt");
const repo = require("../repositories/user.repository");
const httpError = (status, message) => Object.assign(new Error(message), { status });

module.exports = {
  async register({ name, email, password, role }) {
    if (!name || !email || !password) throw httpError(400, "Заполните все поля");
    if (password.length < 6) throw httpError(400, "Пароль минимум 6 символов");
    const existing = await repo.findByEmail(email);
    if (existing) throw httpError(409, "Email уже зарегистрирован");
    const passwordHash = await bcrypt.hash(password, 8);
    return repo.create({ name, email, passwordHash, role: role === "employer" ? "employer" : "seeker" });
  },
  async login({ email, password }) {
    const user = await repo.findByEmail(email);
    if (!user) throw httpError(400, "Неверный email или пароль");
    const ok = await bcrypt.compare(password, user.password);
    if (!ok) throw httpError(400, "Неверный email или пароль");
    return { id: user.id, name: user.name, email: user.email, role: user.role };
  },
  async update(currentUserId, targetId, dto) {
    if (String(currentUserId) !== String(targetId)) throw httpError(403, "Forbidden");
    const passwordHash = dto.password ? await bcrypt.hash(dto.password, 8) : null;
    const updated = await repo.update(targetId, { ...dto, passwordHash });
    if (!updated) throw httpError(404, "Not found");
    return updated;
  }
};
