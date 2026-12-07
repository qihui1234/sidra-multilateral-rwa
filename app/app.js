// MIZAN 前端逻辑：ethers v6 + MetaMask（window.ethereum）
// 定位：链上结算与信任验证基础设施。平台不持有货款、不持有库存、不安排物流。
// 创建结算托管 -> Escrow.createDeal（锁定结算价值）；链上服务付费 -> Fee.pay（定额）；释放结算款 -> Escrow.release
// 注：底层合约函数与字段命名保持不变，仅对外文案按"数字基础设施"口径表述。

const cfg = window.MIZAN_CONFIG;
const { ethers } = window;

let provider = null;
let signer = null;
let account = null;
let escrow = null;
let fee = null;
let rwa = null;

const $ = (id) => document.getElementById(id);
const apiBase = () => (cfg.apiBase || "").replace(/\/$/, "");

function setMsg(el, text, kind) {
  el.className = kind || "muted";
  el.textContent = text;
}

function shortHash(h) {
  return h ? h.slice(0, 10) + "..." : "";
}

// ---- 钱包 ----------------------------------------------------------------
async function connect() {
  if (!window.ethereum) {
    alert("未检测到浏览器钱包（如 MetaMask），请先安装并刷新页面。");
    return;
  }
  try {
    provider = new ethers.BrowserProvider(window.ethereum);
    await provider.send("eth_requestAccounts", []);
    signer = await provider.getSigner();
    account = await signer.getAddress();
    setMsg($("walletInfo"), account.slice(0, 6) + "..." + account.slice(-4), "ok");
    bindContracts();
  } catch (e) {
    setMsg($("walletInfo"), "连接失败：" + (e.shortMessage || e.message), "err");
  }
}

function bindContracts() {
  const escrowAddr = $("escrowAddr").value.trim();
  const feeAddr = $("feeAddr").value.trim();
  escrow = escrowAddr && signer ? new ethers.Contract(escrowAddr, cfg.escrowAbi, signer) : null;
  fee = feeAddr && signer ? new ethers.Contract(feeAddr, cfg.feeAbi, signer) : null;
}

// ---- 配置 ----------------------------------------------------------------
async function loadConfig() {
  try {
    const res = await fetch(apiBase() + "/api/config");
    const data = await res.json();
    if (!res.ok || data.ok === false) throw new Error(data.error || "拉取失败");
    if (data.escrow) $("escrowAddr").value = data.escrow;
    if (data.fee) $("feeAddr").value = data.fee;
    if (data.treasury) $("treasuryAddr").value = data.treasury;
    bindContracts();
    setMsg($("configMsg"), "已加载部署地址（chainId " + data.chainId + "）", "ok");
  } catch (e) {
    setMsg($("configMsg"), "拉取失败：" + e.message, "err");
  }
}

// ---- ① 创建结算托管 -------------------------------------------------------
async function createDeal() {
  const el = $("orderMsg");
  try {
    if (!signer) return alert("请先连接钱包");
    bindContracts();
    if (!escrow) return alert("缺少结算托管合约地址");

    const seller = $("sellerAddr").value.trim();
    const amountStr = $("amount").value.trim();
    if (!ethers.isAddress(seller)) return alert("参与方 B 地址不合法");
    const value = ethers.parseEther(amountStr);
    if (value <= 0n) return alert("金额必须大于 0");

    setMsg(el, "发送交易中...", "muted");
    const tx = await escrow.createDeal(seller, { value });
    setMsg(el, "交易已提交：" + shortHash(tx.hash), "muted");
    const receipt = await tx.wait();

    // 从事件解析 dealId
    let dealId = null;
    for (const lg of receipt.logs) {
      try {
        const parsed = escrow.interface.parseLog(lg);
        if (parsed && parsed.name === "DealCreated") {
          dealId = parsed.args.dealId.toString();
        }
      } catch (_) { /* 非本合约日志，忽略 */ }
    }

    await postOrder({ seller, buyer: account, amount: amountStr, txHash: tx.hash, dealId });
    setMsg(el, `结算托管已创建 · #${dealId ?? "?"} · tx ${shortHash(tx.hash)}`, "ok");
    refreshOrders();
  } catch (e) {
    setMsg(el, "创建失败：" + (e.shortMessage || e.message), "err");
  }
}

// ---- ② 链上服务付费 -------------------------------------------------------
async function payFee() {
  const el = $("feeMsg");
  try {
    if (!signer) return alert("请先连接钱包");
    bindContracts();
    if (!fee) return alert("缺少链上服务合约地址");

    const service = Number($("service").value);
    const feeWei = await fee.flatFee(service);

    setMsg(el, "发送交易中（服务费 " + ethers.formatEther(feeWei) + " ETH）...", "muted");
    const tx = await fee.pay(service, { value: feeWei });
    await tx.wait();
    setMsg(el, "服务费已支付 · tx " + shortHash(tx.hash), "ok");
  } catch (e) {
    setMsg(el, "支付失败：" + (e.shortMessage || e.message), "err");
  }
}

// ---- ③ 释放结算款 ---------------------------------------------------------
async function release() {
  const el = $("releaseMsg");
  try {
    if (!signer) return alert("请先连接钱包");
    bindContracts();
    if (!escrow) return alert("缺少结算托管合约地址");

    const dealId = $("dealId").value.trim();
    if (!dealId) return alert("请填写结算编号（Deal ID）");

    setMsg(el, "发送交易中...", "muted");
    const tx = await escrow.release(dealId);
    await tx.wait();
    setMsg(el, "结算款已释放 · tx " + shortHash(tx.hash), "ok");
  } catch (e) {
    setMsg(el, "释放失败：" + (e.shortMessage || e.message), "err");
  }
}

// ---- 结算记录（链下索引） -------------------------------------------------
async function postOrder(payload) {
  try {
    await fetch(apiBase() + "/api/orders", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
  } catch (_) { /* 记账失败不阻断链上交易 */ }
}

async function refreshOrders() {
  const host = $("orders");
  try {
    const res = await fetch(apiBase() + "/api/orders");
    const data = await res.json();
    const list = data.orders || [];
    if (!list.length) {
      host.innerHTML = '<p class="muted">暂无结算记录</p>';
      return;
    }
    host.innerHTML = list
      .map((o) => {
        const partyA = o.buyer ? o.buyer.slice(0, 6) + "..." : "-";
        const partyB = o.seller ? o.seller.slice(0, 6) + "..." : "-";
        return `
          <div class="order">
            <div><b>结算 #${o.dealId ?? "?"}</b> · ${o.status}</div>
            <div class="muted">参与方 A ${partyA} → 参与方 B ${partyB}</div>
            <div>${o.amount} ${o.currency} <span class="muted">${o.createdAt}</span></div>
          </div>`;
      })
      .join("");
  } catch (e) {
    host.innerHTML = '<p class="err">结算记录加载失败：' + e.message + "</p>";
  }
}

// ---- 初始化 --------------------------------------------------------------
function initServices() {
  const sel = $("service");
  sel.innerHTML = cfg.services
    .map((s) => `<option value="${s.id}">${s.label} (${s.fee} ETH)</option>`)
    .join("");
}

window.addEventListener("DOMContentLoaded", () => {
  initServices();
  $("connectBtn").addEventListener("click", connect);
  $("loadConfigBtn").addEventListener("click", loadConfig);
  $("createDealBtn").addEventListener("click", createDeal);
  $("payFeeBtn").addEventListener("click", payFee);
  $("releaseBtn").addEventListener("click", release);
  $("refreshOrdersBtn").addEventListener("click", refreshOrders);
  refreshOrders();
});
