/**
 * 前端静态检查（零依赖，Node 原生）：
 *   1. app/*.js 语法检查
 *   2. i18n 五语种键集合完全一致
 *   3. index.html 的 data-i18n / data-i18n-html / data-i18n-title / data-i18n-aria /
 *      data-i18n-placeholder / data-i18n-attr 引用的键在中文（基准）字典里存在
 *   4. app.js 里 $("id") 引用的 DOM 节点在 index.html 中存在
 *
 * 用法：node scripts/check-frontend.js
 * 退出码：0 全通过；1 有错误。
 */
"use strict";
const fs = require("fs");
const path = require("path");
const vm = require("vm");

const ROOT = path.join(__dirname, "..");
const APP = path.join(ROOT, "app");
const LANGS = ["zh", "en", "ar", "fr", "de"];
let errors = 0;
const fail = (msg) => { console.error("  ✗ " + msg); errors++; };
const ok = (msg) => console.log("  ✓ " + msg);

// ---- 1. 语法检查 ---------------------------------------------------------
console.log("[1/4] JS syntax");
for (const f of ["config.js", "i18n.js", "app.js", "sw.js"]) {
  const p = path.join(APP, f);
  try {
    new vm.Script(fs.readFileSync(p, "utf8"), { filename: f });
    ok(f + " syntax");
  } catch (e) {
    fail(f + " syntax: " + e.message);
  }
}

// ---- 2. i18n 五语种键一致性 ---------------------------------------------
// 用模拟 DOM 在 vm 里加载 i18n.js，直接读 MIZAN_I18N.t 的解析结果。
console.log("[2/4] i18n key parity");
const fakeEl = { setAttribute() {}, getAttribute() { return null; }, textContent: "", content: "", innerHTML: "" };
const ctx = {
  console,
  localStorage: { getItem() { return null; }, setItem() {} },
  location: { search: "" },
  document: {
    documentElement: fakeEl, title: "", body: fakeEl,
    querySelector() { return fakeEl; }, querySelectorAll() { return []; },
    getElementsByTagName() { return []; },
    addEventListener() {}, readyState: "complete",
  },
};
ctx.window = ctx;
try {
  vm.createContext(ctx);
  vm.runInContext(fs.readFileSync(path.join(APP, "i18n.js"), "utf8"), ctx);
  const I = ctx.MIZAN_I18N;
  if (!I) throw new Error("MIZAN_I18N not exposed");

  // 收集各语种解析出的键：以 [key] 回退判定缺失
  const probeKeys = new Set();
  const collect = (html) => {
    const re = /data-i18n(?:-html|-title|-aria|-placeholder|-attr)?="([^"]+)"/g;
    let m;
    while ((m = re.exec(html))) probeKeys.add(m[1]);
  };
  collect(fs.readFileSync(path.join(APP, "index.html"), "utf8"));

  const sets = {};
  for (const lg of LANGS) {
    I.setLang(lg);
    const s = new Set();
    for (const k of probeKeys) {
      const v = I.t(k);
      if (v !== "[" + k + "]") s.add(k);
    }
    sets[lg] = s;
  }
  const base = sets.zh;
  for (const lg of LANGS) {
    const miss = [...base].filter((k) => !sets[lg].has(k));
    if (miss.length) fail(lg + " missing " + miss.length + " keys: " + miss.slice(0, 8).join(", "));
    else ok(lg + " has all " + base.size + " referenced keys");
  }
} catch (e) {
  fail("i18n load/check failed: " + e.message);
}

// ---- 3. HTML 引用的键存在 ------------------------------------------------
console.log("[3/4] HTML i18n references");
const html = fs.readFileSync(path.join(APP, "index.html"), "utf8");
const rawKeys = new Set();
const re = /data-i18n(?:-html|-title|-aria|-placeholder|-attr)?="([^"]+)"/g;
let m;
while ((m = re.exec(html))) rawKeys.add(m[1]);
// 动态引用（app.js 内 t("...")）也纳入基准检查
const js = fs.readFileSync(path.join(APP, "app.js"), "utf8");
const re2 = /\bt\(\s*"([a-zA-Z0-9_.-]+)"/g;
while ((m = re2.exec(js))) rawKeys.add(m[1]);

try {
  vm.createContext(ctx);
  vm.runInContext(fs.readFileSync(path.join(APP, "i18n.js"), "utf8"), ctx);
  ctx.MIZAN_I18N.setLang("zh");
  const missing = [...rawKeys].filter((k) => ctx.MIZAN_I18N.t(k) === "[" + k + "]");
  if (missing.length) fail("undefined keys (" + missing.length + "): " + missing.slice(0, 12).join(", "));
  else ok("all " + rawKeys.size + " referenced keys resolve in zh");
} catch (e) {
  fail("reference check failed: " + e.message);
}

// ---- 4. DOM id 引用完整性 ------------------------------------------------
console.log("[4/4] DOM id references");
const htmlIds = new Set([...html.matchAll(/\bid="([^"]+)"/g)].map((x) => x[1]));
const jsIds = new Set([...js.matchAll(/\$\(\s*"([^"]+)"\s*\)/g)].map((x) => x[1]));
// dealCountdown 由查询结果动态生成，不在静态 HTML 中
const DYNAMIC_IDS = new Set(["dealCountdown"]);
const missingIds = [...jsIds].filter((id) => !htmlIds.has(id) && !DYNAMIC_IDS.has(id));
if (missingIds.length) fail("missing DOM ids: " + missingIds.join(", "));
else ok("all " + jsIds.size + " referenced DOM ids exist");

console.log("");
if (errors) {
  console.error("FAILED: " + errors + " error(s)");
  process.exit(1);
} else {
  console.log("PASS: frontend static checks");
}
