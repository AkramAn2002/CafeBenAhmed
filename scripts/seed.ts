/**
 * Remplit la base avec un compte gérant et des données de démonstration.
 *   npm run seed            → crée/actualise l'admin + données démo si la base est vide
 *   npm run seed -- --reset → efface menu, tables et commandes puis recrée la démo
 */
import { config } from "dotenv";
config({ path: ".env.local" });
config();

import bcrypt from "bcryptjs";
import mongoose from "mongoose";
import { loadDemoData } from "../src/lib/demo";
import { Category, Order, Product, Table, User, WaiterCall } from "../src/models";

async function main() {
  const uri = process.env.MONGODB_URI;
  if (!uri) throw new Error("MONGODB_URI manquant (copiez .env.example vers .env.local)");
  await mongoose.connect(uri);
  const reset = process.argv.includes("--reset");

  const email = process.env.ADMIN_EMAIL;
  const password = process.env.ADMIN_PASSWORD;
  if (email && password) {
    await User.findOneAndUpdate(
      { email: email.toLowerCase() },
      { email: email.toLowerCase(), passwordHash: await bcrypt.hash(password, 12), role: "owner" },
      { upsert: true },
    );
    console.log(`✔ Compte gérant : ${email}`);
  } else {
    console.warn("⚠ ADMIN_EMAIL / ADMIN_PASSWORD absents : aucun compte gérant créé.");
  }

  if (reset) {
    await Promise.all([Product.deleteMany({}), Category.deleteMany({}), Table.deleteMany({}), Order.deleteMany({}), WaiterCall.deleteMany({})]);
    console.log("✔ Données effacées");
  }

  if ((await Category.countDocuments()) > 0) {
    console.log("ℹ Le menu existe déjà — rien d'autre à faire (utilisez --reset pour repartir de la démo).");
    return;
  }

  await loadDemoData();
  console.log("✔ Démo créée : 4 catégories, 9 produits, 8 tables");
}

main()
  .catch((e) => {
    console.error("✖", e.message);
    process.exitCode = 1;
  })
  .finally(() => mongoose.disconnect());
