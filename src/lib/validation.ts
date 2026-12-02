import { z } from "zod";

const hex = z.string().regex(/^#[0-9a-fA-F]{6}$/, "Couleur hexadécimale attendue (#RRGGBB)");
const localized = z.object({ fr: z.string().trim().min(1, "Texte français requis").max(200), ar: z.string().trim().max(200).optional().default("") });
const localizedLong = z.object({ fr: z.string().trim().max(1000).default(""), ar: z.string().trim().max(1000).optional().default("") });
const objectId = z.string().regex(/^[0-9a-fA-F]{24}$/, "Identifiant invalide");

export const categorySchema = z.object({
  name: localized,
  slug: z.string().trim().toLowerCase().regex(/^[a-z0-9-]+$/, "Lettres minuscules, chiffres et tirets").min(1).max(60),
  order: z.coerce.number().int().default(0),
  active: z.boolean().default(true),
});

export const productSchema = z.object({
  name: localized,
  description: localizedLong.default({ fr: "", ar: "" }),
  category: objectId,
  image: z.union([z.url(), z.literal("")]).default(""),
  variants: z.array(z.object({ label: z.string().trim().min(1).max(60), price: z.coerce.number().min(0).max(100000) })).min(1, "Au moins un format/prix"),
  available: z.boolean().default(true),
  featured: z.boolean().default(false),
  isSpecial: z.boolean().default(false),
  order: z.coerce.number().int().default(0),
});

export const tableSchema = z.object({
  number: z.coerce.number().int().min(1).max(999),
  label: z.string().trim().max(60).default(""),
  active: z.boolean().default(true),
});

export const settingsSchema = z.object({
  name: z.string().trim().min(1).max(80),
  tagline: localizedLong.default({ fr: "", ar: "" }),
  logo: z.string().trim().max(500).regex(/^(\/|https:\/\/|$)/, "Lien du logo : https://… ou /brand/…").optional().default(""),
  businessType: z.enum(["cafe", "traiteur", "restaurant"]),
  whatsapp: z.string().trim().regex(/^[0-9]{0,15}$/, "Numéro au format international sans + ni espaces (ex. 2126XXXXXXXX)").default(""),
  phone: z.string().trim().max(30).default(""),
  address: z.string().trim().max(200).default(""),
  city: z.string().trim().max(80).default(""),
  openingHours: z.string().trim().max(200).default(""),
  instagram: z.string().trim().max(120).default(""),
  currency: z.string().trim().max(8).default("DH"),
  deliveryFee: z.coerce.number().min(0).default(0),
  freeDeliveryFrom: z.coerce.number().min(0).default(0),
  minOrderNoticeHours: z.coerce.number().int().min(0).max(720).default(0),
  theme: z.object({ primary: hex, accent: hex, background: hex, foreground: hex }),
  features: z.object({ tableService: z.boolean(), ordering: z.boolean(), delivery: z.boolean(), arabic: z.boolean() }),
});

export const orderCreateSchema = z
  .object({
    items: z.array(z.object({ product: objectId, variant: z.string().trim().min(1).max(60), quantity: z.coerce.number().int().min(1).max(99) })).min(1).max(50),
    customer: z.object({
      name: z.string().trim().min(2, "Nom requis").max(80),
      phone: z.string().trim().min(6, "Téléphone requis").max(20),
      address: z.string().trim().max(300).optional().default(""),
    }),
    mode: z.enum(["delivery", "pickup", "table"]),
    table: z.coerce.number().int().min(1).optional(),
    date: z.string().trim().max(20).optional().default(""),
    slot: z.string().trim().max(40).optional().default(""),
    note: z.string().trim().max(500).optional().default(""),
  })
  .refine((o) => o.mode !== "delivery" || (o.customer.address ?? "").length >= 5, { message: "Adresse requise pour la livraison", path: ["customer", "address"] })
  .refine((o) => o.mode !== "table" || !!o.table, { message: "Numéro de table requis", path: ["table"] });

export const orderStatusSchema = z.object({ status: z.enum(["new", "confirmed", "ready", "delivered", "cancelled"]) });

export const waiterCallSchema = z.object({ table: z.coerce.number().int().min(1).max(999), reason: z.enum(["order", "bill", "other"]).default("order") });
export const waiterCallUpdateSchema = z.object({ status: z.enum(["pending", "done"]) });

export const loginSchema = z.object({ email: z.email("Email invalide"), password: z.string().min(1, "Mot de passe requis") });

export type ProductInput = z.infer<typeof productSchema>;
export type CategoryInput = z.infer<typeof categorySchema>;
export type SettingsInput = z.infer<typeof settingsSchema>;
export type OrderCreateInput = z.infer<typeof orderCreateSchema>;
