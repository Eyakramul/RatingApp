import { DataTypes } from "sequelize";
import sequelize from "./db.js";

export const ROLES = {
  ADMIN: "admin",
  USER: "user",
  OWNER: "owner",

};

export const User = sequelize.define("User", {
  id: { type: DataTypes.INTEGER.UNSIGNED, autoIncrement: true, primaryKey: true },
  name: { type: DataTypes.STRING(60), allowNull: false },
  email: { type: DataTypes.STRING(120), allowNull: false, unique: true, validate: { isEmail: true } },
  address: { type: DataTypes.STRING(400) },
  passwordHash: { type: DataTypes.STRING(255), allowNull: false },
  role: { type: DataTypes.ENUM("admin", "user", "owner"), allowNull: false, defaultValue: "user" },
}, { tableName: "users" });

export const Store = sequelize.define("Store", {
  id: { type: DataTypes.INTEGER.UNSIGNED, autoIncrement: true, primaryKey: true },
  name: { type: DataTypes.STRING(120), allowNull: false },
  email: { type: DataTypes.STRING(120), validate: { isEmail: true } },
  address: { type: DataTypes.STRING(400) },
}, { tableName: "stores" });

export const Rating = sequelize.define("Rating", {
  id: { type: DataTypes.INTEGER.UNSIGNED, autoIncrement: true, primaryKey: true },
  score: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false, validate: { min: 1, max: 5 } }
}, { tableName: "ratings" });

// Relationships
User.hasMany(Store, { as: "OwnedStores", foreignKey: { name: "OwnerId", allowNull: true } });
Store.belongsTo(User, { as: "Owner", foreignKey: { name: "OwnerId", allowNull: true } });

User.hasMany(Rating);
Rating.belongsTo(User);

Store.hasMany(Rating);
Rating.belongsTo(Store);

export async function syncDb() {
  await sequelize.sync({ alter: true });
}
