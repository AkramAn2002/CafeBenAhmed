import { z } from "zod";

/** Options du configurateur de gâteau (partagées client / serveur). */
export const SHAPES = { rond: "Rond", carre: "Carré", coeur: "Cœur" } as const;
export const FLAVORS = {
  vanille: { label: "Vanille", body: "#F1E4C8", top: "#FAF1DF", bead: "#FFFFFF", text: "#4A443A", en: "smooth ivory vanilla buttercream" },
  fraise: { label: "Fraise", body: "#F3BFC7", top: "#F9DADF", bead: "#FFF4F1", text: "#6B2E3A", en: "smooth pastel pink strawberry buttercream" },
  chocolat: { label: "Chocolat", body: "#6B4433", top: "#87594A", bead: "#F2E3D2", text: "#F7EBDD", en: "glossy dark chocolate ganache" },
  pistache: { label: "Pistache", body: "#CBDBA4", top: "#E0EBC3", bead: "#FBFBF1", text: "#3F5130", en: "soft pale green pistachio buttercream" },
  caramel: { label: "Caramel", body: "#D7A06A", top: "#E8BE92", bead: "#FBEBD5", text: "#4A2E19", en: "golden salted caramel buttercream with a light drip" },
} as const;
export const SPONGES = ["Vanille", "Chocolat", "Amande"] as const;
export const FILLINGS = ["Fruits rouges", "Crème pistache", "Praliné", "Caramel beurre salé"] as const;
export const DECOS = {
  fruits: { label: "Fruits rouges", en: "fresh strawberries, raspberries and blueberries arranged on top" },
  perles: { label: "Perles dorées", en: "small edible gold pearls around each tier" },
  fleurs: { label: "Fleurs en sucre", en: "delicate pink sugar flowers cascading down the side" },
  macarons: { label: "Macarons", en: "a few pastel French macarons on top" },
  couronne: { label: "Couronne Makroum", en: "a small elegant gold crown topper" },
} as const;
export const PARTS = { 8: 250, 12: 350, 20: 520, 30: 750 } as const;

export type Shape = keyof typeof SHAPES;
export type Flavor = keyof typeof FLAVORS;
export type DecoKey = keyof typeof DECOS;

export const cakeConfigSchema = z.object({
  shape: z.enum(["rond", "carre", "coeur"]),
  tiers: z.number().int().min(1).max(3),
  flavor: z.enum(["vanille", "fraise", "chocolat", "pistache", "caramel"]),
  sponge: z.enum(SPONGES),
  filling: z.enum(FILLINGS),
  decos: z.object({
    fruits: z.boolean(),
    perles: z.boolean(),
    fleurs: z.boolean(),
    macarons: z.boolean(),
    couronne: z.boolean(),
  }),
  message: z.string().trim().max(28).regex(/^[^<>{}"\\]*$/, "Caractères non autorisés dans le message."),
  persons: z.union([z.literal(8), z.literal(12), z.literal(20), z.literal(30)]),
});
export type CakeConfig = z.infer<typeof cakeConfigSchema>;

export const DEFAULT_CAKE: CakeConfig = {
  shape: "rond",
  tiers: 2,
  flavor: "fraise",
  sponge: "Vanille",
  filling: "Fruits rouges",
  decos: { fruits: true, perles: true, fleurs: false, macarons: false, couronne: true },
  message: "Joyeux anniversaire",
  persons: 12,
};

export const cakeOrderSchema = z.object({
  config: cakeConfigSchema,
  previewId: z.string().regex(/^[a-f0-9]{24}$/).optional(),
  customer: z.object({
    name: z.string().trim().min(2).max(80),
    phone: z.string().trim().regex(/^(\+212|0)[5-7](\s?\d){8}$/, "Numéro marocain invalide."),
    address: z.string().trim().max(200).default(""),
  }),
  mode: z.enum(["pickup", "delivery"]),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  slot: z.string().regex(/^\d{2}:\d{2}$/),
  note: z.string().trim().max(400).default(""),
});

export const CAKE_STATUSES = { new: "Reçue", accepted: "Acceptée", preparing: "En préparation", ready: "Prête", done: "Récupérée", cancelled: "Annulée" } as const;
export type CakeStatus = keyof typeof CAKE_STATUSES;

/** Prix indicatif — à ajuster avec les vrais tarifs de l'atelier. */
export function cakePrice(c: CakeConfig): number {
  const decos = Object.values(c.decos).filter(Boolean).length;
  return PARTS[c.persons] + (c.tiers - 1) * 90 + decos * 35 + (c.shape === "coeur" ? 40 : 0);
}

export function decoLabels(c: CakeConfig): string[] {
  return (Object.keys(DECOS) as DecoKey[]).filter((k) => c.decos[k]).map((k) => DECOS[k].label);
}

export function cakeSummary(c: CakeConfig): [string, string][] {
  return [
    ["Forme", SHAPES[c.shape]],
    ["Étages", String(c.tiers)],
    ["Glaçage", FLAVORS[c.flavor].label],
    ["Biscuit", c.sponge],
    ["Garniture", c.filling],
    ["Décoration", decoLabels(c).join(", ") || "Aucune"],
    ["Message", c.message ? `« ${c.message} »` : "—"],
    ["Parts", String(c.persons)],
  ];
}

/** Description envoyée au modèle d'image : précise, réaliste, et fidèle aux choix du client. */
export function cakePrompt(c: CakeConfig): string {
  const shape = { rond: "round", carre: "square", coeur: "heart-shaped" }[c.shape];
  const tiers = c.tiers === 1 ? "single-tier" : `${c.tiers}-tier stacked`;
  const decos = (Object.keys(DECOS) as DecoKey[]).filter((k) => c.decos[k]).map((k) => DECOS[k].en);
  const size = c.persons >= 20 ? "large celebration-size" : c.persons >= 12 ? "medium-size" : "small";
  return [
    `Professional food photograph of a real handmade ${size} ${tiers} ${shape} cake from an artisan Moroccan pâtisserie.`,
    `Covered in ${FLAVORS[c.flavor].en}, with neat piped buttercream borders at the base and top of each tier.`,
    decos.length ? `Decorations: ${decos.join("; ")}.` : "Minimal decoration, clean elegant finish.",
    c.message
      ? `The cake has the exact handwritten text "${c.message}" piped in elegant cursive icing on the front of the bottom tier, spelled exactly like that, clearly legible.`
      : "No text on the cake.",
    "The cake stands alone on a white porcelain cake stand on a light marble counter in a warm, bright pastry shop, soft natural window light, shallow depth of field, cream and soft teal background tones.",
    "Photorealistic, appetizing, sharp focus on the cake, centered, three-quarter front view, the whole cake visible. No people, no hands, no other cakes, no logos, no watermark.",
  ].join(" ");
}
