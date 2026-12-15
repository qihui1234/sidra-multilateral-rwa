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
let activeWalletProvider = null; // 用户选中的钱包 provider（EIP-6963 / injected）
let readProvider = null;         // 无钱包时的只读 RPC provider
let currentChainId = null;
let lastDeal = null;
let countdownTimer = null;
const pendingButtons = new Set(); // 防重复提交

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
  // 只有自己拼出的区块浏览器链接走 innerHTML；其余一律 textContent，杜绝注入
  if (typeof text === "string" && text.indexOf("<a ") >= 0) el.innerHTML = text;
  else el.textContent = text;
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

function nativeSymbol() { return cfg.network.currencySymbol || "SDA"; }

function txUrl(hash) {
  return hash ? cfg.network.explorer.replace(/\/$/, "") + "/tx/" + hash : "";
}

function txLink(hash) {
  if (!hash) return "";
  return '<a href="' + escapeHtml(txUrl(hash)) + '" target="_blank" rel="noopener">' + escapeHtml(shortHash(hash)) + "</a>";
}

// 防重复提交：交易未确认前锁住按钮，避免连点产生多笔链上交易
function withLock(btn, task) {
  if (!btn || pendingButtons.has(btn)) return;
  pendingButtons.add(btn);
  btn.disabled = true;
  const prev = btn.textContent;
  try {
    Promise.resolve(task()).finally(() => {
      pendingButtons.delete(btn);
      btn.disabled = false;
      btn.textContent = prev;
    });
  } catch (e) {
    pendingButtons.delete(btn);
    btn.disabled = false;
    btn.textContent = prev;
  }
}

function writeHeaders() {
  const token = sessionStorage.getItem("mizan.writeToken") || "";
  return token ? { "Content-Type": "application/json", "Authorization": "Bearer " + token }
               : { "Content-Type": "application/json" };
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

function updateWalletUi(label) {
  const short = account ? account.slice(0, 6) + "..." + account.slice(-4) : "";
  setMsg($("walletInfo"), account ? (label ? label + " · " : "") + short : t("hdr.notconnected"), account ? "ok" : "muted");
  setStat("statWallet", short || t("hdr.notconnected"));
  const d = $("disconnectBtn");
  if (d) d.hidden = !account;
  const only = $("onlyMineOrder");
  if (only) only.disabled = !account; // 未连接钱包时无法按地址过滤
}

async function connectWith(walletProvider, label) {
  try {
    if (!window.ethers) throw new Error(t("err.libload"));
    activeWalletProvider = walletProvider;
    provider = new ethers.BrowserProvider(walletProvider);
    await provider.send("eth_requestAccounts", []);
    signer = await provider.getSigner();
    account = await signer.getAddress();
    updateWalletUi(label);
    bindContracts();
    subscribeWalletEvents(walletProvider);
    await checkNetwork();
  } catch (e) {
    setMsg($("walletInfo"), t("msg.connectfail") + (e.shortMessage || e.message), "err");
  }
}

function subscribeWalletEvents(p) {
  if (!p || !p.on) return;
  try {
    p.on("accountsChanged", onAccountsChanged);
    p.on("chainChanged", onChainChanged);
    p.on("disconnect", onWalletDisconnect);
  } catch (_) { /* 部分钱包不支持 removeListener，忽略 */ }
}

async function onAccountsChanged(accounts) {
  if (!accounts || !accounts.length) return disconnectWallet();
  account = accounts[0];
  provider = activeWalletProvider ? new ethers.BrowserProvider(activeWalletProvider) : provider;
  signer = provider ? await provider.getSigner() : null;
  updateWalletUi();
  bindContracts();
  await checkNetwork();
  refreshOrders();
}

async function onChainChanged() {
  if (activeWalletProvider) {
    provider = new ethers.BrowserProvider(activeWalletProvider);
    signer = account ? await provider.getSigner() : null;
  }
  bindContracts();
  await checkNetwork();
}

function onWalletDisconnect() { disconnectWallet(); }

function disconnectWallet() {
  try {
    if (activeWalletProvider && activeWalletProvider.removeListener) {
      activeWalletProvider.removeListener("accountsChanged", onAccountsChanged);
      activeWalletProvider.removeListener("chainChanged", onChainChanged);
      activeWalletProvider.removeListener("disconnect", onWalletDisconnect);
    }
  } catch (_) {}
  provider = null; signer = null; account = null; activeWalletProvider = null;
  bindContracts();
  updateWalletUi();
  if ($("netBanner")) $("netBanner").hidden = true;
  refreshOrders();
}

// 网络守卫：连接后校验 chainId，不符则给出切链入口
function renderNetInfo(chainId) {
  const box = $("netInfo");
  if (!box) return;
  const rows = [
    ["net.f.name", cfg.network.name],
    ["net.f.chainid", cfg.network.chainId],
    ["net.f.current", chainId == null ? "-" : chainId],
    ["net.f.rpc", cfg.network.rpcUrl],
    ["net.f.symbol", cfg.network.currencySymbol],
    ["net.f.explorer", cfg.network.explorer],
  ];
  box.innerHTML = rows.map(([k, v]) => '<div class="kv"><span>' + t(k) + "</span><b>" + escapeHtml(String(v)) + "</b></div>").join("");
  box.hidden = false;
}

async function checkNetwork() {
  const banner = $("netBanner");
  if (!banner) return;
  renderNetInfo(currentChainId);
  if (!provider || !window.ethers) { banner.hidden = true; return; }
  try {
    const net = await provider.getNetwork();
    currentChainId = Number(net.chainId);
    renderNetInfo(currentChainId);
    if (currentChainId !== Number(cfg.network.chainId)) {
      banner.hidden = false;
      banner.textContent = t("net.warn", { x: currentChainId, y: cfg.network.chainId });
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "ghost";
      btn.textContent = t("net.switch");
      btn.addEventListener("click", switchNetwork);
      banner.appendChild(btn);
    } else {
      banner.hidden = true;
    }
  } catch (_) {
    banner.hidden = true;
  }
}

async function switchNetwork() {
  const p = activeWalletProvider;
  const msg = $("netMsg");
  if (!p || !p.request) return alert(t("alert.connectfirst"));
  const chainIdHex = cfg.network.chainIdHex;
  try {
    await p.request({ method: "wallet_switchEthereumChain", params: [{ chainId: chainIdHex }] });
    setMsg(msg, t("net.switched"), "ok");
    await checkNetwork();
  } catch (e) {
    if (e && e.code === 4902) {
      try {
        await p.request({ method: "wallet_addEthereumChain", params: [{
          chainId: chainIdHex,
          chainName: cfg.network.name,
          rpcUrls: [cfg.network.rpcUrl],
          nativeCurrency: { name: cfg.network.currencyName, symbol: cfg.network.currencySymbol, decimals: cfg.network.decimals },
          blockExplorerUrls: [cfg.network.explorer],
        }] });
        setMsg(msg, t("net.added"), "ok");
        await checkNetwork();
      } catch (e2) {
        setMsg(msg, t("net.fail") + (e2.shortMessage || e2.message), "err");
      }
    } else {
      setMsg(msg, t("net.fail") + (e.shortMessage || e.message), "err");
    }
  }
}

// 无钱包时的只读 provider，用于查订单/存证/争议
function ensureReadProvider() {
  if (provider) return provider;
  if (!window.ethers || !ethers.JsonRpcProvider || !cfg.network.rpcUrl) return null;
  if (!readProvider) {
    try {
      readProvider = new ethers.JsonRpcProvider(cfg.network.rpcUrl, { chainId: cfg.network.chainId, name: cfg.network.name });
    } catch (_) {}
  }
  return readProvider;
}

function bindContracts() {
  if (!window.ethers) return;
  const escrowAddr = $("escrowAddr").value.trim();
  const feeAddr = $("feeAddr").value.trim();
  const rwaAddr = $("rwaAddr") ? $("rwaAddr").value.trim() : "";
  const runner = signer || ensureReadProvider();
  escrow = escrowAddr && runner ? new ethers.Contract(escrowAddr, cfg.escrowAbi, runner) : null;
  fee = feeAddr && runner ? new ethers.Contract(feeAddr, cfg.feeAbi, runner) : null;
  rwa = rwaAddr && runner ? new ethers.Contract(rwaAddr, cfg.rwaAbi, runner) : null;
}

// ---- 配置 ----------------------------------------------------------------
async function loadConfig() {
  try {
    const res = await fetch(apiBase() + "/api/config");
    const data = await res.json();
    if (!res.ok || data.ok === false) throw new Error(data.error || t("msg.fetchfail"));
    if (data.escrow) $("escrowAddr").value = data.escrow;
    if (data.fee) $("feeAddr").value = data.fee;
    if (data.rwa && $("rwaAddr")) $("rwaAddr").value = data.rwa;
    if (data.treasury) $("treasuryAddr").value = data.treasury;
    bindContracts();
    if (String(data.chainId) !== String(cfg.network.chainId)) {
      setMsg($("configMsg"), t("msg.localdeploy", { x: data.chainId, y: cfg.network.chainId }), "err");
      setStat("statConfig", t("msg.localdeploy.short"));
    } else {
      setMsg($("configMsg"), t("msg.configloaded", { x: data.chainId }), "ok");
      setStat("statConfig", t("msg.configured"));
    }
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

    await postOrder({ kind: "settlement", seller, buyer: account, amount: amountStr, currency: nativeSymbol(), txHash: tx.hash, dealId });
    setMsg(el, t("msg.created", { x: dealId ?? "?", y: shortHash(tx.hash) }) + " " + txLink(tx.hash), "ok");
    refreshOrders();
  } catch (e) {
    setMsg(el, t("msg.createfail") + (e.shortMessage || e.message), "err");
  }
}

// ---- ② 链上服务费预存 -----------------------------------------------------
async function payFee() {
  const el = $("feeMsg");
  try {
    if (!signer) return alert(t("alert.connectfirst"));
    bindContracts();
    if (!fee) return alert(t("alert.nofee"));

    const service = Number($("service").value);
    const feeWei = await fee.flatFee(service);

    setMsg(el, t("msg.payfee", { x: ethers.formatEther(feeWei), y: nativeSymbol() }), "muted");
    const tx = await fee.pay(service, { value: feeWei });
    const rcpt = await tx.wait();

    // receiptId 是链上凭据，凭它查询交付状态或在超时后退款
    let receiptId = "";
    for (const log of rcpt.logs || []) {
      try {
        const parsed = fee.interface.parseLog(log);
        if (parsed && parsed.name === "ServiceFeeReserved") {
          receiptId = parsed.args.receiptId.toString();
          break;
        }
      } catch (_) { /* 非本合约事件，跳过 */ }
    }

    await postOrder({ kind: "fee", seller: account, buyer: account, service, amount: ethers.formatEther(feeWei), currency: nativeSymbol(), txHash: tx.hash, receiptId });
    setMsg(el, t("msg.paid", { id: receiptId || "?", x: shortHash(tx.hash) }) + " " + txLink(tx.hash), "ok");
    if (receiptId) $("feeReceiptId").value = receiptId;
    refreshOrders();
  } catch (e) {
    setMsg(el, t("msg.payfail") + (e.shortMessage || e.message), "err");
  }
}

const FEE_RECEIPT_STATES = ["AwaitingDelivery", "Delivered", "Settled", "Refunded", "Disputed"];

async function queryFeeReceipt() {
  const el = $("receiptMsg");
  try {
    if (!signer) return alert(t("alert.connectfirst"));
    bindContracts();
    if (!fee) return alert(t("alert.nofee"));
    const raw = $("feeReceiptId").value.trim();
    if (!raw || BigInt(raw) <= 0n) return setMsg(el, t("msg.noid"), "err");
    const r = await fee.getReceipt(BigInt(raw));
    const state = FEE_RECEIPT_STATES[Number(r.state)] || "?";
    setMsg(el, t("msg.receiptstate", { id: raw, s: state, a: ethers.formatEther(r.amount), c: nativeSymbol() }), "muted");
  } catch (e) {
    setMsg(el, t("msg.queryfail") + (e.shortMessage || e.message), "err");
  }
}

async function refundFeeReceipt() {
  const el = $("receiptMsg");
  try {
    if (!signer) return alert(t("alert.connectfirst"));
    bindContracts();
    if (!fee) return alert(t("alert.nofee"));
    const raw = $("feeReceiptId").value.trim();
    if (!raw || BigInt(raw) <= 0n) return setMsg(el, t("msg.noid"), "err");
    const tx = await fee.refundIfUndelivered(BigInt(raw));
    await tx.wait();
    setMsg(el, t("msg.refundok", { x: shortHash(tx.hash) }) + " " + txLink(tx.hash), "ok");
    await queryFeeReceipt();
  } catch (e) {
    setMsg(el, t("msg.refundfail") + (e.shortMessage || e.message), "err");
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
    await patchOrderByDealId(dealId, { status: "released", txHash: tx.hash });
    setMsg(el, t("msg.released", { x: shortHash(tx.hash) }) + " " + txLink(tx.hash), "ok");
    refreshOrders();
  } catch (e) {
    setMsg(el, t("msg.releasefail") + (e.shortMessage || e.message), "err");
  }
}

// ---- 信任存证：链上哈希铸造与查询 ----------------------------------------
async function loadRwa() {
  try {
    const res = await fetch(apiBase() + "/api/config");
    const data = await res.json();
    if (!res.ok || data.ok === false) throw new Error(data.error || t("msg.fetchfail"));
    if (!data.rwa) throw new Error(t("att.noaddr"));
    $("rwaAddr").value = data.rwa;
    bindContracts();
    setMsg($("rwaMsg"), t("att.loaded"), "ok");
  } catch (e) {
    setMsg($("rwaMsg"), t("msg.fetchfail") + e.message, "err");
  }
}

async function mintBatch() {
  const el = $("mintMsg");
  try {
    if (!signer) return alert(t("alert.connectfirst"));
    bindContracts();
    if (!rwa) return alert(t("alert.norwa"));
    const hash = $("inspectHash").value.trim();
    if (!/^0x[0-9a-fA-F]{64}$/.test(hash)) return alert(t("alert.badhash"));

    // 权限预判：没有 MINTER_ROLE 直接给出明确提示，不让用户盲签
    const role = await rwa.MINTER_ROLE();
    const allowed = await rwa.hasRole(role, account);
    if (!allowed) return setMsg(el, t("att.nominter"), "err");

    setMsg(el, t("msg.sending"), "muted");
    const tx = await rwa.mintBatch(hash);
    setMsg(el, t("msg.txsubmitted") + shortHash(tx.hash), "muted");
    const receipt = await tx.wait();
    let batchId = null;
    for (const lg of receipt.logs) {
      try {
        const parsed = rwa.interface.parseLog(lg);
        if (parsed && parsed.name === "BatchMinted") {
          batchId = parsed.args.batchId.toString();
          break;
        }
      } catch (_) { /* 非本合约日志，忽略 */ }
    }
    setMsg(el, t("att.minted", { x: batchId ?? "?" }) + " " + txLink(tx.hash), "ok");
    if (batchId) $("batchId").value = batchId;
  } catch (e) {
    setMsg(el, t("att.mintfail") + (e.shortMessage || e.message), "err");
  }
}

async function queryBatch() {
  const el = $("batchMsg");
  const box = $("batchResult");
  box.hidden = true;
  try {
    bindContracts();
    if (!rwa) return alert(t("alert.norwa"));
    const id = $("batchId").value.trim();
    if (!id || !/^\d+$/.test(id)) return alert(t("alert.noid"));
    const b = await rwa.getBatch(id);
    const owner = await rwa.ownerOfBatch(id);
    box.innerHTML = [
      ["att.f.batchid", id],
      ["att.f.hash", b.inspectionHash],
      ["att.f.producer", b.producer],
      ["att.f.owner", owner],
      ["att.f.created", new Date(Number(b.createdAt) * 1000).toLocaleString()],
    ].map(([k, v]) => '<div class="kv"><span>' + t(k) + "</span><b>" + escapeHtml(String(v)) + "</b></div>").join("");
    box.hidden = false;
    setMsg(el, t("att.queried"), "ok");
  } catch (e) {
    setMsg(el, t("att.queryfail") + (e.shortMessage || e.message), "err");
  }
}

// ---- 争议与仲裁：链上状态查询与操作 --------------------------------------
function dealState(b) {
  if (!b.exists) return t("disp.st.none");
  if (b.refunded) return t("disp.st.refunded");
  if (b.released) return t("disp.st.released");
  if (b.disputed) return t("disp.st.disputed");
  return t("disp.st.pending");
}

// 超时退款倒计时：查询到待处理且带 timeoutAt 的托管后逐秒刷新
function startCountdown(d) {
  if (countdownTimer) { clearInterval(countdownTimer); countdownTimer = null; }
  const el = $("dealCountdown");
  if (!el) return;
  if (!d.exists || d.released || d.refunded || !d.timeoutAt || d.timeoutAt <= 0n) {
    el.textContent = "-";
    return;
  }
  const tick = () => {
    const left = Number(d.timeoutAt) - Math.floor(Date.now() / 1000);
    if (left <= 0) {
      el.textContent = t("disp.timeout.due");
      if (countdownTimer) { clearInterval(countdownTimer); countdownTimer = null; }
    } else {
      const h = Math.floor(left / 3600);
      const m = Math.floor((left % 3600) / 60);
      const s = left % 60;
      const pad = (n) => String(n).padStart(2, "0");
      el.textContent = t("disp.timeout.left", { x: pad(h) + ":" + pad(m) + ":" + pad(s) });
    }
  };
  tick();
  countdownTimer = setInterval(tick, 1000);
}

async function queryDeal() {
  const el = $("qDealMsg");
  const box = $("dealResult");
  box.hidden = true;
  try {
    bindContracts();
    if (!escrow) return alert(t("alert.noescrow"));
    const id = $("qDealId").value.trim();
    if (!id || !/^\d+$/.test(id)) return alert(t("alert.noid"));
    const d = await escrow.getDeal(id);
    lastDeal = d;
    box.innerHTML = [
      ["disp.f.id", id],
      ["disp.f.state", dealState(d)],
      ["disp.f.buyer", d.buyer],
      ["disp.f.seller", d.seller],
      ["st.amount", ethers.formatEther(d.amount) + " " + nativeSymbol()],
      ["disp.f.timeout", d.timeoutAt > 0n ? new Date(Number(d.timeoutAt) * 1000).toLocaleString() : "-"],
      ["disp.f.countdown", ""],
    ].map(([k, v]) => '<div class="kv"><span>' + t(k) + '</span><b id="dealCountdown">' + escapeHtml(String(v)) + "</b></div>").join("");
    box.hidden = false;
    startCountdown(d);
    setMsg(el, t("disp.queried"), "ok");
  } catch (e) {
    setMsg(el, t("disp.queryfail") + (e.shortMessage || e.message), "err");
  }
}

async function escrowAction(kind) {
  const el = $("dispMsg");
  try {
    if (!signer) return alert(t("alert.connectfirst"));
    bindContracts();
    if (!escrow) return alert(t("alert.noescrow"));
    const id = $("actDealId").value.trim();
    if (!id || !/^\d+$/.test(id)) return alert(t("alert.noid"));

    if (kind === "arbitrate") {
      const role = await escrow.ARBITRATOR_ROLE();
      const allowed = await escrow.hasRole(role, account);
      if (!allowed) return setMsg(el, t("disp.noarb"), "err");
    }

    let tx;
    if (kind === "dispute") tx = await escrow.dispute(id);
    else if (kind === "arbitrate") tx = await escrow.arbitrate(id, $("award").value === "true");
    else tx = await escrow.timeoutRefund(id);

    setMsg(el, t("msg.txsubmitted") + shortHash(tx.hash), "muted");
    await tx.wait();
    const status = kind === "dispute" ? "disputed"
      : kind === "arbitrate" ? ($("award").value === "true" ? "refunded" : "released")
      : "refunded";
    await patchOrderByDealId(id, { status, txHash: tx.hash });
    setMsg(el, t("disp.done", { x: shortHash(tx.hash) }) + " " + txLink(tx.hash), "ok");
    $("qDealId").value = id;
    queryDeal();
    refreshOrders();
  } catch (e) {
    setMsg(el, t("disp.fail") + (e.shortMessage || e.message), "err");
  }
}

// ---- 结算记录（链下索引） -------------------------------------------------
async function postOrder(payload) {
  try {
    const res = await fetch(apiBase() + "/api/orders", {
      method: "POST",
      headers: writeHeaders(),
      body: JSON.stringify(payload),
    });
    if (!res.ok) {
      const d = await res.json().catch(() => ({}));
      setMsg($("orderMsg"), t("msg.orderindexfail") + (d.error || res.status), "err");
    }
  } catch (_) { /* 记账失败不阻断链上交易 */ }
}

// 链上动作完成后按 dealId 回写链下索引；权威状态仍以链上为准
async function patchOrderByDealId(dealId, patch) {
  try {
    const res = await fetch(apiBase() + "/api/orders");
    const data = await res.json();
    const rec = (data.orders || []).find((o) => String(o.dealId) === String(dealId) && o.kind !== "fee");
    if (!rec) return;
    await fetch(apiBase() + "/api/orders/" + encodeURIComponent(rec.id), {
      method: "PATCH",
      headers: writeHeaders(),
      body: JSON.stringify(patch),
    });
  } catch (_) { /* 索引失败不阻断链上结果 */ }
}

function statusText(s) {
  const v = t("rec.st." + s);
  return v.indexOf("[") === 0 ? s : v;
}

async function refreshOrders() {
  const host = $("orders");
  try {
    const res = await fetch(apiBase() + "/api/orders");
    const data = await res.json();
    let list = data.orders || [];
    const onlyMine = $("onlyMineOrder") && $("onlyMineOrder").checked;
    if (onlyMine && account) {
      const me = account.toLowerCase();
      list = list.filter((o) =>
        (o.buyer && o.buyer.toLowerCase() === me) || (o.seller && o.seller.toLowerCase() === me));
    }
    setStat("statOrders", String(list.length) + " " + t("rec.unit"));
    if (!list.length) {
      host.innerHTML = '<p class="muted">' + t("msg.noorders") + '</p>';
      return;
    }
    host.innerHTML = list
      .map((o) => {
        const isFee = o.kind === "fee";
        const label = isFee ? t("rec.fee") + " #" + shortHash(o.txHash) : t("rec.prefix") + " #" + (o.dealId ?? "?");
        const partyA = o.buyer ? o.buyer.slice(0, 6) + "..." : "-";
        const partyB = o.seller ? o.seller.slice(0, 6) + "..." : "-";
        return `
          <div class="order">
            <div><b>${escapeHtml(label)}</b> · ${escapeHtml(statusText(o.status || "created"))}</div>
            <div class="muted">${t("rec.partyA")} ${partyA} → ${t("rec.partyB")} ${partyB}</div>
            <div>${escapeHtml(String(o.amount || ""))} ${escapeHtml(String(o.currency || nativeSymbol()))} <span class="muted">${escapeHtml(String(o.createdAt || ""))}</span></div>
            <div class="muted">${t("rec.tx")} ${txLink(o.txHash) || "-"}${o.lastError ? " · " + escapeHtml(String(o.lastError)) : ""}</div>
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
    .map((s) => `<option value="${s.id}">${escapeHtml(t("svc." + s.id))} (${s.fee} ${nativeSymbol()})</option>`)
    .join("");
}

// 应用语言：静态文案 + 动态区块重绘
function applyLanguage() {
  I18N.applyI18n(document);
  initServices();
  // 重载后这些带状态的文案要按当前语言重置
  updateWalletUi();
  setStat("statConfig", $("escrowAddr").value.trim() ? t("msg.configured") : t("ov.v.config"));
  renderNetInfo(currentChainId);
  if (countdownTimer && lastDeal) startCountdown(lastDeal);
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
    setMsg($("mineMsg"), t("mine.saved"), "ok");
  } catch (e) {
    setMsg($("mineMsg"), t("mine.savefail") + e.message, "err");
  }
}
function clearMine() {
  const el = $("mineNotes");
  if (!el) return;
  el.value = "";
  try { localStorage.removeItem("mizan.mine.notes"); } catch (_) {}
  setMsg($("mineMsg"), t("mine.cleared"), "ok");
}

// 本地文件哈希：不上传文件，浏览器内算 SHA-256 后填入检验哈希输入框
async function hashFile() {
  const el = $("hashFileMsg");
  const f = $("hashFile").files && $("hashFile").files[0];
  if (!f) return alert(t("att.hashfile.nofile"));
  if (!window.crypto || !crypto.subtle) return setMsg(el, t("att.hashfile.nosubtle"), "err");
  try {
    setMsg(el, t("msg.sending"), "muted");
    const buf = await f.arrayBuffer();
    const digest = await crypto.subtle.digest("SHA-256", buf);
    const hex = "0x" + Array.from(new Uint8Array(digest)).map((b) => b.toString(16).padStart(2, "0")).join("");
    $("inspectHash").value = hex;
    setMsg(el, t("att.hashfile.done", { x: f.name }), "ok");
  } catch (e) {
    setMsg(el, t("att.hashfile.fail") + (e.message || e), "err");
  }
}

function applyTheme() {
  const v = localStorage.getItem("mizan.theme") || "dark";
  const prefersDark = !window.matchMedia || window.matchMedia("(prefers-color-scheme: dark)").matches;
  document.documentElement.dataset.theme = v === "system" ? (prefersDark ? "dark" : "light") : v;
  if ($("themeSelect")) $("themeSelect").value = v;
}

function setTheme(v) {
  try { localStorage.setItem("mizan.theme", v); } catch (_) {}
  applyTheme();
}

function saveWriteToken() {
  const v = $("writeTokenInput").value.trim();
  try {
    if (v) sessionStorage.setItem("mizan.writeToken", v);
    else sessionStorage.removeItem("mizan.writeToken");
    setMsg($("writeTokenMsg"), t("set.token.saved"), "ok");
  } catch (e) {
    setMsg($("writeTokenMsg"), t("mine.savefail") + e.message, "err");
  }
}

function showLibError() {
  const el = $("libError");
  if (!el) return;
  if (window.__mizanLibError || !window.ethers) {
    el.hidden = false;
    el.textContent = t("err.libload");
  }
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
  applyTheme();
  applyLanguage();
  initRouter();
  showLibError();
  $("connectBtn").addEventListener("click", openWalletModal);
  $("closeWalletModal").addEventListener("click", closeWalletModal);
  $("walletModal").addEventListener("click", (e) => { if (e.target === $("walletModal")) closeWalletModal(); });
  $("disconnectBtn").addEventListener("click", disconnectWallet);
  $("netSwitchBtn").addEventListener("click", switchNetwork);
  $("hashFileBtn").addEventListener("click", hashFile);
  $("themeSelect").addEventListener("change", (e) => setTheme(e.target.value));
  $("writeTokenBtn").addEventListener("click", saveWriteToken);
  $("onlyMineOrder").addEventListener("change", refreshOrders);
  requestWallets();
  setTimeout(requestWallets, 500); // 部分钱包延迟 announce，补一次
  $("loadConfigBtn").addEventListener("click", loadConfig);
  $("createDealBtn").addEventListener("click", () => withLock($("createDealBtn"), createDeal));
  $("payFeeBtn").addEventListener("click", () => withLock($("payFeeBtn"), payFee));
  $("queryReceiptBtn").addEventListener("click", () => withLock($("queryReceiptBtn"), queryFeeReceipt));
  $("refundReceiptBtn").addEventListener("click", () => withLock($("refundReceiptBtn"), refundFeeReceipt));
  $("releaseBtn").addEventListener("click", () => withLock($("releaseBtn"), release));
  $("refreshOrdersBtn").addEventListener("click", refreshOrders);
  $("loadRwaBtn").addEventListener("click", loadRwa);
  $("mintBatchBtn").addEventListener("click", () => withLock($("mintBatchBtn"), mintBatch));
  $("queryBatchBtn").addEventListener("click", queryBatch);
  $("queryDealBtn").addEventListener("click", queryDeal);
  $("raiseDisputeBtn").addEventListener("click", () => withLock($("raiseDisputeBtn"), () => escrowAction("dispute")));
  $("arbitrateBtn").addEventListener("click", () => withLock($("arbitrateBtn"), () => escrowAction("arbitrate")));
  $("timeoutRefundBtn").addEventListener("click", () => withLock($("timeoutRefundBtn"), () => escrowAction("timeoutRefund")));
  $("mineSaveBtn").addEventListener("click", saveMine);
  $("mineClearBtn").addEventListener("click", clearMine);
  loadMine();
  loadConfig(); // 自动拉取部署地址，查询不再依赖手动点按钮
  renderNetInfo(currentChainId);
  refreshOrders();
});
