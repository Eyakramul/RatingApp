// seed.js — creates a friendly starting point: one admin, one owner, a couple of stores.
import dotenv from "dotenv";
dotenv.config();
import { syncDb, User, Store, ROLES } from "./models.js";
import { createUser } from "./auth.js";

async function main() {
  await syncDb();
  // Avoid duplicates if you run this twice
  const [admin] = await User.findOrCreate({
    where: { email: "admin@example.com" },
    defaults: { name: "Administrator User Placeholder", address: "HQ", passwordHash: "temp", role: ROLES.ADMIN }
  });
  if (admin.passwordHash === "temp") {
    // replace placeholder with a real hash via createUser
    await admin.destroy();
    await createUser({ name: "Administrator User Placeholder", email: "admin@example.com", address: "HQ", password: "Admin#1234", role: ROLES.ADMIN });
  }
  const [owner] = await User.findOrCreate({
    where: { email: "owner@example.com" },
    defaults: { name: "Store Owner Friendly Name", address: "Owner Street", passwordHash: "temp", role: ROLES.OWNER }
  });
  if (owner.passwordHash === "temp") {
    await owner.destroy();
    await createUser({ name: "Store Owner Friendly Name", email: "owner@example.com", address: "Owner Street", password: "Owner#1234", role: ROLES.OWNER });
  }
  const realOwner = await User.findOne({ where: { email: "owner@example.com" } });
  await Store.findOrCreate({ where: { name: "Blueberry Market" }, defaults: { email: "blue@store.com", address: "42 Berry Road", OwnerId: realOwner.id } });
  await Store.findOrCreate({ where: { name: "Sunrise Grocers" }, defaults: { email: "sun@store.com", address: "7 Dawn Ave", OwnerId: realOwner.id } });
  console.log("Seeded. Login as admin@example.com / Admin#1234, owner@example.com / Owner#1234");
}
main().catch(e => { console.error(e); process.exit(1); });
