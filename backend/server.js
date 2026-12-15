/**
 * MIZAN 最小后端 API
 *
 * 定位：链上结算与信任验证数字基础设施的链下索引服务。
 * 平台不持有交易货款、不持有库存、不安排物流；服务费在交付前由合约条件托管（≠ 货款托管）。权威状态以链上合约为准。
 *
 * 职责（只做最小闭环）：
 *   1. 读取 deployments/latest.json，对外暴露链上合约地址与 chainId
 *   2. 链下结算记录索引（信息不上链，通过 data/orders.js 接口持久化，便于后续换库）
 *   3. 托管前端静态页面（同源，省去跨域与 file:// 钱包兼容问题）
 *
 * 注：API 字段命名（seller/buyer/amount 等）为内部稳定契约，保持不变；receiptId 为后加的可选字段；
 *     对外文案统一按"结算参与方 / 数字服务"口径表述，不出现实物、库存、物流业务。
 *
 * 启动：npm install && npm start   -> http://localhost:4000
 */

const express = require("express");
const cors = require("cors");
const fs = require("fs");
const path = require("path");
const ordersStore = require("./data/orders");

const app = express();
// 默认同源：不额外放开跨域。需要跨源前端时用 MIZAN_CORS_ORIGIN=https://a.com,https://b.com
const corsOrigins = process.env.MIZAN_CORS_ORIGIN ? process.env.MIZAN_CORS_ORIGIN.split(",") : false;
app.use(cors({ origin: corsOrigins }));
app.use(express.json({ limit: "16kb" }));

// 简易 IP 限流：每 60 秒最多 120 次 /api 请求，挡住无脑刷接口
const rateBuckets = new Map();
app.use("/api", (req, res, next) => {
  const key = req.ip || (req.socket && req.socket.remoteAddress) || "unknown";
  const now = Date.now();
  let b = rateBuckets.get(key);
  if (!b || now - b.start > 60000) { b = { start: now, count: 0 }; rateBuckets.set(key, b); }
  b.count += 1;
  if (b.count > 120) return res.status(429).json({ ok: false, error: "请求过于频繁，请稍后再试" });
  next();
});

// 写令牌：默认演示模式开放；生产设置 MIZAN_WRITE_TOKEN 后 PATCH 必须带 Bearer 令牌
const WRITE_TOKEN = process.env.MIZAN_WRITE_TOKEN || "";
function requireWriteToken(req, res, next) {
  if (!WRITE_TOKEN) return next();
  if (req.headers.authorization === "Bearer " + WRITE_TOKEN) return next();
  return res.status(401).json({ ok: false, error: "需要写令牌" });
}

const PORT = process.env.PORT || 4000;
const ROOT = path.join(__dirname, "..");
const DEPLOYMENT_FILE = path.join(ROOT, "deployments", "latest.json");

// --- 健康检查 -------------------------------------------------------------
app.get("/api/health", (_req, res) => {
  res.json({ ok: true, time: new Date().toISOString() });
});

// --- 链上配置：从部署记录读取合约地址 ------------------------------------
app.get("/api/config", (_req, res) => {
  if (!fs.existsSync(DEPLOYMENT_FILE)) {
    return res.status(404).json({
      ok: false,
      error: "未找到部署记录 deployments/latest.json，请先部署合约，或在前端手动填写地址",
    });
  }
  try {
    const d = JSON.parse(fs.readFileSync(DEPLOYMENT_FILE, "utf8"));
    res.json({
      ok: true,
      chainId: d.chainId,
      network: d.network,
      escrow: d.escrow,
      fee: d.fee,
      rwa: d.rwa,
      treasury: d.treasury,
      deployer: d.deployer,
      writeProtected: !!WRITE_TOKEN,
    });
  } catch (e) {
    res.status(500).json({ ok: false, error: "部署记录解析失败: " + e.message });
  }
});

// --- 结算记录索引（链下，权威状态以链上合约为准） ------------------------
app.get("/api/orders", (req, res) => {
  const result = ordersStore.getAll({ wallet: req.query.wallet, limit: req.query.limit, offset: req.query.offset });
  res.json({ ok: true, orders: result.items, total: result.total, limit: result.limit, offset: result.offset });
});

const ADDR_RE = /^0x[a-fA-F0-9]{40}$/;
const HASH_RE = /^0x[a-fA-F0-9]{64}$/;
const AMOUNT_RE = /^(?:0|[1-9]\d*)(?:\.\d+)?$/;
const badRequest = (res, msg) => res.status(400).json({ ok: false, error: msg });

// 新建结算记录（前端链上交易提交后回写；字段名为内部稳定契约保持不变）
app.post("/api/orders", (req, res) => {
  const { seller, buyer, amount, txHash, dealId, note, kind, service, receiptId } = req.body || {};
  if (!ADDR_RE.test(String(seller || ""))) return badRequest(res, "seller 必须是 0x 开头的 40 位地址");
  if (buyer && !ADDR_RE.test(String(buyer))) return badRequest(res, "buyer 必须是 0x 开头的 40 位地址");
  if (amount === undefined || amount === null || !AMOUNT_RE.test(String(amount)) || Number(amount) <= 0) {
    return badRequest(res, "amount 必须是正数");
  }
  if (txHash && !HASH_RE.test(String(txHash))) return badRequest(res, "txHash 格式不正确");
  if (dealId !== undefined && dealId !== null && !/^\d+$/.test(String(dealId))) return badRequest(res, "dealId 必须是数字");
  if (receiptId !== undefined && receiptId !== null && !/^\d+$/.test(String(receiptId))) return badRequest(res, "receiptId 必须是数字");
  if (note && String(note).length > 500) return badRequest(res, "note 过长");
  if (kind && !["settlement", "fee"].includes(String(kind))) return badRequest(res, "kind 不合法");
  const result = ordersStore.create({ seller, buyer, amount, txHash, dealId, note, kind, service, receiptId });
  res.status(result.duplicate ? 200 : 201).json({ ok: true, duplicate: result.duplicate, order: result.order });
});

// 更新结算记录状态（链上交易完成后回写状态）
app.patch("/api/orders/:id", requireWriteToken, (req, res) => {
  if (!ordersStore.findById(req.params.id)) return res.status(404).json({ ok: false, error: "订单不存在" });
  const order = ordersStore.update(req.params.id, req.body || {});
  if (!order) return badRequest(res, "status 不合法");
  res.json({ ok: true, order });
});

// --- 静态资源：前端页面 + 品牌素材 ---------------------------------------
app.use("/assets", express.static(path.join(ROOT, "assets")));
app.use("/", express.static(path.join(ROOT, "app")));

app.listen(PORT, () => {
  console.log(`[mizan-backend] listening on http://localhost:${PORT}`);
  console.log(`[mizan-backend] deployment record: ${DEPLOYMENT_FILE}`);
});
