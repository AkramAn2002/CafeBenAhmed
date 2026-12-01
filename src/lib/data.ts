import "server-only";
import { connectDB } from "./db";
import { serialize } from "./serialize";
import { Category, Order, Product, Settings, Table, WaiterCall } from "@/models";
import type { CategoryDTO, OrderDTO, ProductDTO, SettingsDTO, TableDTO, WaiterCallDTO } from "./types";

/**
 * Couche d'accès aux données (lecture). Les pages appellent ces fonctions dans des
 * composants placés sous <Suspense> : elles s'exécutent à chaque requête.
 */

export async function getSettings(): Promise<SettingsDTO> {
  await connectDB();
  const doc = (await Settings.findOne().lean()) ?? (await Settings.create({})).toObject();
  return serialize<SettingsDTO>(doc);
}

export async function getCategories(opts: { includeInactive?: boolean } = {}): Promise<CategoryDTO[]> {
  await connectDB();
  const filter = opts.includeInactive ? {} : { active: true };
  return serialize<CategoryDTO[]>(await Category.find(filter).sort({ order: 1, createdAt: 1 }).lean());
}

export async function getProducts(opts: { onlyFeatured?: boolean } = {}): Promise<ProductDTO[]> {
  await connectDB();
  const filter = opts.onlyFeatured ? { featured: true } : {};
  return serialize<ProductDTO[]>(await Product.find(filter).sort({ order: 1, createdAt: 1 }).lean());
}

export async function getTables(): Promise<TableDTO[]> {
  await connectDB();
  return serialize<TableDTO[]>(await Table.find().sort({ number: 1 }).lean());
}

export async function getOrders(limit = 100): Promise<OrderDTO[]> {
  await connectDB();
  return serialize<OrderDTO[]>(await Order.find().sort({ createdAt: -1 }).limit(limit).lean());
}

export async function getPendingWaiterCalls(): Promise<WaiterCallDTO[]> {
  await connectDB();
  return serialize<WaiterCallDTO[]>(await WaiterCall.find({ status: "pending" }).sort({ createdAt: 1 }).lean());
}

export async function getDashboardStats() {
  await connectDB();
  const since = new Date(Date.now() - 24 * 3600 * 1000);
  const [products, unavailable, ordersToday, newOrders, pendingCalls] = await Promise.all([
    Product.countDocuments(),
    Product.countDocuments({ available: false }),
    Order.countDocuments({ createdAt: { $gte: since } }),
    Order.countDocuments({ status: "new" }),
    WaiterCall.countDocuments({ status: "pending" }),
  ]);
  return { products, unavailable, ordersToday, newOrders, pendingCalls };
}
