/**
 * MIZAN 最小后端 API
 *
 * 定位：链上结算与信任验证数字基础设施的链下索引服务。
 * 平台不持有货款、不持有库存、不安排物流；权威状态以链上合约为准。
 *
 * 职责（只做最小闭环）：
 *   1. 读取 deployments/latest.json，对外暴露链上合约地址与 chainId
 *   2. 链下结算记录索引（信息不上链，通过 data/orders.js 接口持久化，便于后续换库）
 *   3. 托管前端静态页面（同源，省去跨域与 file:// 钱包兼容问题）
 *
 * 注：API 字段命名（seller/buyer/amount 等）为内部稳定契约，保持不变；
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
app.use(cors());
app.use(express.json());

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
    });
  } catch (e) {
    res.status(500).json({ ok: false, error: "部署记录解析失败: " + e.message });
  }
});

// --- 结算记录索引（链下，权威状态以链上合约为准） ------------------------
app.get("/api/orders", (_req, res) => {
  res.json({ ok: true, orders: ordersStore.getAll() });
});

// 新建结算记录（前端链上交易提交后回写；字段名为内部稳定契约保持不变）
app.post("/api/orders", (req, res) => {
  const { seller, buyer, amount, txHash, dealId, note } = req.body || {};
  if (!seller || amount === undefined || amount === null || amount === "") {
    return res.status(400).json({ ok: false, error: "参与方 B(seller) 与 amount 为必填" });
  }
  const order = ordersStore.create({ seller, buyer, amount, txHash, dealId, note });
  res.status(201).json({ ok: true, order });
});

// 更新结算记录状态（链上交易完成后回写状态 / 释放后置 settled）
app.patch("/api/orders/:id", (req, res) => {
  const order = ordersStore.update(req.params.id, req.body || {});
  if (!order) return res.status(404).json({ ok: false, error: "订单不存在" });
  res.json({ ok: true, order });
});

// --- 静态资源：前端页面 + 品牌素材 ---------------------------------------
app.use("/assets", express.static(path.join(ROOT, "assets")));
app.use("/", express.static(path.join(ROOT, "app")));

app.listen(PORT, () => {
  console.log(`[mizan-backend] listening on http://localhost:${PORT}`);
  console.log(`[mizan-backend] deployment record: ${DEPLOYMENT_FILE}`);
});
