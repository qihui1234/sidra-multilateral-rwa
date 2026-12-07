// Drizzle Schema：订单簿 / 争议 / 凭证 / 事件同步游标
import { pgTable, text, integer, bigint, timestamp, boolean, uniqueIndex, index } from "drizzle-orm/pg-core";

export const orders = pgTable(
  "orders",
  {
    id: text("id").primaryKey(),
    seller: text("seller").notNull(),
    buyer: text("buyer"),
    amount: text("amount").notNull(),
    currency: text("currency").notNull().default("ETH"),
    status: text("status").notNull().default("created"),
    dealId: text("deal_id"),
    txHash: text("tx_hash"),
    note: text("note"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    index("orders_seller_idx").on(t.seller),
    index("orders_buyer_idx").on(t.buyer),
    index("orders_deal_idx").on(t.dealId),
    index("orders_status_idx").on(t.status),
  ]
);

export const disputes = pgTable(
  "disputes",
  {
    id: text("id").primaryKey(),
    dealId: text("deal_id").notNull(),
    initiator: text("initiator").notNull(),
    status: text("status").notNull().default("open"),
    resolvedBy: text("resolved_by"),
    buyerWins: boolean("buyer_wins"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    resolvedAt: timestamp("resolved_at", { withTimezone: true }),
  },
  (t) => [index("disputes_deal_idx").on(t.dealId)]
);

export const batches = pgTable(
  "batches",
  {
    batchId: bigint("batch_id", { mode: "number" }).primaryKey(),
    inspectionHash: text("inspection_hash").notNull(),
    producer: text("producer").notNull(),
    owner: text("owner").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("batches_owner_idx").on(t.owner)]
);

export const syncCursor = pgTable(
  "sync_cursor",
  {
    contract: text("contract").primaryKey(),
    lastBlock: bigint("last_block", { mode: "number" }).notNull().default(0),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  }
);

export type Order = typeof orders.$inferSelect;
export type NewOrder = typeof orders.$inferInsert;
export type Dispute = typeof disputes.$inferSelect;
export type Batch = typeof batches.$inferSelect;
export type SyncCursor = typeof syncCursor.$inferSelect;
