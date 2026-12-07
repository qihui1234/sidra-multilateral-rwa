// Mizan BFF API（ESM）
// 路由：/api/config /api/orders /api/disputes /api/batches /api/health
import express from "express";
import cors from "cors";
import { initDB } from "./db.js";
import { upsertOrder, getOrders, getOrderByDealId, updateOrderStatus } from "./repo.js";
import { getDeployment } from "@mizan/contracts-sdk";

const app = express();
app.use(cors());
app.use(express.json());

const PORT = process.env.PORT || 4000;
const DATA_DIR = "./data";
const NETWORK = (process.env.NETWORK || "local") as "local" | "testnet" | "mainnet";

await initDB();
console.log("[api] DB initialized");

// --- 健康检查 ---
app.get("/api/health", (_req, res) => {
  res.json({ ok: true, time: new Date().toISOString() });
});

// --- 链上配置 ---
app.get("/api/config", (_req, res) => {
  const d = getDeployment(NETWORK);
  res.json({
    ok: true,
    chainId: d.chainId,
    network: d.name,
    escrow: d.escrow,
    fee: d.fee,
    rwa: d.rwa,
    treasury: d.treasury,
  });
});

// --- 订单簿 ---
app.get("/api/orders", async (_req, res) => {
  try {
    const list = await getOrders(200, 0);
    res.json({ ok: true, orders: list });
  } catch (e) {
    res.status(500).json({ ok: false, error: String(e) });
  }
});

app.post("/api/orders", async (req, res) => {
  const { seller, buyer, amount, txHash, dealId, note } = req.body || {};
  if (!seller || amount === undefined) return res.status(400).json({ ok: false, error: "seller 与 amount 为必填" });
  const id = Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
  const order = await upsertOrder({
    id,
    seller,
    buyer: buyer || null,
    amount: String(amount),
    currency: "ETH",
    status: txHash ? "funded" : "created",
    dealId: dealId === undefined ? null : String(dealId),
    txHash: txHash || null,
    note: note || "",
  });
  res.status(201).json({ ok: true, order });
});

app.patch("/api/orders/:id", async (req, res) => {
  const { status, txHash, dealId, note } = req.body || {};
  try {
    const order = await updateOrderStatus(req.params.id, status, { txHash, dealId, note });
    if (!order) return res.status(404).json({ ok: false, error: "订单不存在" });
    res.json({ ok: true, order });
  } catch (e) {
    res.status(500).json({ ok: false, error: String(e) });
  }
});

// --- 争议 ---
app.get("/api/disputes", async (_req, res) => {
  // TODO: 实现
  res.json({ ok: true, disputes: [] });
});

// --- 批次凭证 ---
app.get("/api/batches", async (_req, res) => {
  // TODO: 实现
  res.json({ ok: true, batches: [] });
});

// --- 静态托管前端 ---
app.use("/assets", express.static("../assets"));
app.use("/", express.static("../apps/web/dist"));

app.listen(PORT, () => {
  console.log(`[api] listening on http://localhost:${PORT}`);
  console.log(`[api] network: ${NETWORK}`);
});
