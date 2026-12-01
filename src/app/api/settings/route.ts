import { connection } from "next/server";
import { handle, json, parseBody, requireAdmin } from "@/lib/api";
import { connectDB } from "@/lib/db";
import { settingsSchema } from "@/lib/validation";
import { Settings } from "@/models";

export const GET = handle(async () => {
  await connection();
  await connectDB();
  return json((await Settings.findOne().lean()) ?? (await Settings.create({})));
});

export const PUT = handle(async (req: Request) => {
  await requireAdmin();
  const data = await parseBody(req, settingsSchema);
  await connectDB();
  return json(await Settings.findOneAndUpdate({}, data, { new: true, upsert: true, runValidators: true }));
});
