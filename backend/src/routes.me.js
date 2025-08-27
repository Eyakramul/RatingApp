import express from "express";
import { body, validationResult } from "express-validator";
import bcrypt from "bcryptjs";
import { User } from "./models.js";

const router = express.Router();

router.patch("/password",
  body("password").isStrongPassword({ minLength: 8, minUppercase: 1, minSymbols: 1, minNumbers: 0, minLowercase: 0 }).isLength({ max: 16 }),
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });
    const user = await User.findByPk(req.user.id);
    user.passwordHash = await bcrypt.hash(req.body.password, 10);
    await user.save();
    res.json({ ok: true });
  }
);

export default router;
