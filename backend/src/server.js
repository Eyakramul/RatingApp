// server.js — tiny Express server that does the important bits and stays out of your way.
import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import { syncDb, ROLES } from "./models.js";
import { authMiddleware, requireRole } from "./auth.js";
import authRoutes from "./routes.auth.js";
import adminRoutes from "./routes.admin.js";
import storeRoutes from "./routes.stores.js";
import meRoutes from "./routes.me.js";
import ownerRoutes from "./routes.owner.js";

dotenv.config();
const app = express();

app.use(cors());
app.use(express.json());

// Public routes
app.use("/auth", authRoutes);

// Everything below this line requires a valid JWT.
app.use(authMiddleware);

// Admin features
app.use("/admin", requireRole(ROLES.ADMIN), adminRoutes);

// Normal user store browsing + rating
app.use("/stores", storeRoutes);

// Update own password
app.use("/me", meRoutes);

// Store owner dashboard
app.use("/owner", requireRole(ROLES.OWNER), ownerRoutes);

// A simple "I'm alive" route
app.get("/health", (_, res) => res.json({ ok: true }));

const port = process.env.PORT || 4000;
syncDb().then(() => {
  app.listen(port, () => console.log(`API is listening on http://localhost:${port}`));
}).catch(err => {
  console.error("Database sync failed:", err);
  process.exit(1);
});
