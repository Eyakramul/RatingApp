import express from "express";
import { body, query, validationResult } from "express-validator";
import { Op } from "sequelize";
import { ROLES, User, Store, Rating } from "./models.js";
import { createUser } from "./auth.js";

const router = express.Router();

router.get("/stats", async (req, res) => {
  const [users, stores, ratings] = await Promise.all([User.count(), Store.count(), Rating.count()]);
  res.json({ users, stores, ratings });
});

router.post("/users",
  body("name").isLength({ min: 20, max: 60 }),
  body("email").isEmail(),
  body("address").isLength({ max: 400 }).optional({ nullable: true }),
  body("password").isStrongPassword({ minLength: 8, minUppercase: 1, minSymbols: 1, minNumbers: 0, minLowercase: 0 }).isLength({ max: 16 }),
  body("role").isIn([ROLES.USER, ROLES.ADMIN, ROLES.OWNER]),
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });
    try {
      const user = await createUser(req.body);
      res.json({ id: user.id });
    } catch (e) {
      res.status(500).json({ error: e.message });
    }
  }
);

router.get("/users",
  [
    query("q").optional(),
    query("role").optional().isIn([ROLES.USER, ROLES.ADMIN, ROLES.OWNER]),
    query("sort").optional().isIn(["name","email","address","role"]),
    query("dir").optional().isIn(["asc","desc"]),
  ],
  async (req, res) => {
    const { q, role, sort = "name", dir = "asc" } = req.query;
    const where = {};
    if (role) where.role = role;
    if (q) {
      const like = { [Op.like]: `%${q}%` };
      where[Op.or] = [{ name: like }, { email: like }, { address: like }, { role: like }];
    }
    const users = await User.findAll({ where, order: [[sort, dir]] });
    res.json(users.map(u => ({ id: u.id, name: u.name, email: u.email, address: u.address, role: u.role })));
  }
);

router.post("/stores",
  body("name").isLength({ min: 1 }),
  body("email").optional().isEmail(),
  body("address").isLength({ max: 400 }).optional(),
  body("ownerId").optional().isInt(),
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });
    try {
      const store = await Store.create({ name: req.body.name, email: req.body.email, address: req.body.address, OwnerId: req.body.ownerId || null });
      res.json({ id: store.id });
    } catch (e) {
      res.status(500).json({ error: e.message });
    }
  }
);

router.get("/stores",
  [
    query("q").optional(),
    query("sort").optional().isIn(["name","email","address"]),
    query("dir").optional().isIn(["asc","desc"]),
  ],
  async (req, res) => {
    const { q, sort="name", dir="asc" } = req.query;
    const where = {};
    if (q) {
      const like = { [Op.like]: `%${q}%` };
      where[Op.or] = [{ name: like }, { email: like }, { address: like }];
    }
    const stores = await Store.findAll({ where, order: [[sort, dir]] });
    // Calculate average rating + count for each store
    const result = await Promise.all(stores.map(async s => {
      const ratings = await Rating.findAll({ where: { StoreId: s.id } });
      const avg = ratings.length ? (ratings.reduce((a,r)=>a+r.score,0)/ratings.length) : 0;
      return { id: s.id, name: s.name, email: s.email, address: s.address, rating: Number(avg.toFixed(2)) };
    }));
    res.json(result);
  }
);

// PATCH /admin/users/:id/role — change a user's role (e.g. user → owner)
router.patch("/users/:id/role",
  body("role").isIn([ROLES.USER, ROLES.ADMIN, ROLES.OWNER]),
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

    try {
      const user = await User.findByPk(req.params.id);
      if (!user) return res.status(404).json({ error: "User not found" });

      user.role = req.body.role;
      await user.save();
      res.json({ id: user.id, role: user.role });
    } catch (e) {
      res.status(500).json({ error: e.message });
    }
  }
);


export default router;
