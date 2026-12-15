/**
 * 订单簿数据层接口（JSON 文件实现）
 * 以后换 Supabase / 平台数据库 / PGlite —— 只改这个文件，对外接口不变
 */

const fs = require("fs");
const path = require("path");

const DATA_DIR = path.join(__dirname);
const ORDERS_FILE = path.join(DATA_DIR, "orders.json");

// 初始化
if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
if (!fs.existsSync(ORDERS_FILE)) fs.writeFileSync(ORDERS_FILE, "[]\n", "utf8");

function readAll() {
  try {
    return JSON.parse(fs.readFileSync(ORDERS_FILE, "utf8"));
  } catch {
    return [];
  }
}

function writeAll(list) {
  fs.writeFileSync(ORDERS_FILE, JSON.stringify(list, null, 2) + "\n", "utf8");
}

// ----- 对外接口（稳定契约，上层只调这些） -----

const VALID_STATUS = new Set(["created", "funded", "disputed", "released", "refunded"]);

/** 获取订单，按创建时间倒序；支持按钱包过滤与分页 */
function getAll(opts = {}) {
  let list = readAll().sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  if (opts.wallet) {
    const w = String(opts.wallet).toLowerCase();
    list = list.filter((o) =>
      (o.buyer && o.buyer.toLowerCase() === w) || (o.seller && o.seller.toLowerCase() === w));
  }
  const total = list.length;
  const offset = Math.max(0, Number(opts.offset) || 0);
  const limit = Math.min(200, Math.max(1, Number(opts.limit) || 50));
  return { total, offset, limit, items: list.slice(offset, offset + limit) };
}

/** 创建订单；同一 txHash 只入账一次（幂等） */
function create({ seller, buyer, amount, txHash, dealId, note, kind, currency, service, receiptId }) {
  const orders = readAll();
  if (txHash) {
    const dup = orders.find((o) => o.txHash && o.txHash.toLowerCase() === String(txHash).toLowerCase());
    if (dup) return { duplicate: true, order: dup };
  }
  const now = new Date().toISOString();
  const order = {
    id: Date.now().toString(36) + Math.random().toString(36).slice(2, 8),
    kind: kind === "fee" ? "fee" : "settlement",
    seller,
    buyer: buyer || null,
    amount: String(amount),
    currency: currency || "SDA",
    status: txHash ? "funded" : "created",
    dealId: dealId === undefined || dealId === null ? null : String(dealId),
    txHash: txHash || null,
    service: service === undefined ? null : Number(service),
    receiptId: receiptId === undefined || receiptId === null ? null : String(receiptId),
    note: note || "",
    lastError: null,
    createdAt: now,
    updatedAt: now,
  };
  orders.unshift(order);
  writeAll(orders);
  return { duplicate: false, order };
}

/** 根据 ID 查找订单 */
function findById(id) {
  return readAll().find((o) => o.id === id);
}

/** 根据 dealId 查找订单 */
function findByDealId(dealId) {
  return readAll().find((o) => o.dealId === String(dealId));
}

/** 更新订单（字段白名单 + 状态白名单） */
function update(id, patch) {
  const orders = readAll();
  const idx = orders.findIndex((o) => o.id === id);
  if (idx === -1) return null;
  if (patch.status !== undefined && !VALID_STATUS.has(String(patch.status))) return null;
  const allowed = ["status", "txHash", "dealId", "note", "lastError"];
  for (const k of allowed) {
    if (patch[k] !== undefined) orders[idx][k] = patch[k];
  }
  orders[idx].updatedAt = new Date().toISOString();
  writeAll(orders);
  return orders[idx];
}

/** 删除订单（慎用） */
function remove(id) {
  const orders = readAll();
  const filtered = orders.filter((o) => o.id !== id);
  if (filtered.length === orders.length) return false;
  writeAll(filtered);
  return true;
}

module.exports = {
  getAll,
  create,
  findById,
  findByDealId,
  update,
  remove,
};
