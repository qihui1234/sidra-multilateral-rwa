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

/** 获取所有订单，按创建时间倒序 */
function getAll() {
  return readAll().sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
}

/** 创建订单，返回新订单 */
function create({ seller, buyer, amount, txHash, dealId, note }) {
  const orders = readAll();
  const order = {
    id: Date.now().toString(36) + Math.random().toString(36).slice(2, 8),
    seller,
    buyer: buyer || null,
    amount: String(amount),
    currency: "ETH",
    status: txHash ? "funded" : "created",
    dealId: dealId === undefined ? null : dealId,
    txHash: txHash || null,
    note: note || "",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
  orders.unshift(order);
  writeAll(orders);
  return order;
}

/** 根据 ID 查找订单 */
function findById(id) {
  return readAll().find((o) => o.id === id);
}

/** 根据 dealId 查找订单 */
function findByDealId(dealId) {
  return readAll().find((o) => o.dealId === String(dealId));
}

/** 更新订单（仅允许特定字段） */
function update(id, patch) {
  const orders = readAll();
  const idx = orders.findIndex((o) => o.id === id);
  if (idx === -1) return null;
  const allowed = ["status", "txHash", "dealId", "note"];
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
