// MIZAN 前端逻辑：ethers v6 + MetaMask（window.ethereum）
// 定位：链上结算与信任验证基础设施。平台不持有货款、不持有库存、不安排物流。
// 创建结算托管 -> Escrow.createDeal（锁定结算价值）；链上服务付费 -> Fee.pay（定额）；释放结算款 -> Escrow.release
// 注：底层合约函数与字段命名保持不变，仅对外文案按"数字基础设施"口径表述。

const cfg = window.MIZAN_CONFIG;
const I18N = window.MIZAN_I18N;
const t = (key, vars) => I18N.t(key, vars);
const { ethers } = window;

let provider = null;
let signer = null;
let account = null;
let escrow = null;
let fee = null;
let rwa = null;

const $ = (id) => document.getElementById(id);
// API 基址优先级：URL 参数 ?api=... > 配置里的 apiBase > 同源（空串）。
// 默认同源：后端 server.js 同时托管前端与 API，手机/局域网访问不需要写死 localhost。
function apiBase() {
  let base = cfg.apiBase || "";
  try {
    const fromUrl = new URLSearchParams(location.search).get("api");
    if (fromUrl) base = fromUrl;
  } catch (_) { /* file:// 等场景忽略 */ }
  return base.replace(/\/$/, "");
}

function setMsg(el, text, kind) {
  el.className = kind || "muted";
  el.textContent = text;
}

// ---- 栏目路由（APP 骨架）-------------------------------------------------
// 用 hash 切换栏目，手机刷新/前进后退都能保持当前栏目。
const VIEWS = ["overview", "settlement", "attestation", "dispute", "token", "network", "settings", "mine", "privacy", "terms"];

function switchView(name) {
  if (!VIEWS.includes(name)) name = "overview";
  document.querySelectorAll(".view").forEach((v) => {
    v.hidden = v.dataset.view !== name;
  });
  document.querySelectorAll(".nav-item").forEach((a) => {
    a.classList.toggle("active", a.dataset.view === name);
  });
  try { history.replaceState(null, "", "#/" + name); } catch (_) { location.hash = name; }
  window.scrollTo(0, 0);
}

function initRouter() {
  const fromHash = (location.hash || "").replace(/^#\/?/, "");
  switchView(fromHash);
  window.addEventListener("hashchange", () => {
    switchView((location.hash || "").replace(/^#\/?/, ""));
  });
  document.querySelectorAll(".nav-item").forEach((a) => {
    a.addEventListener("click", (e) => {
      e.preventDefault();
      switchView(a.dataset.view);
    });
  });
}

// 更新总览统计卡片
function setStat(id, text) {
  const el = $(id);
  if (el) el.textContent = text;
}

function shortHash(h) {
  return h ? h.slice(0, 10) + "..." : "";
}

// ---- 钱包发现（EIP-6963）--------------------------------------------------
// Sidra 用户主流钱包：TP 钱包（TokenPocket）与小狐狸（MetaMask），发现后优先列出并标注。
// 两者都是 EVM 钱包，可直连 Sidra Chain（无需选链）；比特币主网钱包不支持。
const walletProviders = new Map(); // uuid -> { info, provider }

function escapeHtml(s) {
  return String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}

// 识别 Sidra 常用钱包，返回 'tp' | 'metamask' | 'okx' | ''
// 注意：EIP-6963 只能发现浏览器扩展 / 钱包 App 内置浏览器注入的 provider。
// 手机普通浏览器里的独立钱包 App 不会注入，须用钱包 App 内置浏览器打开本页。
function walletTag(info) {
  const s = ((info.name || "") + " " + (info.rdns || "")).toLowerCase();
  if (s.includes("tokenpocket") || s.includes("tp wallet") || s.includes("tpwallet")) return "tp";
  if (s.includes("metamask") || s.includes("小狐狸")) return "metamask";
  if (s.includes("okx") || s.includes("okex")) return "okx";
  return "";
}

function onWalletAnnounced(e) {
  const d = e.detail;
  if (!d || !d.info || !d.provider) return;
  walletProviders.set(d.info.uuid, d);
  renderWalletList();
}

// 页面加载即注册，钱包 announce 时收集；再主动 request 一次触发钱包响应。
window.addEventListener("eip6963:announceProvider", onWalletAnnounced);
function requestWallets() {
  try { window.dispatchEvent(new CustomEvent("eip6963:requestProvider")); } catch (_) {}
}

// ---- 连接钱包弹窗 --------------------------------------------------------
function openWalletModal() {
  $("walletModal").hidden = false;
  renderWalletList();
  requestWallets();
}
function closeWalletModal() {
  $("walletModal").hidden = true;
}

function renderWalletList() {
  const host = $("walletList");
  if (!host) return;
  const entries = Array.from(walletProviders.values());

  // 兜底：不支持 EIP-6963 的钱包，用传统注入接口 window.ethereum
  if (window.ethereum && !entries.some((d) => d.provider === window.ethereum)) {
    entries.push({ info: { uuid: "__injected__", name: t("w.injected"), rdns: "" }, provider: window.ethereum });
  }

  if (!entries.length) {
    host.innerHTML = `
      <p class="muted">${t("w.none.p1")}<br />
      <strong>${t("w.none.p2")}</strong>${t("w.none.p3")}</p>
      <div class="wallet-tips">
        <a href="https://www.tokenpocket.pro/" target="_blank" rel="noopener">${t("w.get.tp")}</a>
        <a href="https://metamask.io/" target="_blank" rel="noopener">${t("w.get.mm")}</a>
        <a href="https://www.okx.com/web3" target="_blank" rel="noopener">${t("w.get.okx")}</a>
      </div>`;
    return;
  }

  // 排序：TP 钱包 > 小狐狸 > OKX > 其他
  const rank = (d) => {
    const t = walletTag(d.info);
    return t === "tp" ? 0 : t === "metamask" ? 1 : t === "okx" ? 2 : 3;
  };
  entries.sort((a, b) => rank(a) - rank(b));

  host.innerHTML = entries.map((d) => {
    const tag = walletTag(d.info);
    const badge = tag === "tp" ? `<span class="badge">${t("w.badge.tp")}</span>`
      : tag === "metamask" ? `<span class="badge">${t("w.badge.mm")}</span>`
      : tag === "okx" ? `<span class="badge">${t("w.badge.okx")}</span>` : "";
    const icon = d.info.icon
      ? `<img src="${escapeHtml(d.info.icon)}" alt="" class="wicon" />`
      : '<span class="wicon-ph">◈</span>';
    return `<button class="wallet-choice" data-uuid="${escapeHtml(d.info.uuid)}">
      ${icon}<span class="wname">${escapeHtml(d.info.name)}${badge}</span><span class="wconnect">${t("w.connect")}</span>
    </button>`;
  }).join("");

  host.querySelectorAll(".wallet-choice").forEach((btn) => {
    btn.addEventListener("click", () => {
      const d = walletProviders.get(btn.dataset.uuid) ||
        (btn.dataset.uuid === "__injected__"
          ? { info: { name: t("w.injected") }, provider: window.ethereum } : null);
      closeWalletModal();
      if (d) connectWith(d.provider, d.info.name);
    });
  });
}

async function connectWith(walletProvider, label) {
  try {
    provider = new ethers.BrowserProvider(walletProvider);
    await provider.send("eth_requestAccounts", []);
    signer = await provider.getSigner();
    account = await signer.getAddress();
    setMsg($("walletInfo"), (label ? label + " · " : "") + account.slice(0, 6) + "..." + account.slice(-4), "ok");
    setStat("statWallet", account.slice(0, 6) + "..." + account.slice(-4));
    bindContracts();
  } catch (e) {
    setMsg($("walletInfo"), t("msg.connectfail") + (e.shortMessage || e.message), "err");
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
    if (!res.ok || data.ok === false) throw new Error(data.error || t("msg.fetchfail"));
    if (data.escrow) $("escrowAddr").value = data.escrow;
    if (data.fee) $("feeAddr").value = data.fee;
    if (data.treasury) $("treasuryAddr").value = data.treasury;
    bindContracts();
    setMsg($("configMsg"), t("msg.configloaded", { x: data.chainId }), "ok");
    setStat("statConfig", t("msg.configured"));
  } catch (e) {
    setMsg($("configMsg"), t("msg.fetchfail") + e.message, "err");
  }
}

// ---- ① 创建结算托管 -------------------------------------------------------
async function createDeal() {
  const el = $("orderMsg");
  try {
    if (!signer) return alert(t("alert.connectfirst"));
    bindContracts();
    if (!escrow) return alert(t("alert.noescrow"));

    const seller = $("sellerAddr").value.trim();
    const amountStr = $("amount").value.trim();
    if (!ethers.isAddress(seller)) return alert(t("alert.badaddr"));
    const value = ethers.parseEther(amountStr);
    if (value <= 0n) return alert(t("alert.amountzero"));

    setMsg(el, t("msg.sending"), "muted");
    const tx = await escrow.createDeal(seller, { value });
    setMsg(el, t("msg.txsubmitted") + shortHash(tx.hash), "muted");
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
    setMsg(el, t("msg.created", { x: dealId ?? "?", y: shortHash(tx.hash) }), "ok");
    refreshOrders();
  } catch (e) {
    setMsg(el, t("msg.createfail") + (e.shortMessage || e.message), "err");
  }
}

// ---- ② 链上服务付费 -------------------------------------------------------
async function payFee() {
  const el = $("feeMsg");
  try {
    if (!signer) return alert(t("alert.connectfirst"));
    bindContracts();
    if (!fee) return alert(t("alert.nofee"));

    const service = Number($("service").value);
    const feeWei = await fee.flatFee(service);

    setMsg(el, t("msg.payfee", { x: ethers.formatEther(feeWei) }), "muted");
    const tx = await fee.pay(service, { value: feeWei });
    await tx.wait();
    setMsg(el, t("msg.paid", { x: shortHash(tx.hash) }), "ok");
  } catch (e) {
    setMsg(el, t("msg.payfail") + (e.shortMessage || e.message), "err");
  }
}

// ---- ③ 释放结算款 ---------------------------------------------------------
async function release() {
  const el = $("releaseMsg");
  try {
    if (!signer) return alert(t("alert.connectfirst"));
    bindContracts();
    if (!escrow) return alert(t("alert.noescrow"));

    const dealId = $("dealId").value.trim();
    if (!dealId) return alert(t("alert.nodealid"));

    setMsg(el, t("msg.sending"), "muted");
    const tx = await escrow.release(dealId);
    await tx.wait();
    setMsg(el, t("msg.released", { x: shortHash(tx.hash) }), "ok");
  } catch (e) {
    setMsg(el, t("msg.releasefail") + (e.shortMessage || e.message), "err");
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
    setStat("statOrders", String(list.length) + " " + t("rec.unit")).trim();
    if (!list.length) {
      host.innerHTML = '<p class="muted">' + t("msg.noorders") + '</p>';
      return;
    }
    host.innerHTML = list
      .map((o) => {
        const partyA = o.buyer ? o.buyer.slice(0, 6) + "..." : "-";
        const partyB = o.seller ? o.seller.slice(0, 6) + "..." : "-";
        return `
          <div class="order">
            <div><b>${t("rec.prefix")} #${o.dealId ?? "?"}</b> · ${escapeHtml(o.status || "")}</div>
            <div class="muted">${t("rec.partyA")} ${partyA} → ${t("rec.partyB")} ${partyB}</div>
            <div>${escapeHtml(String(o.amount || ""))} ${escapeHtml(String(o.currency || ""))} <span class="muted">${escapeHtml(String(o.createdAt || ""))}</span></div>
          </div>`;
      })
      .join("");
  } catch (e) {
    host.innerHTML = '<p class="err">' + t("msg.ordersfail") + escapeHtml(e.message) + "</p>";
  }
}

// ---- 初始化 --------------------------------------------------------------
function initServices() {
  const sel = $("service");
  if (!sel) return;
  sel.innerHTML = cfg.services
    .map((s) => `<option value="${s.id}">${escapeHtml(t("svc." + s.id))} (${s.fee} ETH)</option>`)
    .join("");
}

// 应用语言：静态文案 + 动态区块重绘
function applyLanguage() {
  I18N.applyI18n(document);
  initServices();
  // 重载后这些带状态的文案要按当前语言重置
  setMsg($("walletInfo"), account ? account.slice(0, 6) + "..." + account.slice(-4) : t("hdr.notconnected"), account ? "ok" : "muted");
  setStat("statWallet", account ? account.slice(0, 6) + "..." + account.slice(-4) : t("hdr.notconnected"));
  setStat("statConfig", $("escrowAddr").value.trim() ? t("msg.configured") : t("ov.v.config"));
  // 设置页：当前 API 基址（data-i18n-html 已重建 code 节点，重新取引用）
  const ab = $("apiBaseLabel");
  if (ab) ab.textContent = apiBase() ? apiBase() : t("common.sameorigin");
  const descEl = document.querySelector('[data-i18n-html="set.desc"]');
  if (descEl) {
    descEl.innerHTML = I18N.t("set.desc", { base: apiBase() ? apiBase() : t("common.sameorigin") })
      .replace(/`([^`]+)`/g, (_m, code) => "<code>" + escapeHtml(code) + "</code>");
  }
  // 机翻草稿提示：仅阿/法/德显示
  const draft = I18N.isDraft(I18N.getLang());
  const badge = $("draftBadge");
  if (badge) { badge.hidden = !draft; if (draft) badge.textContent = t("i18n.draft"); }
  const footDraft = $("footDraft");
  if (footDraft) footDraft.hidden = !draft;
  // 若钱包弹窗开着，重绘列表
  if ($("walletModal") && !$("walletModal").hidden) renderWalletList();
}

function loadMine() {
  const el = $("mineNotes");
  if (!el) return;
  try { el.value = localStorage.getItem("mizan.mine.notes") || ""; } catch (_) {}
  $("mineMsg").textContent = "";
}
function saveMine() {
  const el = $("mineNotes");
  if (!el) return;
  try {
    localStorage.setItem("mizan.mine.notes", el.value || "");
    setMsg($("mineMsg"), "已保存到你的浏览器本地，平台不可见", "ok");
  } catch (e) {
    setMsg($("mineMsg"), "保存失败：" + e.message, "err");
  }
}
function clearMine() {
  const el = $("mineNotes");
  if (!el) return;
  el.value = "";
  try { localStorage.removeItem("mizan.mine.notes"); } catch (_) {}
  setMsg($("mineMsg"), "已清空本地内容", "ok");
}

function bindLangSwitchers() {
  document.querySelectorAll("[data-lang-select]").forEach((sel) => {
    sel.value = I18N.getLang();
    sel.addEventListener("change", (e) => I18N.setLang(e.target.value));
  });
  document.querySelectorAll(".lang-chip").forEach((btn) => {
    btn.addEventListener("click", () => I18N.setLang(btn.dataset.lang));
  });
  window.addEventListener("mizan:langchange", applyLanguage);
}

window.addEventListener("DOMContentLoaded", () => {
  bindLangSwitchers();
  applyLanguage();
  initRouter();
  $("connectBtn").addEventListener("click", openWalletModal);
  $("closeWalletModal").addEventListener("click", closeWalletModal);
  $("walletModal").addEventListener("click", (e) => { if (e.target === $("walletModal")) closeWalletModal(); });
  requestWallets();
  setTimeout(requestWallets, 500); // 部分钱包延迟 announce，补一次
  $("loadConfigBtn").addEventListener("click", loadConfig);
  $("createDealBtn").addEventListener("click", createDeal);
  $("payFeeBtn").addEventListener("click", payFee);
  $("releaseBtn").addEventListener("click", release);
  $("refreshOrdersBtn").addEventListener("click", refreshOrders);
  $("mineSaveBtn").addEventListener("click", saveMine);
  $("mineClearBtn").addEventListener("click", clearMine);
  loadMine();
  refreshOrders();
});
