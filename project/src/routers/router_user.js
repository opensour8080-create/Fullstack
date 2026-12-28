
const express = require("express");
const router = express.Router();
const userRepo = require("../repositories/user.repository");
const { createUser, loginUser, updateUser, logoutUser } = require("../controllers/user_controller");

router.post("/register", createUser);
router.put("/register/:id", updateUser);
router.post("/login", loginUser);
router.post("/logout", logoutUser);

router.get("/candidates", async (req, res, next) => {
  try { res.json(await userRepo.findAllSeekers()); } catch (e) { next(e); }
});

router.get("/me", async (req, resp, next) => {
  try {
    if (!req.session.userId) return resp.status(401).json({ error: "no auth" });
    const user = await userRepo.findById(req.session.userId);
    if (!user) return resp.status(401).json({ error: "user not found" });
    resp.json({ ...user, userId: user.id });
  } catch (e) { next(e); }
});

module.exports = router;
