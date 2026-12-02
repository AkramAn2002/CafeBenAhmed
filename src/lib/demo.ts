import { Category, Product, Settings, Table } from "@/models";

const IMG = (id: number) => `https://images.pexels.com/photos/${id}/pexels-photo-${id}.jpeg?auto=compress&cs=tinysrgb&w=800`;

/** Menu de démonstration (Délices Makroum, Ben Ahmed). Ne fait rien si des catégories existent déjà. */
export async function loadDemoData(): Promise<boolean> {
  if ((await Category.countDocuments()) > 0) return false;

  await Settings.findOneAndUpdate(
    {},
    {
      name: "Délices Makroum",
      logo: "/brand/logo-horizontal.svg",
      tagline: { fr: "Café & salon de thé, ouvert 7j/7 au cœur d’Al Islah.", ar: "مقهى وصالون شاي، مفتوح طيلة أيام الأسبوع" },
      businessType: "cafe",
      address: "Al Islah",
      city: "Ben Ahmed",
      phone: "06 67 28 75 07",
      whatsapp: "212667287507",
      instagram: "delices_makroum",
      openingHours: "7j/7 · 07h – 00h",
      theme: { primary: "#4A443A", accent: "#437C79", background: "#FAF5EC", foreground: "#2F2B25" },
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
    { name: { fr: "Cappuccino", ar: "كابوتشينو" }, description: { fr: "Double espresso, lait mousseux." }, category: cafes._id, image: IMG(312418), variants: [{ label: "Standard", price: 14 }], featured: true, order: 0 },
    { name: { fr: "Café noir", ar: "قهوة سوداء" }, description: { fr: "Espresso serré." }, category: cafes._id, image: IMG(302899), variants: [{ label: "Simple", price: 10 }, { label: "Double", price: 14 }], order: 1 },
    { name: { fr: "Thé à la menthe", ar: "أتاي بالنعناع" }, description: { fr: "Menthe fraîche, servi à la marocaine." }, category: cafes._id, image: IMG(5946801), variants: [{ label: "Verre", price: 10 }, { label: "Théière", price: 25 }], featured: true, order: 2 },
    { name: { fr: "Msemen miel & amlou", ar: "مسمن بالعسل" }, description: { fr: "Crêpe feuilletée maison, miel et amlou." }, category: petitDej._id, image: IMG(6863801), variants: [{ label: "Standard", price: 18 }], isSpecial: true, featured: true, order: 0 },
    { name: { fr: "Avocado toast", ar: "توست بالأفوكادو" }, description: { fr: "Pain au levain, avocat, œuf poché." }, category: petitDej._id, image: IMG(4062617), variants: [{ label: "Standard", price: 45 }], featured: true, order: 1 },
    { name: { fr: "Pancakes fruits rouges", ar: "بان كيك" }, description: { fr: "Sirop d'érable, fraises fraîches." }, category: petitDej._id, image: IMG(37648012), variants: [{ label: "Standard", price: 38 }], order: 2 },
    { name: { fr: "Croissant", ar: "كرواسون" }, description: { fr: "Pur beurre, cuit le matin." }, category: patisserie._id, image: IMG(3892469), variants: [{ label: "Standard", price: 8 }], order: 0 },
    { name: { fr: "Cheesecake", ar: "تشيز كيك" }, description: { fr: "Coulis de fruits rouges." }, category: patisserie._id, image: IMG(1098592), variants: [{ label: "Part", price: 28 }], featured: true, order: 1 },
    { name: { fr: "Jus d'orange pressé", ar: "عصير البرتقال" }, description: { fr: "Pressé minute." }, category: jus._id, image: IMG(96974), variants: [{ label: "Standard", price: 15 }], order: 0 },
  ]);

  await Table.insertMany(Array.from({ length: 8 }, (_, i) => ({ number: i + 1 })));
  return true;
}
