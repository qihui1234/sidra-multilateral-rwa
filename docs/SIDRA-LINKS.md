# 希德拉官方网址清单 / Sidra Official Links

> **用途**：本仓库涉及希德拉（Sidra Chain）的所有官方入口，统一以本文件为准，避免各处零散记录不一致。
> **实测日期**：2026-12-15。全部条目经 HTTP 状态码 + 页面标题 / `canonical` 双重确认，非转述。
> **原则**：本项目**只使用最标准的官方入口**。备用端点实测可用但项目不采用，不进 `app/config.js`，仅在第 5.3 节备注留存。

---

## 1. 官方主域名 `sidrachain.com`

规范域名是 `sidrachain.com`（**带 i**），项目内配置的链上入口与浏览器均取自此域名。

| 用途 | 网址 | 说明 |
|---|---|---|
| 官网 | `https://www.sidrachain.com` | 规范入口；`canonical` 指向自身 |
| 区块浏览器 | `https://ledger.sidrachain.com` | **项目在用**（`app/config.js` → `network.explorer`） |
| 公共 RPC | `https://node.sidrachain.com` | **项目在用**（`app/config.js` → `network.rpcUrl`） |
| 官方支持 | `https://support.sidrachain.com` | 工单与支持入口；**官网导航中唯一的外链** |
| DEX / SidraSwap | `https://dex.sidrachain.com` | 官方 DEX |

**官网栏目路由**（实测 200）：`/explore`、`/swap`、`/dex`、`/wallet`、`/ar`。

> ⚠️ **官网 `/docs` 目前不可用**：该路径存在 `301 ↔ 308` 重定向死循环（`/docs` ⇄ `/docs/`），跟随跳转最终超时；`docs.sidrachain.com` 独立域名亦无响应。官网导航当前只外链 `support.sidrachain.com`，**没有可用的独立文档站**。查证链参数等细节时，以**本仓库 `app/config.js` 的注释来源**（ChainList / chainid.network / SidraChain-Node 官方 GitHub，2026-12-12 查证）与官方支持渠道为准，**不要对外引用一个跳不通的文档地址**。

---

## 2. 官方生态服务（独立域名）

| 用途 | 网址 | 说明 |
|---|---|---|
| SidraStart | `https://www.sidrastart.com` | 项目申请与上架平台；准入要求见 `docs/SIDRA-START-APPLICATION.md` |
| KYCPort | `https://kycport.com` | 官方 KYC 服务；准入实名的唯一指定渠道（阶段二接入） |

---

## 3. 代码仓库

| 用途 | 网址 | 说明 |
|---|---|---|
| GitHub 组织 | `https://github.com/Sidra-Chain` | 6 个公开仓库 |

仓库清单：`SidraChain`（主平台）、`SidraChain-Node`（节点文档）、`SidraStart`、`KYCPORT`、`Sidrachain-Dex`、`Dex-Sidrachain`。

---

## 4. 网络参数（官方口径）

| 参数 | 值 | 核验来源 |
|---|---|---|
| Chain ID | `97453`（十六进制 `0x17cad`） | 两个 RPC 端点 `eth_chainId` 返回一致（2026-12-15 复测） |
| 原生币 / Gas | **SDA** | ChainList / chainid.network / SidraChain-Node 官方 GitHub（2026-12-12 查证，与官网展示一致） |
| 小数位 | 18 | 同上 |
| 平均出块 | 约 2 秒 | 官方节点文档 |

> 项目当前**未部署**（见 `deployments/latest.json`），以上为接入目标网络的参数。

---

## 5. 三个必须注意的坑

### 5.1 `sldrachain.com`（少一个 i）不是官网

该域名可访问，但访问后直接跳转到 `/login` 登录页，是**平台后台入口**，不是对外官网。它与官网域名仅差一个字母，极易混淆，**对外材料不要使用**。

### 5.2 官方没有公开测试网

以下子域经探测**全部无响应**（域名不存在）：`testnet.` / `explorer.` / `scan.` / `docs.` / `staking.` / `sidrastart.`。

当前只有主网。仓库内**不要**使用 `example.com` 占位参数；`app/config.js` 的网络参数注释已写明这一点。

### 5.3 备用 RPC 存在但项目不采用

`https://rpc.sidrachain.com` 实测可用、返回同一 chainId，仅在此备注留存。**项目配置统一使用 `https://node.sidrachain.com`**，不做多端点容灾切换，以保持口径唯一、行为可预期。

---

## 6. 本项目实际使用的入口

| 用途 | 取值 | 位置 |
|---|---|---|
| RPC | `https://node.sidrachain.com` | `app/config.js` → `network.rpcUrl` |
| 区块浏览器 | `https://ledger.sidrachain.com` | `app/config.js` → `network.explorer` |

其余条目为**参考与对接入口**（官方支持渠道、生态申请、KYC 对接、仓库溯源），不进入运行时代码。

---

## 7. 免责说明

本清单为**项目自维护的参考索引**，内容以 2026-12-15 实测为准。官方站点结构如有调整，以官方现行页面为准；更新本文件时请同步复核第 5 节的三个提示项。

**Last verified: 2026-12-15**
