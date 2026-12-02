export type Lang = "fr" | "ar";
export type Localized = { fr: string; ar?: string };

export type BusinessType = "cafe" | "traiteur" | "restaurant";

export type Features = {
  /** Menu par table (QR / NFC) avec appel du serveur */
  tableService: boolean;
  /** Panier + commande (envoyée sur WhatsApp et enregistrée) */
  ordering: boolean;
  /** Livraison à domicile proposée dans la commande */
  delivery: boolean;
  /** Bouton de langue FR / AR */
  arabic: boolean;
};

export type SettingsDTO = {
  _id: string;
  name: string;
  logo: string;
  tagline: Localized;
  businessType: BusinessType;
  whatsapp: string;
  phone: string;
  address: string;
  city: string;
  openingHours: string;
  instagram: string;
  currency: string;
  deliveryFee: number;
  freeDeliveryFrom: number;
  minOrderNoticeHours: number;
  theme: { primary: string; accent: string; background: string; foreground: string };
  features: Features;
};

export type CategoryDTO = { _id: string; name: Localized; slug: string; order: number; active: boolean };

export type ProductVariant = { label: string; price: number };

export type ProductDTO = {
  _id: string;
  name: Localized;
  description: Localized;
  category: string;
  image: string;
  variants: ProductVariant[];
  available: boolean;
  featured: boolean;
  isSpecial: boolean;
  order: number;
};

export type TableDTO = { _id: string; number: number; label: string; active: boolean };

export type OrderStatus = "new" | "confirmed" | "ready" | "delivered" | "cancelled";
export type OrderItem = { product: string; name: string; variant: string; price: number; quantity: number };
export type OrderDTO = {
  _id: string;
  code: string;
  items: OrderItem[];
  customer: { name: string; phone: string; address?: string };
  mode: "delivery" | "pickup" | "table";
  table?: number;
  date?: string;
  slot?: string;
  note?: string;
  subtotal: number;
  deliveryFee: number;
  total: number;
  status: OrderStatus;
  createdAt: string;
};

export type WaiterCallDTO = {
  _id: string;
  table: number;
  reason: "order" | "bill" | "other";
  status: "pending" | "done";
  createdAt: string;
};
