import express from "express";
import { body, query, param, validationResult } from "express-validator";
import { Op } from "sequelize";
import { Store, Rating } from "./models.js";

const router = express.Router();

// List stores (with search & includes user's existing rating)
router.get("/",
  [query("q").optional()],
  async (req, res) => {
    const { q } = req.query;
    const where = {};
    if (q) {
      const like = { [Op.like]: `%${q}%` };
      where[Op.or] = [{ name: like }, { address: like }];
    }
    const stores = await Store.findAll({ where, order: [["name","asc"]] });
    const payload = await Promise.all(stores.map(async s => {
      const ratings = await Rating.findAll({ where: { StoreId: s.id } });
      const avg = ratings.length ? (ratings.reduce((a,r)=>a+r.score,0)/ratings.length) : 0;
      const userRating = req.user ? (await Rating.findOne({ where: { StoreId: s.id, UserId: req.user.id } })) : null;
      return {
        id: s.id,
        name: s.name,
        address: s.address,
        overallRating: Number(avg.toFixed(2)),
        userRating: userRating ? userRating.score : null
      };
    }));
    res.json(payload);
  }
);

// Submit or update a rating
router.post("/:id/ratings",
  [param("id").isInt(), body("score").isInt({ min: 1, max: 5 })],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });
    const storeId = parseInt(req.params.id, 10);
    const { score } = req.body;
    const existing = await Rating.findOne({ where: { StoreId: storeId, UserId: req.user.id } });
    if (existing) {
      existing.score = score;
      await existing.save();
    } else {
      await Rating.create({ StoreId: storeId, UserId: req.user.id, score });
    }
    res.json({ ok: true });
  }
);

export default router;
