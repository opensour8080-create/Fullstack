const express = require("express");
const router = express.Router();
const { apiAuth } = require("../middlewares/requireAuth");
const requireRole = require("../middlewares/requireRole");
const { getAll, getMy, getOne, create, remove, update } = require("../controllers/vacancy_controller");
const { apply, myApplications, vacancyResponses, updateStatus } = require("../controllers/application_controller");

router.get("/vacancies", getAll);
router.get("/vacancies/my", apiAuth, requireRole("employer"), getMy);
router.get("/vacancies/:id", getOne);
router.post("/vacancies", apiAuth, requireRole("employer"), create);
router.put("/vacancies/:id", apiAuth, requireRole("employer"), update);
router.delete("/vacancies/:id", apiAuth, requireRole("employer"), remove);

router.post("/vacancies/:id/apply", apiAuth, requireRole("seeker"), apply);
router.get("/vacancies/:id/responses", apiAuth, requireRole("employer"), vacancyResponses);
router.get("/my-applications", apiAuth, requireRole("seeker"), myApplications);
router.patch("/applications/:id/status", apiAuth, requireRole("employer"), updateStatus);

module.exports = router;
