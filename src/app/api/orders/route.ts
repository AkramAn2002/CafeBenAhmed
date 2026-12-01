import { connection } from "next/server";
import { handle, HttpError, json, parseBody, rateLimit, requireAdmin } from "@/lib/api";
import { connectDB } from "@/lib/db";
import { money, whatsappLink } from "@/lib/format";
import { orderCreateSchema } from "@/lib/validation";
import { Order, Product, Settings } from "@/models";

export const GET = handle(async () => {
  await connection();
  await requireAdmin();
  await connectDB();
  return json(await Order.find().sort({ createdAt: -1 }).limit(200).lean());
});

/** Commande publique : les prix sont recalculés côté serveur à partir de la base. */
export const POST = handle(async (req: Request) => {
  rateLimit(req, "orders", 5);
  const input = await parseBody(req, orderCreateSchema);
  await connectDB();
  const settings = (await Settings.findOne().lean()) ?? (await Settings.create({})).toObject();
  if (!settings.features?.ordering && input.mode !== "table") throw new HttpError(403, "La commande en ligne n'est pas activée.");
  if (input.mode === "delivery" && !settings.features?.delivery) throw new HttpError(403, "La livraison n'est pas proposée.");

  const products = await Product.find({ _id: { $in: input.items.map((i) => i.product) } }).lean();
  const items = input.items.map((line) => {
    const p = products.find((x) => String(x._id) === line.product);
    if (!p || !p.available) throw new HttpError(409, "Un produit n'est plus disponible. Actualisez la page.");
    const v = p.variants.find((x) => x.label === line.variant);
    if (!v) throw new HttpError(409, `Format inconnu pour ${p.name.fr}.`);
    return { product: p._id, name: p.name.fr, variant: v.label, price: v.price, quantity: line.quantity };
  });
  const subtotal = items.reduce((s, i) => s + i.price * i.quantity, 0);
  const free = settings.freeDeliveryFrom > 0 && subtotal >= settings.freeDeliveryFrom;
  const deliveryFee = input.mode === "delivery" && !free ? settings.deliveryFee : 0;
  const code = `C${Date.now().toString(36).toUpperCase().slice(-6)}`;

  const order = await Order.create({ ...input, items, subtotal, deliveryFee, total: subtotal + deliveryFee, code });

  const cur = settings.currency;
  const lines = [
    `Nouvelle commande ${code} — ${settings.name}`,
    ...items.map((i) => `• ${i.quantity} × ${i.name} (${i.variant}) : ${money(i.price * i.quantity, cur)}`),
    input.mode === "delivery" ? `Livraison : ${deliveryFee ? money(deliveryFee, cur) : "offerte"}` : input.mode === "pickup" ? "Retrait sur place" : `Table ${input.table}`,
    `Total : ${money(order.total, cur)}`,
    "",
    `Nom : ${input.customer.name}`,
    `Tél : ${input.customer.phone}`,
    input.mode === "delivery" ? `Adresse : ${input.customer.address}` : "",
    input.date ? `Date : ${input.date}${input.slot ? ` · ${input.slot}` : ""}` : "",
    input.note ? `Remarques : ${input.note}` : "",
  ].filter(Boolean);

  return json({ id: order._id, code, total: order.total, whatsappUrl: whatsappLink(settings.whatsapp, lines.join("\n")) }, 201);
});
