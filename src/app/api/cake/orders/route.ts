import { connection } from "next/server";
import { handle, HttpError, json, parseBody, rateLimit, requireAdmin } from "@/lib/api";
import { cakeOrderSchema, cakePrice, cakeSummary } from "@/lib/cake";
import { connectDB } from "@/lib/db";
import { money, siteUrl, whatsappLink } from "@/lib/format";
import { CakeOrder, CakePreview } from "@/models/Cake";
import { Settings } from "@/models";

export const GET = handle(async () => {
  await connection();
  await requireAdmin();
  await connectDB();
  return json(await CakeOrder.find().sort({ createdAt: -1 }).limit(200).lean());
});

/** Commande publique d'un gâteau personnalisé : le prix est recalculé côté serveur. */
export const POST = handle(async (req: Request) => {
  rateLimit(req, "cake-orders", 4);
  const input = await parseBody(req, cakeOrderSchema);
  if (input.mode === "delivery" && !input.customer.address) throw new HttpError(422, "Indiquez l'adresse de livraison.");
  const min = new Date(Date.now() + 47 * 3600 * 1000).toISOString().slice(0, 10);
  if (input.date < min) throw new HttpError(422, "Commandez au moins 48 h à l'avance.");

  await connectDB();
  const settings = (await Settings.findOne().lean()) ?? (await Settings.create({})).toObject();
  let preview;
  if (input.previewId) {
    preview = await CakePreview.findByIdAndUpdate(input.previewId, { ordered: true }).select("_id").lean();
  }
  const price = cakePrice(input.config);
  const deliveryFee = input.mode === "delivery" ? settings.deliveryFee : 0;
  const code = `G${Date.now().toString(36).toUpperCase().slice(-6)}`;
  const order = await CakeOrder.create({ ...input, preview: preview?._id, price, deliveryFee, total: price + deliveryFee, code });

  const cur = settings.currency;
  const lines = [
    `Commande gâteau ${code} — ${settings.name}`,
    ...cakeSummary(input.config).map(([k, v]) => `• ${k} : ${v}`),
    preview ? `Photo : ${siteUrl()}/api/cake/preview/${preview._id}` : "",
    "",
    `${input.mode === "delivery" ? "Livraison" : "Retrait"} : ${input.date} à ${input.slot}`,
    input.mode === "delivery" ? `Adresse : ${input.customer.address}` : "",
    `Total indicatif : ${money(order.total, cur)}`,
    `Nom : ${input.customer.name}`,
    `Tél : ${input.customer.phone}`,
    input.note ? `Remarques : ${input.note}` : "",
  ].filter((l, i, a) => l || a[i - 1]);

  return json({ id: order._id, code, total: order.total, whatsappUrl: whatsappLink(settings.whatsapp, lines.join("\n")) }, 201);
});
