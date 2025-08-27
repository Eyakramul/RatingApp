import express from "express";
import { Rating, Store } from "./models.js";

const router = express.Router();

router.get("/dashboard", async (req, res) => {
  const stores = await Store.findAll({ where: { OwnerId: req.user.id } });
  const details = await Promise.all(stores.map(async s => {
    const ratings = await Rating.findAll({ where: { StoreId: s.id } });
    const avg = ratings.length ? (ratings.reduce((a,r)=>a+r.score,0)/ratings.length) : 0;
    return {
      storeId: s.id,
      storeName: s.name,
      averageRating: Number(avg.toFixed(2)),
      raters: ratings.map(r => ({ userId: r.UserId, score: r.score }))
    };
  }));
  res.json(details);
});

export default router;
