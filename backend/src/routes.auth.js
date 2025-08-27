import express from "express";
import { body, validationResult } from "express-validator";
import bcrypt from "bcryptjs";
import { User } from "./models.js";
import { createUser, signToken } from "./auth.js";

const router = express.Router();

router.post("/signup",
  body("name").isLength({ min: 20, max: 60 }),
  body("email").isEmail(),
  body("address").isLength({ max: 400 }),
  body("password").isStrongPassword({ minLength: 8, minUppercase: 1, minSymbols: 1, minNumbers: 0, minLowercase: 0 }).isLength({ max: 16 }),
  async (req, res) => {
    const errors = validationResult(req);
    console.log(errors)
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });
    const { name, email, address, password } = req.body;
    const existing = await User.findOne({ where: { email } });
    if (existing) return res.status(409).json({ error: "Email already registered" });
    const user = await createUser({ name, email, address, password });
    res.json({ token: signToken(user) });
  }
);

router.post("/login",
  body("email").isEmail(),
  body("password").notEmpty(),
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });
    const { email, password } = req.body;
    const user = await User.findOne({ where: { email } });
    if (!user) return res.status(401).json({ error: "Invalid credentials" });
    const ok = await bcrypt.compare(password, user.passwordHash);
    if (!ok) return res.status(401).json({ error: "Invalid credentials" });
    res.json({ token: signToken(user), role: user.role, name: user.name });
  }
);

export default router;
