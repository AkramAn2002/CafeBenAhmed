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
import { Category, Order, Product, Settings, Table, User, WaiterCall } from "../src/models";

const IMG = (id: number) => `https://images.pexels.com/photos/${id}/pexels-photo-${id}.jpeg?auto=compress&cs=tinysrgb&w=800`;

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

  await Settings.findOneAndUpdate(
    {},
    {
      name: "Café Ben Ahmed",
      tagline: { fr: "Le café du centre, servi avec le sourire.", ar: "قهوة المدينة، تقدم بابتسامة" },
      businessType: "cafe",
      city: "Ben Ahmed",
      openingHours: "Tous les jours · 7h – 23h",
      currency: "DH",
      deliveryFee: 15,
      freeDeliveryFrom: 200,
    },
    { upsert: true, setDefaultsOnInsert: true },
  );

  const [cafes, petitDej, patisserie, jus] = await Category.insertMany([
    { name: { fr: "Cafés", ar: "قهوة" }, slug: "cafes", order: 0 },
    { name: { fr: "Petit-déjeuner", ar: "فطور" }, slug: "petit-dejeuner", order: 1 },
    { name: { fr: "Pâtisserie", ar: "حلويات" }, slug: "patisserie", order: 2 },
    { name: { fr: "Jus frais", ar: "عصير" }, slug: "jus", order: 3 },
  ]);

  await Product.insertMany([
    { name: { fr: "Café noir", ar: "قهوة سوداء" }, description: { fr: "Espresso serré, grains torréfiés localement." }, category: cafes._id, image: IMG(312418), variants: [{ label: "Simple", price: 10 }, { label: "Double", price: 14 }], featured: true, order: 0 },
    { name: { fr: "Café crème", ar: "قهوة بالحليب" }, description: { fr: "Espresso et lait mousseux." }, category: cafes._id, image: IMG(302899), variants: [{ label: "Standard", price: 13 }], featured: true, order: 1 },
    { name: { fr: "Nous-nous", ar: "نص نص" }, description: { fr: "Moitié café, moitié lait, à la marocaine." }, category: cafes._id, image: IMG(1170659), variants: [{ label: "Standard", price: 12 }], order: 2 },
    { name: { fr: "Msemen au miel", ar: "مسمن بالعسل" }, description: { fr: "Crêpe feuilletée maison, miel et beurre." }, category: petitDej._id, image: IMG(5848491), variants: [{ label: "Standard", price: 12 }], isSpecial: true, featured: true, order: 0 },
    { name: { fr: "Petit-déjeuner beldi", ar: "فطور بلدي" }, description: { fr: "Msemen, huile d'olive, olives, œufs, thé ou café." }, category: petitDej._id, image: IMG(103124), variants: [{ label: "Standard", price: 35 }], order: 1 },
    { name: { fr: "Croissant", ar: "كرواسون" }, description: { fr: "Pur beurre, cuit le matin." }, category: patisserie._id, image: IMG(2135), variants: [{ label: "Standard", price: 6 }], order: 0 },
    { name: { fr: "Gâteau au chocolat", ar: "كعكة الشوكولاتة" }, description: { fr: "Part ou gâteau entier sur commande." }, category: patisserie._id, image: IMG(291528), variants: [{ label: "Part", price: 20 }, { label: "Entier (8 parts)", price: 150 }], featured: true, order: 1 },
    { name: { fr: "Jus d'orange", ar: "عصير البرتقال" }, description: { fr: "Pressé minute." }, category: jus._id, image: IMG(96974), variants: [{ label: "Standard", price: 15 }], order: 0 },
    { name: { fr: "Panaché", ar: "عصير مشكل" }, description: { fr: "Fruits de saison." }, category: jus._id, image: IMG(1092730), variants: [{ label: "Standard", price: 18 }], available: false, order: 1 },
  ]);

  await Table.insertMany(Array.from({ length: 8 }, (_, i) => ({ number: i + 1 })));
  console.log("✔ Démo créée : 4 catégories, 9 produits, 8 tables");
}

main()
  .catch((e) => {
    console.error("✖", e.message);
    process.exitCode = 1;
  })
  .finally(() => mongoose.disconnect());
