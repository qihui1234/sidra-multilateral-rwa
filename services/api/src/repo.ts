// 仓库层：封装所有数据库读写，业务逻辑不直接 import drizzle
import { getDB } from "./db";
import { orders, disputes, batches, syncCursor, type Order, type NewOrder, type Dispute, type Batch, type SyncCursor } from "./schema";
import { eq, desc, and, gte } from "drizzle-orm";

export async function upsertOrder(input: NewOrder): Promise<Order> {
  const db = getDB();
  const [row] = await db.insert(orders).values(input).onConflictDoUpdate({
    target: orders.id,
    set: {
      status: input.status,
      dealId: input.dealId,
      txHash: input.txHash,
      updatedAt: new Date(),
    },
  }).returning();
  return row;
}

export async function getOrders(limit = 100, offset = 0): Promise<Order[]> {
  const db = getDB();
  return db.select().from(orders).orderBy(desc(orders.createdAt)).limit(limit).offset(offset);
}

export async function getOrderByDealId(dealId: string): Promise<Order | undefined> {
  const db = getDB();
  const [row] = await db.select().from(orders).where(eq(orders.dealId, dealId)).limit(1);
  return row;
}

export async function updateOrderStatus(id: string, status: string, extra?: Partial<Order>): Promise<Order | undefined> {
  const db = getDB();
  const [row] = await db.update(orders).set({ status, updatedAt: new Date(), ...extra }).where(eq(orders.id, id)).returning();
  return row;
}

export async function createDispute(input: Omit<Dispute, "createdAt">): Promise<Dispute> {
  const db = getDB();
  const [row] = await db.insert(disputes).values(input as any).returning();
  return row;
}

export async function resolveDispute(id: string, resolvedBy: string, buyerWins: boolean): Promise<Dispute | undefined> {
  const db = getDB();
  const [row] = await db.update(disputes).set({ status: "resolved", resolvedBy, buyerWins, resolvedAt: new Date() }).where(eq(disputes.id, id)).returning();
  return row;
}

export async function upsertBatch(input: Omit<Batch, "createdAt">): Promise<Batch> {
  const db = getDB();
  const [row] = await db.insert(batches).values(input as any).onConflictDoUpdate({
    target: batches.batchId,
    set: { owner: input.owner, updatedAt: new Date() },
  }).returning();
  return row;
}

export async function getBatchesByOwner(owner: string): Promise<Batch[]> {
  const db = getDB();
  return db.select().from(batches).where(eq(batches.owner, owner)).orderBy(desc(batches.createdAt));
}

export async function getSyncCursor(contract: string): Promise<number> {
  const db = getDB();
  const [row] = await db.select().from(syncCursor).where(eq(syncCursor.contract, contract)).limit(1);
  return row ? Number(row.lastBlock) : 0;
}

export async function setSyncCursor(contract: string, block: number): Promise<void> {
  const db = getDB();
  await db.insert(syncCursor).values({ contract, lastBlock: block }).onConflictDoUpdate({
    target: syncCursor.contract,
    set: { lastBlock: block, updatedAt: new Date() },
  });
}
