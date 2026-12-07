// 数据库连接与 Schema（Drizzle + PGlite 本地，生产换 postgres.js / node-postgres）
// 只需改这里的连接方式，业务代码不变

import { drizzle } from "drizzle-orm/pglite";
import { PGlite } from "@electric-sql/pglite";
import * as schema from "./schema";

let db: ReturnType<typeof drizzle>;

export async function initDB() {
  const client = new PGlite("file://./data/mizan.db");
  await client.waitReady;
  db = drizzle(client, { schema });
  return db;
}

export function getDB() {
  if (!db) throw new Error("DB not initialized. Call initDB() first.");
  return db;
}
