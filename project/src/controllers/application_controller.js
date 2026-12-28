const svc = require("../services/application.service");
const appRepo = require("../repositories/application.repository");

module.exports = {
  async apply(req, res, next) {
    try {
      const app = await svc.apply(req.session.userId, req.params.id, req.body);
      res.status(201).json(app);
    } catch (e) { next(e); }
  },
  async myApplications(req, res, next) {
    try {
      res.json(await svc.getMyApplications(req.session.userId));
    } catch (e) { next(e); }
  },
  async vacancyResponses(req, res, next) {
    try {
      console.log(req)
      res.json(await svc.getVacancyResponses(req.session.userId, req.params.id));
    } catch (e) { next(e); }
  },
  async updateStatus(req, res, next) {
    try {
      const updated = await appRepo.updateStatus(req.params.id, req.session.userId, req.body.status);
      if (!updated) return res.status(403).json({ error: "Forbidden or not found" });
      res.json(updated);
    } catch (e) { next(e); }
  }
};
