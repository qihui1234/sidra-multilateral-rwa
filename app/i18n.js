// MIZAN 前端多语言模块（i18n）
// 五语种：zh / en / ar / fr / de。英语为提案定稿口径；阿/法/德为机器翻译草稿（MACHINE DRAFT），
// 待人工校对后再对外正式使用——合规关键句（不承诺回报/不持库存物流等）已逐句核对，但仍建议母语审校。
// 提供：t(key, vars) 插值、applyI18n(root) 应用 data-i18n / data-i18n-html / data-i18n-title /
// data-i18n-placeholder、setLang(code)/getLang()（localStorage 持久化）、同步 <html lang dir>。

(function (global) {
  "use strict";

  var LANGS = [
    { code: "zh", label: "中文", native: "中文", dir: "ltr" },
    { code: "en", label: "English", native: "English", dir: "ltr" },
    { code: "ar", label: "العربية", native: "العربية", dir: "rtl" },
    { code: "fr", label: "Français", native: "Français", dir: "ltr" },
    { code: "de", label: "Deutsch", native: "Deutsch", dir: "ltr" }
  ];
  var DEFAULT_LANG = "zh";
  var STORE_KEY = "mizan.lang";

  // 字典：key -> 文案。`code` 在 data-i18n-html 中会被渲染为 <code>。
  var DIC = {
    zh: {
      "doc.title": "MIZAN · 链上结算与信任验证基础设施",
      "doc.desc": "MIZAN — 建在 Sidra Chain 上的纯数字化链上结算与信任验证基础设施。平台不持有货款、不持有库存、不安排物流。",
      "brand.alt": "MIZAN 天平通证 · 链上结算与信任验证基础设施",
      "brand.tag": "天平通证 · TOWARD FAIR TRADE",
      "hdr.connect.a": "连接", "hdr.connect.b": "钱包", "hdr.connect.title": "连接钱包",
      "hdr.notconnected": "未连接", "hdr.menu": "展开栏目", "hdr.lang": "语言",

      "nav.g.overview": "概览", "nav.g.core": "核心服务", "nav.g.eco": "生态与治理", "nav.g.sys": "系统",
      "nav.overview": "总览", "nav.settlement": "结算托管", "nav.attestation": "信任存证",
      "nav.dispute": "争议与仲裁", "nav.token": "MIZAN 代币", "nav.network": "网络与节点", "nav.settings": "设置",
      "nav.state.ready": "可用", "nav.state.soon": "待接入", "nav.state.planned": "规划中",
      "nav.state.private": "私密",
      "nav.mine": "我的页面",
      "nav.foot": "纯数字基础设施 · 内容持续填充中",

      "ov.intro": "MIZAN 提供纯数字化的链上结算通道与信任存证服务。资金在参与方与智能合约之间直接流转，平台不持有、不经手任何货款，也不持有库存或安排物流。",
      "ov.k.current": "当前栏目", "ov.v.count": "8 个", "ov.s.count": "1 可用 · 7 待填充",
      "ov.k.wallet": "钱包", "ov.s.wallet": "TP / 小狐狸等 EVM 钱包",
      "ov.k.orders": "结算记录", "ov.s.orders": "链下索引 · 链上为准",
      "ov.k.config": "合约配置", "ov.v.config": "待拉取", "ov.s.config": "Escrow / Fee / Treasury",
      "ov.quick.title": "快速入口",
      "ov.quick.settle.b": "⇄ 结算托管", "ov.quick.settle.s": "创建托管 · 付费 · 释放",
      "ov.quick.attest.b": "◈ 信任存证", "ov.quick.attest.s": "批次凭证 · 哈希存证",
      "ov.quick.dispute.b": "⚖ 争议仲裁", "ov.quick.dispute.s": "可审计争议记录",
      "ov.skel.title": "这个骨架是什么",
      "ov.skel.desc": "左侧栏目是 APP 的完整框架：已做好的功能放在对应栏目里，还没做的地方先留占位。后续按发展进度往各栏目填内容即可，不用推倒重来。所有栏目都保持“纯数字基础设施”口径——不售货、不持库存、不安排物流。",

      "st.config.title": "链上配置",
      "st.escrow": "结算托管合约（Escrow）", "st.fee": "链上服务合约（Fee）", "st.treasury": "金库地址（Treasury）",
      "st.load": "从后端拉取部署地址",
      "st.ph.addr": "0x...",
      "st.create.title": "① 创建结算托管 · 参与方 A 锁定结算价值",
      "st.counterparty": "参与方 B 地址（Counterparty B）", "st.amount": "结算金额 (ETH)",
      "st.create.btn": "创建结算托管",
      "st.create.hint": "仅建立链上结算托管，不涉及任何实物、库存或物流安排；底层商业义务由参与方自行履行。",
      "st.fee.title": "② 链上服务付费 · 明码标价，不随金额/时间增长",
      "st.service": "服务类型", "st.pay": "支付服务费",
      "st.release.title": "③ 释放结算款 · 参与方确认后由合约放款",
      "st.dealid": "结算编号（Deal ID）", "st.release.btn": "释放结算款",
      "st.orders.title": "结算记录 · 链下索引", "st.refresh": "刷新", "st.loading": "加载中...",
      "st.orders.hint": "此处为链下索引视图，权威状态以链上合约为准。",

      "ph.ready": "框架已就位 · 内容待接入", "ph.planned": "规划中 · 本期不落地", "ph.net": "规划中 · 待测试网地址",
      "att.title": "信任存证",
      "att.desc": "第三方验证结果与批次凭证以哈希形式上链，隐私数据链下加密。对应合约 `mintBatch` / `getBatch` 已就绪，界面待接入。",
      "att.i1.b": "批次凭证铸造", "att.i1.s": "mintBatch(inspectionHash) → batchId",
      "att.i2.b": "存证查询", "att.i2.s": "getBatch(batchId) 校验哈希与归属",
      "att.i3.b": "验证机构白名单", "att.i3.s": "规划中 · 权限与准入",
      "disp.title": "争议与仲裁",
      "disp.desc": "争议发起与裁决记录全部上链，形成可审计的中立记录。对应合约函数 `dispute` / `arbitrate` / `timeoutRefund` 已就绪。",
      "disp.i1.b": "发起争议", "disp.i1.s": "dispute(dealId) · 冻结放款",
      "disp.i2.b": "仲裁裁决", "disp.i2.s": "arbitrate(dealId, buyerWins)",
      "disp.i3.b": "超时退款", "disp.i3.s": "timeoutRefund(dealId)",
      "tok.title": "MIZAN 代币",
      "tok.desc": "定位为效用代币：总量固定，按角色与贡献分配，用于接入门槛与生态权益。不承诺固定回报、保本或升值，亦无股东分红。",
      "tok.i1.b": "代币经济", "tok.i1.s": "总量与分配 · 待设计",
      "tok.i2.b": "持币门槛", "tok.i2.s": "接入效用 · 待设计",
      "tok.i3.b": "余额查询", "tok.i3.s": "合约地址待部署后填入",
      "net.title": "网络与节点",
      "net.desc": "连接 Sidra 测试网 / 主网，展示当前 chainId 并提供一键切换。待 Sidra 测试网 RPC 与合约地址到位后接入。",
      "net.i1.b": "网络切换", "net.i1.s": "wallet_switchEthereumChain · 待配置",
      "net.i2.b": "区域代表 / 节点", "net.i2.s": "5 国团队 · 上线后招募认领",
      "net.i3.b": "区块浏览器", "net.i3.s": "验证链接 · 待部署",
      "set.title": "设置",
      "set.desc": "API 基址、语言切换、主题偏好、版本信息等系统项，后续逐项填充。当前 API 基址：`{base}`。",
      "set.i1.b": "API 基址", "set.i1.s": "同源 / ?api= 覆盖",
      "set.i2.b": "语言切换", "set.i2.s": "5 语种 · 页脚或此处切换",
      "set.i3.b": "版本与免责声明", "set.i3.s": "规划中",
      "set.lang.title": "界面语言 / Language",

      "foot.text": "未审计示例 · 仅供测试网验证 · 平台不持有货款、不持有库存、不安排物流",
      "foot.draft": "阿语 / 法语 / 德语为机器翻译草稿，待人工校对",

      "modal.title": "选择钱包",
      "modal.desc": "下方为检测到的钱包，点「连接」即可授权。TP 钱包 / 小狐狸 / OKX 都是 EVM 钱包，可直连 Sidra Chain；比特币主网钱包不支持。手机若用普通浏览器打开而没检测到钱包，请改用 TP / 小狐狸 / OKX App 内置的浏览器打开本页。",
      "modal.cancel": "取消",

      "w.none.p1": "未检测到钱包。这是手机普通浏览器的正常现象——TP / 小狐狸 / OKX 是独立 App，不会注入到普通浏览器。",
      "w.none.p2": "正确做法：用 TP / 小狐狸 / OKX App 内置的浏览器打开本页，即可自动检测到钱包并连接。",
      "w.none.p3": "（电脑上则是安装对应浏览器扩展后刷新。）",
      "w.get.tp": "获取 TP 钱包（TokenPocket）", "w.get.mm": "获取小狐狸钱包（MetaMask）", "w.get.okx": "获取 OKX 钱包（欧易 Web3）",
      "w.badge.tp": "Sidra 常用 · TP", "w.badge.mm": "Sidra 常用 · 小狐狸", "w.badge.okx": "Sidra 常用 · OKX",
      "w.connect": "连接 →", "w.injected": "浏览器默认钱包",

      "msg.connectfail": "连接失败：", "msg.fetchfail": "拉取失败：", "msg.fail": "失败：",
      "msg.configloaded": "已加载部署地址（chainId {x}）", "msg.configured": "已配置",
      "alert.connectfirst": "请先连接钱包", "alert.noescrow": "缺少结算托管合约地址", "alert.nofee": "缺少链上服务合约地址",
      "alert.badaddr": "参与方 B 地址不合法", "alert.amountzero": "金额必须大于 0", "alert.nodealid": "请填写结算编号（Deal ID）",
      "msg.sending": "发送交易中...", "msg.txsubmitted": "交易已提交：",
      "msg.created": "结算托管已创建 · #{x} · tx {y}", "msg.createfail": "创建失败：",
      "msg.payfee": "发送交易中（服务费 {x} ETH）...", "msg.paid": "服务费已支付 · tx {x}", "msg.payfail": "支付失败：",
      "msg.released": "结算款已释放 · tx {x}", "msg.releasefail": "释放失败：",
      "msg.noorders": "暂无结算记录", "msg.ordersfail": "结算记录加载失败：",
      "rec.prefix": "结算", "rec.partyA": "参与方 A", "rec.partyB": "参与方 B", "rec.unit": "笔",

      "svc.0": "验证结果上链存证", "svc.1": "批次凭证铸造（数字存证）", "svc.2": "优先展示（数字服务）",
      "svc.3": "争议裁决记录", "svc.4": "结算通道技术服务",

      "mine.title": "我的页面",
      "mine.desc": "客户私人空间。此处填写的资料仅保存在你的浏览器本地，平台/官方无法读取、上传或查看。请勿在此存放高度敏密的凭证与私钥。",
      "mine.save": "保存到本地",
      "mine.clear": "清空本地内容",
      "mine.private": "私人空间 · 平台不可见",
      "priv.title": "隐私保护条款",
      "priv.desc": "<h3>一、适用范围</h3><p>本隐私保护条款适用于你使用 MIZAN 数字基础设施前端应用（以下简称“本 APP”）及其配套接口服务。使用本 APP 即表示你已阅读并同意本条款。本 APP 当前为未审计示例，仅供测试网验证。</p><h3>二、我们保存的数据</h3><p>为完成结算记录的链下索引，服务端会保存你主动提交的参与方钱包地址、交易对手钱包地址、金额与币种、结算记录编号、链上交易哈希、备注以及创建与更新时间。上述信息仅用于展示和核对结算状态，不包含姓名、身份证件号码、手机号等个人身份信息。</p><h3>三、“我的页面”完全本地</h3><p>你在“我的页面”中填写的任何内容仅保存在你当前浏览器的本地存储中。平台不收集、不上传、不查看这些内容，也无法从服务端读取。你可以随时点击“清空本地内容”删除。清除浏览器数据或更换设备后该部分内容不会同步，请自行备份。请勿在“我的页面”存放私钥、助记词或高度敏感凭证。</p><h3>四、链上数据的公开性</h3><p>结算托管、服务费与存证哈希记录在公有链上，任何人都可以查看，且一经写入无法删除或修改。请不要在交易备注或链上字段中填写个人身份信息。链上数据不包含你的“我的页面”内容。</p><h3>五、第三方服务</h3><p>本 APP 通过你选择的钱包与公链网络交互。钱包提供方、RPC 节点服务方的隐私政策独立于本条款，其收集的数据由各自负责。平台不接触你的私钥与助记词，也不代你签名。</p><h3>六、身份信息与 KYC</h3><p>当前版本不收集身份证件、手机号、邮箱等实名信息。若未来接入身份认证（KYC），将由独立第三方在单独告知并取得你的同意后处理，本 APP 不会静默收集此类信息。</p><h3>七、数据保留与你的权利</h3><p>结算索引数据按运营与审计需要留存。你可以要求导出或删除与你相关的记录，方式是在项目公开仓库提交 Issue。“我的页面”内容由你自行管理，可随时导出或清空；法律要求留存的记录除外。</p><h3>八、条款更新</h3><p>本条款可能随产品演进更新，更新后在本页面公示。继续使用本 APP 视为接受更新后的条款。</p><h3>九、联系我们</h3><p>如有隐私问题或数据请求，请在项目公开仓库提交 Issue：github.com/qihui1234/sidra-multilateral-rwa。</p>",
      "terms.title": "用户须知",
      "terms.desc": "<h3>一、服务性质</h3><p>本 APP 是链上结算与信任验证数字基础设施的未审计示例，仅供测试网验证与功能演示，不构成投资建议、要约或任何形式的产品承诺。平台不持有货款、不持有库存、不安排物流，权威状态以链上合约为准。</p><h3>二、使用资格</h3><p>你应年满 18 周岁并具备完全民事行为能力，且不在适用法律禁止或限制的地区使用本 APP。你的使用行为应符合所在地法律法规，不得用于洗钱、欺诈、非法集资或其他违法用途。</p><h3>三、钱包与密钥</h3><p>本 APP 不托管资金，也不保存你的私钥与助记词。请自行妥善保管钱包凭证，谨防钓鱼与假冒页面。因密钥遗失、泄露或误操作造成的损失，由你自行承担。</p><h3>四、资金与交易风险</h3><p>链上交易一经提交不可撤销，操作前请核对地址、金额与网络。智能合约可能存在尚未发现的安全缺陷，且本 APP 未经审计；行情、流动性与 Gas 费用波动均可能导致损失。平台不承担交易对手违约、合约缺陷与市场波动风险。</p><h3>五、结算托管与服务费</h3><p>结算资金由链上合约按约定条件托管与释放，服务费按合约规则收取并进入约定账户。链下索引仅用于展示与检索，不改变链上资产的权属与状态。</p><h3>六、存证与争议处理</h3><p>链上存证哈希只能证明文件在某一时间被提交及其内容未被篡改，不能自动证明内容的真实性与合法性。争议裁决与超时退款按合约规则执行，其结果是链上执行动作，不构成司法裁决，也不替代法律救济。</p><h3>七、MIZAN 代币</h3><p>MIZAN 代币定位为效用代币，用于生态内的功能与治理参与；当前版本尚未发行代币，相关页面仅作信息展示。任何情况下都不承诺固定回报、保本或升值，亦无股东分红；代币不构成股权、债权或投资产品。</p><h3>八、第三方与免责</h3><p>钱包、公链、RPC 节点等第三方服务不在平台控制范围内，其可用性与安全性由各自提供方负责。在法律允许的最大范围内，平台不对间接损失、利润损失或数据丢失承担责任。</p><h3>九、条款变更</h3><p>本须知可能随产品演进更新，更新后在本页面公示。继续使用本 APP 视为接受更新后的条款。</p>",
      "footer.privacy": "隐私保护条款",
      "footer.terms": "用户须知",
      "i18n.draft": "草稿",
      "common.sameorigin": "同源", "i18n.switch": "切换语言"
    },

    en: {
      "doc.title": "MIZAN · On-Chain Settlement & Trust Verification Infrastructure",
      "doc.desc": "MIZAN — a fully digital on-chain settlement and trust-verification infrastructure built on Sidra Chain. The platform never holds funds, inventory, or arranges logistics.",
      "brand.alt": "MIZAN Balance Token · On-Chain Settlement & Trust Verification Infrastructure",
      "brand.tag": "Balance Token · TOWARD FAIR TRADE",
      "hdr.connect.a": "Connect", "hdr.connect.b": "Wallet", "hdr.connect.title": "Connect wallet",
      "hdr.notconnected": "Not connected", "hdr.menu": "Open sections", "hdr.lang": "Language",

      "nav.g.overview": "Overview", "nav.g.core": "Core Services", "nav.g.eco": "Ecosystem & Governance", "nav.g.sys": "System",
      "nav.overview": "Overview", "nav.settlement": "Settlement Escrow", "nav.attestation": "Trust Attestation",
      "nav.dispute": "Disputes & Arbitration", "nav.token": "MIZAN Token", "nav.network": "Network & Nodes", "nav.settings": "Settings",
      "nav.state.ready": "Live", "nav.state.soon": "Coming soon", "nav.state.planned": "Planned",
      "nav.state.private": "Private",
      "nav.mine": "My Page",
      "nav.foot": "Pure digital infrastructure · continuously filled in",

      "ov.intro": "MIZAN provides fully digital on-chain settlement channels and trust-attestation services. Value flows directly between counterparties and smart contracts; the platform never holds or handles funds, inventory, or logistics.",
      "ov.k.current": "Current section", "ov.v.count": "8", "ov.s.count": "1 live · 7 to fill",
      "ov.k.wallet": "Wallet", "ov.s.wallet": "TP / MetaMask and other EVM wallets",
      "ov.k.orders": "Settlement records", "ov.s.orders": "off-chain index · on-chain authoritative",
      "ov.k.config": "Contract config", "ov.v.config": "Not loaded", "ov.s.config": "Escrow / Fee / Treasury",
      "ov.quick.title": "Quick access",
      "ov.quick.settle.b": "⇄ Settlement Escrow", "ov.quick.settle.s": "Create · pay · release",
      "ov.quick.attest.b": "◈ Trust Attestation", "ov.quick.attest.s": "Batch credentials · hash anchoring",
      "ov.quick.dispute.b": "⚖ Disputes", "ov.quick.dispute.s": "auditable dispute records",
      "ov.skel.title": "What is this skeleton",
      "ov.skel.desc": "The left sections form the complete app framework: finished features sit in their sections, unfinished ones show placeholders. Fill content in section by section as it develops—no rebuild needed. Every section keeps the 'pure digital infrastructure' positioning—no products sold, no inventory, no logistics.",

      "st.config.title": "On-chain configuration",
      "st.escrow": "Escrow contract", "st.fee": "Service contract (Fee)", "st.treasury": "Treasury address",
      "st.load": "Load deployment addresses from backend",
      "st.ph.addr": "0x...",
      "st.create.title": "① Create settlement escrow · Party A locks settlement value",
      "st.counterparty": "Counterparty B address", "st.amount": "Amount (ETH)",
      "st.create.btn": "Create settlement escrow",
      "st.create.hint": "Only creates an on-chain settlement escrow; no physical goods, inventory, or logistics; the underlying commercial obligation is fulfilled by the parties themselves.",
      "st.fee.title": "② Pay on-chain service fee · fixed published price, independent of amount/duration",
      "st.service": "Service type", "st.pay": "Pay service fee",
      "st.release.title": "③ Release settlement · contract pays out after party confirmation",
      "st.dealid": "Deal ID", "st.release.btn": "Release settlement",
      "st.orders.title": "Settlement records · off-chain index", "st.refresh": "Refresh", "st.loading": "Loading...",
      "st.orders.hint": "This is an off-chain index view; the authoritative state is the on-chain contract.",

      "ph.ready": "Framework ready · content pending", "ph.planned": "Planned · not in this release", "ph.net": "Planned · awaiting testnet address",
      "att.title": "Trust Attestation",
      "att.desc": "Third-party verification results and batch credentials are hashed on-chain; private data stays encrypted off-chain. Contracts `mintBatch` / `getBatch` are ready; UI pending.",
      "att.i1.b": "Mint batch credential", "att.i1.s": "mintBatch(inspectionHash) → batchId",
      "att.i2.b": "Query attestation", "att.i2.s": "getBatch(batchId) verifies hash & ownership",
      "att.i3.b": "Verifier whitelist", "att.i3.s": "Planned · permissions & admission",
      "disp.title": "Disputes & Arbitration",
      "disp.desc": "Dispute filing and rulings are all recorded on-chain as an auditable neutral trail. Contract functions `dispute` / `arbitrate` / `timeoutRefund` are ready.",
      "disp.i1.b": "Raise dispute", "disp.i1.s": "dispute(dealId) · freeze payout",
      "disp.i2.b": "Arbitration ruling", "disp.i2.s": "arbitrate(dealId, buyerWins)",
      "disp.i3.b": "Timeout refund", "disp.i3.s": "timeoutRefund(dealId)",
      "tok.title": "MIZAN Token",
      "tok.desc": "Positioned as a utility token: fixed total supply, allocated by role and contribution, used for access thresholds and ecosystem perks. No guaranteed return, no capital or value guarantee, and no shareholder dividends.",
      "tok.i1.b": "Tokenomics", "tok.i1.s": "Supply & allocation · to be designed",
      "tok.i2.b": "Holding threshold", "tok.i2.s": "Access utility · to be designed",
      "tok.i3.b": "Balance query", "tok.i3.s": "Contract address to be filled after deployment",
      "net.title": "Network & Nodes",
      "net.desc": "Connect to Sidra testnet / mainnet, show current chainId and one-click switch. Pending Sidra testnet RPC and contract addresses.",
      "net.i1.b": "Network switch", "net.i1.s": "wallet_switchEthereumChain · to configure",
      "net.i2.b": "Regional reps / nodes", "net.i2.s": "5-country team · recruited after launch",
      "net.i3.b": "Block explorer", "net.i3.s": "Verification links · pending deployment",
      "set.title": "Settings",
      "set.desc": "System items such as API base, language, theme, and version info will be filled in over time. Current API base: `{base}`.",
      "set.i1.b": "API base", "set.i1.s": "same-origin / ?api= override",
      "set.i2.b": "Language", "set.i2.s": "5 languages · switch here or in footer",
      "set.i3.b": "Version & disclaimer", "set.i3.s": "Planned",
      "set.lang.title": "Interface language / Language",

      "foot.text": "Unaudited sample · for testnet verification only · the platform holds no funds, inventory, or logistics",
      "foot.draft": "Arabic / French / German are machine-translation drafts pending human review",

      "modal.title": "Select a wallet",
      "modal.desc": "Detected wallets are listed below—click 'Connect' to authorize. TP Wallet / MetaMask / OKX are all EVM wallets that connect directly to Sidra Chain; Bitcoin mainnet wallets are not supported. If no wallet is detected in a regular mobile browser, open this page with the in-app browser of TP / MetaMask / OKX.",
      "modal.cancel": "Cancel",

      "w.none.p1": "No wallet detected. This is normal in a regular mobile browser—TP / MetaMask / OKX are standalone apps and do not inject into regular browsers.",
      "w.none.p2": "What to do: open this page with the in-app browser of TP / MetaMask / OKX, and the wallet will be detected and connect automatically.",
      "w.none.p3": "(On desktop, install the corresponding browser extension and refresh.)",
      "w.get.tp": "Get TP Wallet (TokenPocket)", "w.get.mm": "Get MetaMask", "w.get.okx": "Get OKX Wallet",
      "w.badge.tp": "Common on Sidra · TP", "w.badge.mm": "Common on Sidra · MetaMask", "w.badge.okx": "Common on Sidra · OKX",
      "w.connect": "Connect →", "w.injected": "Default browser wallet",

      "msg.connectfail": "Connection failed: ", "msg.fetchfail": "Fetch failed: ", "msg.fail": "Failed: ",
      "msg.configloaded": "Deployment addresses loaded (chainId {x})", "msg.configured": "Configured",
      "alert.connectfirst": "Connect a wallet first", "alert.noescrow": "Escrow contract address missing", "alert.nofee": "Service contract address missing",
      "alert.badaddr": "Invalid Counterparty B address", "alert.amountzero": "Amount must be greater than 0", "alert.nodealid": "Enter the Deal ID",
      "msg.sending": "Sending transaction...", "msg.txsubmitted": "Transaction submitted: ",
      "msg.created": "Escrow created · #{x} · tx {y}", "msg.createfail": "Creation failed: ",
      "msg.payfee": "Sending transaction (service fee {x} ETH)...", "msg.paid": "Service fee paid · tx {x}", "msg.payfail": "Payment failed: ",
      "msg.released": "Settlement released · tx {x}", "msg.releasefail": "Release failed: ",
      "msg.noorders": "No settlement records yet", "msg.ordersfail": "Failed to load settlement records: ",
      "rec.prefix": "Settlement", "rec.partyA": "Party A", "rec.partyB": "Party B", "rec.unit": "",

      "svc.0": "Verification result anchoring", "svc.1": "Batch credential minting (digital attestation)", "svc.2": "Priority display (digital service)",
      "svc.3": "Dispute ruling record", "svc.4": "Settlement channel technical service",

      "mine.title": "My Page",
      "mine.desc": "Customer private space. Content entered here is stored only in your browser's local storage; the platform/official cannot read, upload, or view it. Do not store highly sensitive credentials or private keys here.",
      "mine.save": "Save locally",
      "mine.clear": "Clear local content",
      "mine.private": "Private space · Platform cannot see",
      "priv.title": "Privacy Policy",
      "priv.desc": "<h3>1. Scope</h3><p>This Privacy Policy applies to your use of the MIZAN digital infrastructure front-end app (the 'App') and its supporting interfaces. By using the App you confirm that you have read and accepted this Policy. The current App is an unaudited sample for testnet verification only.</p><h3>2. Data we store</h3><p>To maintain an off-chain index of settlement records, the service stores the wallet addresses you submit, the counterparty wallet address, amount and currency, record ID, on-chain transaction hash, note, and creation and update timestamps. These fields only display and reconcile settlement status. We do not collect names, identity document numbers, or phone numbers.</p><h3>3. My Page stays local</h3><p>Anything you enter on 'My Page' is stored only in your own browser's local storage. The platform does not collect, upload, or view it and cannot read it from the server. You can delete it at any time with 'Clear local content'. It is not synced when you clear browser data or change devices, so keep your own backup. Do not store private keys, seed phrases, or highly sensitive credentials there.</p><h3>4. Public nature of on-chain data</h3><p>Settlement escrow, service fees, and attestation hashes are recorded on a public blockchain. Anyone can view them and, once written, they cannot be deleted or altered. Do not put personal identity information in transaction notes or on-chain fields. On-chain data never includes your 'My Page' content.</p><h3>5. Third-party services</h3><p>The App interacts with the blockchain through the wallet and network you choose. Wallet providers and RPC node operators have their own privacy policies and are responsible for the data they collect. The platform never receives your private key or seed phrase and never signs on your behalf.</p><h3>6. Identity and KYC</h3><p>This version does not collect identity documents, phone numbers, or email addresses. If identity verification (KYC) is introduced later, it will be handled by an independent provider with separate notice and your explicit consent; the App will never silently collect such data.</p><h3>7. Retention and your rights</h3><p>Settlement index records are retained for operational and audit needs. You may request export or deletion of records related to you by filing an Issue in the public repository. 'My Page' content is fully under your control and can be exported or cleared at any time, except where law requires retention.</p><h3>8. Updates</h3><p>This Policy may be updated as the product evolves. Updates will be posted on this page; continued use of the App means you accept the updated Policy.</p><h3>9. Contact</h3><p>For privacy questions or data requests, please open an Issue at github.com/qihui1234/sidra-multilateral-rwa.</p>",
      "terms.title": "Terms of Service",
      "terms.desc": "<h3>1. Nature of service</h3><p>The App is an unaudited sample of digital infrastructure for on-chain settlement and trust verification, provided for testnet validation and demonstration only. It is not investment advice, an offer, or any product commitment. The platform holds no funds, no inventory, and arranges no logistics; the authoritative state is the on-chain contract.</p><h3>2. Eligibility</h3><p>You must be at least 18 years old, legally competent, and not located in a jurisdiction where use is prohibited or restricted. Your use must comply with applicable law and must not serve money laundering, fraud, illegal fundraising, or other unlawful purposes.</p><h3>3. Wallet and keys</h3><p>The App does not custody funds and never stores your private key or seed phrase. Keep your wallet credentials safe and beware of phishing and fake pages. Losses caused by lost or leaked keys or by mistaken operations are your responsibility.</p><h3>4. Funds and transaction risks</h3><p>On-chain transactions are irreversible once submitted; check the address, amount, and network before acting. Smart contracts may contain undiscovered flaws and this App has not been audited. Market prices, liquidity, and gas fees can fluctuate and cause loss. The platform does not bear counterparty default, contract defect, or market risk.</p><h3>5. Escrow and service fees</h3><p>Settlement funds are held and released by the on-chain contract under agreed conditions, and service fees are collected by contract rules into the designated account. The off-chain index is for display and retrieval only and does not change ownership or state of on-chain assets.</p><h3>6. Attestation and disputes</h3><p>An on-chain attestation hash proves only that a file was submitted at a given time and has not been altered; it does not automatically prove the content is true or lawful. Dispute rulings and timeout refunds are executed by contract rules. They are on-chain actions, not judicial decisions, and do not replace legal remedies.</p><h3>7. MIZAN token</h3><p>MIZAN is designed as a utility token for ecosystem functions and governance participation. No token has been issued in this version; the relevant page is informational only. There is no promise of fixed return, capital guarantee, or appreciation, and no shareholder dividends. The token is not equity, debt, or an investment product.</p><h3>8. Third parties and disclaimers</h3><p>Wallets, public chains, and RPC nodes are outside the platform's control, and their availability and security are the responsibility of their providers. To the maximum extent permitted by law, the platform is not liable for indirect loss, loss of profit, or data loss.</p><h3>9. Changes</h3><p>These Terms may be updated as the product evolves. Updates will be posted on this page; continued use of the App means you accept the updated Terms.</p>",
      "footer.privacy": "Privacy Policy",
      "footer.terms": "Terms of Service",
      "i18n.draft": "draft",
      "common.sameorigin": "same origin", "i18n.switch": "Switch language"
    },

    ar: {
      "doc.title": "MIZAN · بنية تسوية على السلسلة والتحقق من الثقة",
      "doc.desc": "MIZAN — بنية رقمية بالكامل للتسوية على السلسلة والتحقق من الثقة، مبنية على سلسلة Sidra. لا تحتفظ المنصة بالأموال أو المخزون ولا ترتب اللوجستيات.",
      "brand.alt": "MIZAN رمز الميزان · بنية التسوية على السلسلة والتحقق من الثقة",
      "brand.tag": "رمز الميزان · نحـو تجارة عادلة",
      "hdr.connect.a": "اتصل", "hdr.connect.b": "بالمحفظة", "hdr.connect.title": "اتصل بالمحفظة",
      "hdr.notconnected": "غير متصل", "hdr.menu": "فتح الأقسام", "hdr.lang": "اللغة",

      "nav.g.overview": "نظرة عامة", "nav.g.core": "الخدمات الأساسية", "nav.g.eco": "النظام والإدارة", "nav.g.sys": "النظام",
      "nav.overview": "الرئيسية", "nav.settlement": "حجز التسوية", "nav.attestation": "توثيق الثقة",
      "nav.dispute": "النزاعات والتحكيم", "nav.token": "رمز MIZAN", "nav.network": "الشبكة والعُقد", "nav.settings": "الإعدادات",
      "nav.state.ready": "متاح", "nav.state.soon": "قريباً", "nav.state.planned": "مخطط",
      "nav.state.private": "خاص",
      "nav.mine": "صفحتي",
      "nav.foot": "بنية رقمية خالصة · تُستكمل المحتويات تدريجياً",

      "ov.intro": "توفّر MIZAN قنوات تسوية رقمية بالكامل على السلسلة وخدمات توثيق الثقة. تتدفق القيمة مباشرة بين الأطراف والعقود الذكية، ولا تحتفظ المنصة بأي أموال أو مخزون ولا ترتب لوجستيات.",
      "ov.k.current": "القسم الحالي", "ov.v.count": "٨", "ov.s.count": "١ متاح · ٧ قيد الإكمال",
      "ov.k.wallet": "المحفظة", "ov.s.wallet": "TP / ميتاماسك وغيرها من محافظ EVM",
      "ov.k.orders": "سجلات التسوية", "ov.s.orders": "فهرس خارج السلسلة · السلسلة هي المرجع",
      "ov.k.config": "إعدادات العقود", "ov.v.config": "بانتظار التحميل", "ov.s.config": "Escrow / Fee / Treasury",
      "ov.quick.title": "وصول سريع",
      "ov.quick.settle.b": "⇄ حجز التسوية", "ov.quick.settle.s": "إنشاء · دفع · تحرير",
      "ov.quick.attest.b": "◈ توثيق الثقة", "ov.quick.attest.s": "شهادات الدفعة · تثبيت التجزئة",
      "ov.quick.dispute.b": "⚖ التحكيم", "ov.quick.dispute.s": "سجلات نزاعات قابلة للتدقيق",
      "ov.skel.title": "ما هو هذا الهيكل",
      "ov.skel.desc": "الأقسام على اليسار هي الإطار الكامل للتطبيق: الميزات الجاهزة في أقسامها، وغير الجاهزة لها عناصر نائبة. تُضاف المحتويات قسماً بقسم حسب التطور دون إعادة بناء. جميع الأقسام تحافظ على توجّه «البنية الرقمية الخالصة»—لا بيع سلع، ولا مخزون، ولا لوجستيات.",

      "st.config.title": "الإعدادات على السلسلة",
      "st.escrow": "عقد حجز التسوية (Escrow)", "st.fee": "عقد الخدمة (Fee)", "st.treasury": "عنوان الخزانة (Treasury)",
      "st.load": "تحميل عناوين النشر من الخلفية",
      "st.ph.addr": "0x...",
      "st.create.title": "① إنشاء حجز تسوية · الطرف أ يقفل قيمة التسوية",
      "st.counterparty": "عنوان الطرف ب (Counterparty B)", "st.amount": "مبلغ التسوية (ETH)",
      "st.create.btn": "إنشاء حجز تسوية",
      "st.create.hint": "يُنشأ فقط حجز تسوية على السلسلة، دون أي سلع أو مخزون أو ترتيبات لوجستية؛ يلتزم الطرفان بالالتزام التجاري الأساسي بأنفسهما.",
      "st.fee.title": "② دفع رسوم الخدمة على السلسلة · سعر معلن ثابت، لا يعتمد على المبلغ/المدة",
      "st.service": "نوع الخدمة", "st.pay": "دفع رسوم الخدمة",
      "st.release.title": "③ تحرير مبلغ التسوية · يدفع العقد بعد تأكيد الطرف",
      "st.dealid": "رقم التسوية (Deal ID)", "st.release.btn": "تحرير مبلغ التسوية",
      "st.orders.title": "سجلات التسوية · فهرس خارج السلسلة", "st.refresh": "تحديث", "st.loading": "جار التحميل...",
      "st.orders.hint": "هذا عرض فهرس خارج السلسلة؛ الحالة المعتمدة هي العقد على السلسلة.",

      "ph.ready": "الإطار جاهز · المحتوى قيد الإضافة", "ph.planned": "مخطط · ليس في هذه النسخة", "ph.net": "مخطط · بانتظار عنوان الشبكة التجريبية",
      "att.title": "توثيق الثقة",
      "att.desc": "تُثبّت نتائج التحقق من طرف ثالث وشهادات الدفعة كتجزئة على السلسلة، وتبقى البيانات الخاصة مشفّرة خارجها. العقدان `mintBatch` / `getBatch` جاهزان؛ الواجهة قيد الإضافة.",
      "att.i1.b": "سك شهادة الدفعة", "att.i1.s": "mintBatch(inspectionHash) → batchId",
      "att.i2.b": "الاستعلام عن التوثيق", "att.i2.s": "getBatch(batchId) يتحقق من التجزئة والملكية",
      "att.i3.b": "قائمة جهات التحقق", "att.i3.s": "مخطط · الصلاحيات والقبول",
      "disp.title": "النزاعات والتحكيم",
      "disp.desc": "تُسجَّل بداءة النزاع وأحكام التحكيم بالكامل على السلسلة كسجل محايد قابل للتدقيق. دوال العقد `dispute` / `arbitrate` / `timeoutRefund` جاهزة.",
      "disp.i1.b": "بدء نزاع", "disp.i1.s": "dispute(dealId) · تجميد الدفع",
      "disp.i2.b": "حكم التحكيم", "disp.i2.s": "arbitrate(dealId, buyerWins)",
      "disp.i3.b": "استرداد بعد انتهاء المهلة", "disp.i3.s": "timeoutRefund(dealId)",
      "tok.title": "رمز MIZAN",
      "tok.desc": "موضع كرمز منفعة: معرض ثابت، يُوزَّع حسب الدور والمساهمة، ويُستخدم لحدود الوصول ومزايا النظام. لا عائد مضمون، ولا ضمان رأس المال أو القيمة، ولا أرباح للمساهمين.",
      "tok.i1.b": "اقتصاد الرمز", "tok.i1.s": "العرض والتوزيع · قيد التصميم",
      "tok.i2.b": "حد حيازة الرمز", "tok.i2.s": "منفعة الوصول · قيد التصميم",
      "tok.i3.b": "الاستعلام عن الرصيد", "tok.i3.s": "عنوان العقد يُضاف بعد النشر",
      "net.title": "الشبكة والعُقد",
      "net.desc": "الاتصال بشبكة Sidra التجريبية / الرئيسية، عرض chainId الحالي وتبديل بنقرة واحدة. بانتظار RPC وعناوين العقود للشبكة التجريبية.",
      "net.i1.b": "تبديل الشبكة", "net.i1.s": "wallet_switchEthereumChain · قيد الإعداد",
      "net.i2.b": "الممثلون الإقليميون / العُقد", "net.i2.s": "فريق من ٥ دول · يُجنَّد بعد الإطلاق",
      "net.i3.b": "مستكشف الكتل", "net.i3.s": "روابط التحقق · بانتظار النشر",
      "set.title": "الإعدادات",
      "set.desc": "عنوان API واللغة والتفضيلات والإصدار وغيرها من عناصر النظام، تُضاف تدريجياً. عنوان API الحالي: `{base}`.",
      "set.i1.b": "عنوان API", "set.i1.s": "نفس المصدر / تجاوز بـ ?api=",
      "set.i2.b": "اللغة", "set.i2.s": "٥ لغات · التبديل هنا أو في التذييل",
      "set.i3.b": "الإصدار والإخلاء", "set.i3.s": "مخطط",
      "set.lang.title": "لغة الواجهة / Language",

      "foot.text": "نموذج غير مدقّق · للتحقق على الشبكة التجريبية فقط · لا تحتفظ المنصة بأموال أو مخزون أو لوجستيات",
      "foot.draft": "العربية والفرنسية والألمانية مسودات ترجمة آلية بانتظار المراجعة البشرية",

      "modal.title": "اختر محفظة",
      "modal.desc": "المحافظ المكتشفة أدناه—انقر «اتصل» للتصريح. TP وميتاماسك وOKX كلها محافظ EVM تتصل مباشرة بسلسلة Sidra؛ محافظ شبكة Bitcoin الرئيسية غير مدعومة. إذا لم تُكتشف محفظة في متصفح جوال عادي، افتح هذه الصفحة بالمتصفح المدمج في تطبيق TP أو ميتاماسك أو OKX.",
      "modal.cancel": "إلغاء",

      "w.none.p1": "لم تُكتشف محفظة. هذا طبيعي في متصفح الجوال العادي—TP وميتاماسك وOKX تطبيقات مستقلة لا تُحقن في المتصفح العادي.",
      "w.none.p2": "الطريقة الصحيحة: افتح هذه الصفحة بالمتصفح المدمج في تطبيق TP أو ميتاماسك أو OKX، وستُكتشف المحفظة وتتصل تلقائياً.",
      "w.none.p3": "(على الحاسوب، ثبّت إضافة المتصفح المناسبة ثم حدّث الصفحة.)",
      "w.get.tp": "الحصول على TP Wallet (TokenPocket)", "w.get.mm": "الحصول على ميتاماسك (MetaMask)", "w.get.okx": "الحصول على OKX Wallet (أوكيه ويب٣)",
      "w.badge.tp": "شائعة على Sidra · TP", "w.badge.mm": "شائعة على Sidra · ميتاماسك", "w.badge.okx": "شائعة على Sidra · OKX",
      "w.connect": "اتصل →", "w.injected": "محفظة المتصفح الافتراضية",

      "msg.connectfail": "فشل الاتصال: ", "msg.fetchfail": "فشل التحميل: ", "msg.fail": "فشل: ",
      "msg.configloaded": "تم تحميل عناوين النشر (chainId {x})", "msg.configured": "تم الإعداد",
      "alert.connectfirst": "اتصل بالمحفظة أولاً", "alert.noescrow": "عنوان عقد الحجز مفقود", "alert.nofee": "عنوان عقد الخدمة مفقود",
      "alert.badaddr": "عنوان الطرف ب غير صالح", "alert.amountzero": " يجب أن يكون المبلغ أكبر من ٠", "alert.nodealid": "أدخل رقم التسوية (Deal ID)",
      "msg.sending": "جار إرسال المعاملة...", "msg.txsubmitted": "تم إرسال المعاملة: ",
      "msg.created": "تم إنشاء حجز التسوية · #{x} · tx {y}", "msg.createfail": "فشل الإنشاء: ",
      "msg.payfee": "جار إرسال المعاملة (رسوم الخدمة {x} ETH)...", "msg.paid": "تم دفع رسوم الخدمة · tx {x}", "msg.payfail": "فشل الدفع: ",
      "msg.released": "تم تحرير مبلغ التسوية · tx {x}", "msg.releasefail": "فشل التحرير: ",
      "msg.noorders": "لا توجد سجلات تسوية بعد", "msg.ordersfail": "فشل تحميل سجلات التسوية: ",
      "rec.prefix": "تسوية", "rec.partyA": "الطرف أ", "rec.partyB": "الطرف ب", "rec.unit": "سجل",

      "svc.0": "تثبيت نتيجة التحقق على السلسلة", "svc.1": "سك شهادة الدفعة (توثيق رقمي)", "svc.2": "عرض أولوية (خدمة رقمية)",
      "svc.3": "سجل حكم التحكيم", "svc.4": "خدمة تقنية قناة التسوية",

      "i18n.draft": "مسودة",
      "common.sameorigin": "نفس المصدر", "i18n.switch": "تبديل اللغة",
      "mine.title": "صفحتي",
      "mine.desc": "مساحة خاصة بالعميل. يُحفظ أي محتوى تُدخله هنا في متصفحك المحلي فقط، ولا تستطيع المنصة قراءته أو رفعه أو الاطلاع عليه. لا تخزن هنا بيانات اعتماد أو مفاتيح خاصة بالغة الحساسية.",
      "mine.save": "حفظ محلياً",
      "mine.clear": "مسح المحتوى المحلي",
      "mine.private": "مساحة خاصة · غير مرئية للمنصة",
      "priv.title": "سياسة الخصوصية",
      "priv.desc": "<h3>١. النطاق</h3><p>تنطبق سياسة الخصوصية هذه على استخدامك لتطبيق واجهة البنية الرقمية MIZAN والواجهات المرافقة له. باستخدامك للتطبيق فإنك تؤكد أنك قرأت هذه السياسة ووافقت عليها. النسخة الحالية نموذج غير مدقق للتحقق على شبكة الاختبار فقط.</p><h3>٢. البيانات التي نحتفظ بها</h3><p>للحفاظ على فهرس خارج السلسلة لسجلات التسوية، يحتفظ الخادم بعناوين المحافظ التي تقدمها وعنوان الطرف المقابل والمبلغ والعملة ورقم السجل وتجزئة المعاملة على السلسلة والملاحظة ووقت الإنشاء والتحديث. تُستخدم هذه الحقول لعرض حالة التسوية والتحقق منها فقط، ولا تشمل الاسم أو رقم الهوية أو رقم الهاتف.</p><h3>٣. صفحتي محلية بالكامل</h3><p>أي محتوى تُدخله في «صفحتي» يُحفظ فقط في التخزين المحلي لمتصفحك. لا تجمع المنصة هذا المحتوى ولا ترفعه ولا تطلع عليه ولا يمكنها قراءته من الخادم. يمكنك حذفه في أي وقت عبر «مسح المحتوى المحلي». لا يُزامن هذا المحتوى عند مسح بيانات المتصفح أو تغيير الجهاز، فاحتفظ بنسخة بنفسك. لا تخزن مفاتيح خاصة أو عبارات استرداد أو بيانات بالغة الحساسية هناك.</p><h3>٤. طبيعة بيانات السلسلة</h3><p>تُسجَّل تسوية الضمان ورسوم الخدمة وتجزئات الإثبات على سلسلة عامة يستطيع أي شخص الاطلاع عليها، ولا يمكن حذفها أو تعديلها بعد الكتابة. لا تُدخل معلومات هوية شخصية في ملاحظات المعاملات أو حقول السلسلة. لا تتضمن بيانات السلسلة أبدًا محتوى «صفحتي».</p><h3>٥. خدمات الطرف الثالث</h3><p>يتفاعل التطبيق مع السلسلة عبر المحفظة والشبكة التي تختارها. لمزودي المحافظ ومشغلي عقد RPC سياسات خصوصية خاصة بهم، وهم مسؤولون عن البيانات التي يجمعونها. لا تصل المنصة إلى مفتاحك الخاص أو عبارة الاسترداد ولا توقع نيابة عنك.</p><h3>٦. الهوية والتحقق</h3><p>لا تجمع النسخة الحالية وثائق هوية أو أرقام هواتف أو عناوين بريد إلكتروني. إذا أُضيف التحقق من الهوية لاحقًا، فسيتولى مزود مستقل ذلك بعد إخطار منفصل وبموافقتك الصريحة، ولن يجمع التطبيق هذه البيانات بصمت.</p><h3>٧. الاحتفاظ وحقوقك</h3><p>تُحتفظ بسجلات الفهرس لأغراض التشغيل والتدقيق. يمكنك طلب تصدير أو حذف السجلات المتعلقة بك عبر فتح Issue في المستودع العام. محتوى «صفحتي» تحت سيطرتك الكاملة ويمكن تصديره أو مسحه في أي وقت، باستثناء ما يلزم القانون الاحتفاظ به.</p><h3>٨. التحديثات</h3><p>قد تُحدَّث هذه السياسة مع تطور المنتج، ويُنشر التحديث في هذه الصفحة. استمرار استخدامك للتطبيق يعني قبولك للسياسة المُحدَّثة.</p><h3>٩. التواصل</h3><p>للأسئلة المتعلقة بالخصوصية أو طلبات البيانات، افتح Issue على github.com/qihui1234/sidra-multilateral-rwa.</p>",
      "terms.title": "شروط الاستخدام",
      "terms.desc": "<h3>١. طبيعة الخدمة</h3><p>التطبيق نموذج غير مدقق لبنية رقمية للتسوية وإثبات الثقة على السلسلة، مُعد للتحقق على شبكة الاختبار والعرض فقط، ولا يُعد نصيحة استثمارية أو عرضًا أو أي التزام منتج. لا تحتفظ المنصة بأموال أو مخزون ولا تنسق شحنًا، والحالة المعتمدة هي العقد على السلسلة.</p><h3>٢. أهلية الاستخدام</h3><p>يجب أن تكون عمرك ١٨ عامًا على الأقل وكامل الأهلية القانونية، وألا تكون في نطاق قضاء يحظر الاستخدام أو يقيده. يجب أن يتوافق استخدامك مع القانون المعمول به، وألا يُستخدم لغسل الأموال أو الاحتيال أو جمع أموال غير قانوني أو أي غرض غير مشروع.</p><h3>٣. المحفظة والمفاتيح</h3><p>لا تحتفظ المنصة بالأموال ولا تحفظ مفتاحك الخاص أو عبارة الاسترداد. احفظ بيانات محفظتك جيدًا واحذر من التصيد والصفحات المقلدة. أي خسارة ناتجة عن فقدان المفاتيح أو تسريبها أو أخطاء في الإيقاع تقع على مسؤوليتك.</p><h3>٤. مخاطر الأموال والمعاملات</h3><p>معاملات السلسلة غير قابلة للإلغاء بعد الإرسال، فتحقق من العنوان والمبلغ والشبكة قبل الإقدام. قد تحتوي العقود الذكية على ثغرات لم تُكتشف، والتطبيق غير مدقق؛ وقد تسبب تقلبات الأسعار والسيولة ورسوم الغاز خسائر. لا تتحمل المنصة مخاطر إخلال الطرف المقابل أو عيوب العقود أو تقلبات السوق.</p><h3>٥. الضمان ورسوم الخدمة</h3><p>تُحفظ أموال التسوية وتُفرج عنها بموجب العقد على السلسلة حسب الشروط المتفق عليها، وتُجبي رسوم الخدمة بقواعد العقد إلى الحساب المحدد. الفهرس خارج السلسلة للعرض والبحث فقط ولا يغير ملكية الأصول على السلسلة أو حالتها.</p><h3>٦. الإثبات والمنازعات</h3><p>تُثبت تجزئة الإثبات على السلسلة أن ملفًا قُدّم في وقت معين وأن محتواه لم يُعدل، لكنها لا تثبت تلقائيًا صحة المحتوى أو قانونيته. تُجرى أحكام المنازعات واسترداد المبالغ بعد انقضاء المهلة بقواعد العقد، ونتائجها إجراءات تنفيذ على السلسلة ليست أحكامًا قضائية ولا تُغني عن سبل التقاضي.</p><h3>٧. رمز MIZAN</h3><p>صُمم رمز MIZAN كرمز منفعة للمشاركة في وظائف المنصة وحوكمتها، ولم يُصدر أي رمز في النسخة الحالية والصفحة المعنية للعرض المعلوماتي فقط. لا يوجد أي وعد بعائد ثابت أو حفظ رأس المال أو ارتفاع القيمة، ولا أرباح للمساهمين؛ الرمز ليس أسهمًا أو ديونًا أو منتجًا استثماريًا.</p><h3>٨. أطراف ثالثة وإخلاء مسؤولية</h3><p>المحافظ والسلاسل العامة وعقد RPC خارج سيطرة المنصة، وتقع أمانتها وتوافرها على عاتق مزوديها. وإلى أقصى حد يسمح به القانون، لا تتحمل المنصة مسؤولية الخسائر غير المباشرة أو فوات الربح أو فقدان البيانات.</p><h3>٩. تغيير الشروط</h3><p>قد تُحدَّث هذه الشروط مع تطور المنتج، ويُنشر التحديث في هذه الصفحة. استمرار استخدامك للتطبيق يعني قبولك للشروط المُحدَّثة.</p>",
      "footer.privacy": "سياسة الخصوصية",
      "footer.terms": "شروط الاستخدام",
    },

    fr: {
      "doc.title": "MIZAN · Infrastructure de règlement on-chain et de vérification de confiance",
      "doc.desc": "MIZAN — une infrastructure entièrement numérique de règlement et de vérification de confiance on-chain, construite sur Sidra Chain. La plateforme ne détient ni fonds ni stocks et n'organise aucune logistique.",
      "brand.alt": "MIZAN Jeton Balance · Infrastructure de règlement et de vérification de confiance on-chain",
      "brand.tag": "Jeton Balance · VERS UN COMMERCE ÉQUITABLE",
      "hdr.connect.a": "Connecter", "hdr.connect.b": "portefeuille", "hdr.connect.title": "Connecter le portefeuille",
      "hdr.notconnected": "Non connecté", "hdr.menu": "Ouvrir les sections", "hdr.lang": "Langue",

      "nav.g.overview": "Aperçu", "nav.g.core": "Services principaux", "nav.g.eco": "Écosystème et gouvernance", "nav.g.sys": "Système",
      "nav.overview": "Accueil", "nav.settlement": "Séquestre de règlement", "nav.attestation": "Attestation de confiance",
      "nav.dispute": "Litiges et arbitrage", "nav.token": "Jeton MIZAN", "nav.network": "Réseau et nœuds", "nav.settings": "Paramètres",
      "nav.state.ready": "Actif", "nav.state.soon": "Bientôt", "nav.state.planned": "Prévu",
      "nav.state.private": "Privé",
      "nav.mine": "Ma page",
      "nav.foot": "Infrastructure purement numérique · contenus complétés progressivement",

      "ov.intro": "MIZAN fournit des canaux de règlement entièrement numériques on-chain et des services d'attestation de confiance. La valeur circule directement entre les parties et les contrats intelligents ; la plateforme ne détient ni ne gère fonds, stocks ou logistique.",
      "ov.k.current": "Section actuelle", "ov.v.count": "8", "ov.s.count": "1 actif · 7 à compléter",
      "ov.k.wallet": "Portefeuille", "ov.s.wallet": "TP / MetaMask et autres portefeuilles EVM",
      "ov.k.orders": "Enregistrements de règlement", "ov.s.orders": "index hors chaîne · la chaîne fait foi",
      "ov.k.config": "Config. des contrats", "ov.v.config": "À charger", "ov.s.config": "Escrow / Fee / Treasury",
      "ov.quick.title": "Accès rapide",
      "ov.quick.settle.b": "⇄ Séquestre de règlement", "ov.quick.settle.s": "Créer · payer · libérer",
      "ov.quick.attest.b": "◈ Attestation de confiance", "ov.quick.attest.s": "Certificats de lot · ancrage de hash",
      "ov.quick.dispute.b": "⚖ Litiges", "ov.quick.dispute.s": "enregistrements auditables",
      "ov.skel.title": "Qu'est-ce que cette structure",
      "ov.skel.desc": "Les sections à gauche forment le cadre complet de l'application : les fonctions prêtes sont dans leur section, les autres affichent des emplacements réservés. Complicez le contenu section par section sans refonte. Toutes les sections gardent le positionnement « infrastructure purement numérique »—pas de vente de produits, ni stock, ni logistique.",

      "st.config.title": "Configuration on-chain",
      "st.escrow": "Contrat de séquestre (Escrow)", "st.fee": "Contrat de service (Fee)", "st.treasury": "Adresse du trésor (Treasury)",
      "st.load": "Charger les adresses de déploiement depuis le backend",
      "st.ph.addr": "0x...",
      "st.create.title": "① Créer un séquestre · la partie A verrouille la valeur du règlement",
      "st.counterparty": "Adresse de la partie B (Counterparty B)", "st.amount": "Montant (ETH)",
      "st.create.btn": "Créer le séquestre",
      "st.create.hint": "Crée uniquement un séquestre on-chain, sans biens physiques, stock ni logistique ; l'obligation commerciale sous-jacente est remplie par les parties elles-mêmes.",
      "st.fee.title": "② Payer les frais de service on-chain · prix fixe publié, indépendant du montant/durée",
      "st.service": "Type de service", "st.pay": "Payer les frais de service",
      "st.release.title": "③ Libérer le règlement · le contrat paie après confirmation de la partie",
      "st.dealid": "Numéro de règlement (Deal ID)", "st.release.btn": "Libérer le règlement",
      "st.orders.title": "Enregistrements · index hors chaîne", "st.refresh": "Actualiser", "st.loading": "Chargement...",
      "st.orders.hint": "Ceci est une vue d'index hors chaîne ; l'état authentique est le contrat on-chain.",

      "ph.ready": "Cadre prêt · contenu à venir", "ph.planned": "Prévu · pas dans cette version", "ph.net": "Prévu · en attente d'adresse testnet",
      "att.title": "Attestation de confiance",
      "att.desc": "Les résultats de vérification tiers et les certificats de lot sont ancrés en hash on-chain ; les données privées restent chiffrées hors chaîne. Les contrats `mintBatch` / `getBatch` sont prêts ; interface à venir.",
      "att.i1.b": "Frapper un certificat de lot", "att.i1.s": "mintBatch(inspectionHash) → batchId",
      "att.i2.b": "Consulter l'attestation", "att.i2.s": "getBatch(batchId) vérifie hash et propriété",
      "att.i3.b": "Liste blanche de vérificateurs", "att.i3.s": "Prévu · permissions et accès",
      "disp.title": "Litiges et arbitrage",
      "disp.desc": "L'ouverture de litige et les décisions sont toutes enregistrées on-chain comme trace neutre auditable. Les fonctions `dispute` / `arbitrate` / `timeoutRefund` sont prêtes.",
      "disp.i1.b": "Ouvrir un litige", "disp.i1.s": "dispute(dealId) · gel du paiement",
      "disp.i2.b": "Décision arbitrale", "disp.i2.s": "arbitrate(dealId, buyerWins)",
      "disp.i3.b": "Remboursement pour dépassement", "disp.i3.s": "timeoutRefund(dealId)",
      "tok.title": "Jeton MIZAN",
      "tok.desc": "Positionné comme jeton d'utilité : offre totale fixe, répartie selon le rôle et la contribution, utilisée pour les seuils d'accès et les avantages de l'écosystème. Aucun rendement garanti, aucune garantie de capital ou de valeur, ni dividende d'actionnaire.",
      "tok.i1.b": "Tokenomique", "tok.i1.s": "Offre et répartition · à concevoir",
      "tok.i2.b": "Seuil de détention", "tok.i2.s": "Utilité d'accès · à concevoir",
      "tok.i3.b": "Consultation du solde", "tok.i3.s": "Adresse du contrat à renseigner après déploiement",
      "net.title": "Réseau et nœuds",
      "net.desc": "Se connecter aux testnets / mainnet Sidra, afficher le chainId actuel et basculer en un clic. En attente du RPC testnet et des adresses de contrats.",
      "net.i1.b": "Changement de réseau", "net.i1.s": "wallet_switchEthereumChain · à configurer",
      "net.i2.b": "Représentants / nœuds régionaux", "net.i2.s": "Équipe de 5 pays · recrutement après lancement",
      "net.i3.b": "Explorateur de blocs", "net.i3.s": "Liens de vérification · en attente",
      "set.title": "Paramètres",
      "set.desc": "Base API, langue, thème, version et autres éléments système seront complétés progressivement. Base API actuelle : `{base}`.",
      "set.i1.b": "Base API", "set.i1.s": "même origine / override ?api=",
      "set.i2.b": "Langue", "set.i2.s": "5 langues · basculer ici ou en pied de page",
      "set.i3.b": "Version et avertissement", "set.i3.s": "Prévu",
      "set.lang.title": "Langue de l'interface / Language",

      "foot.text": "Exemple non audité · pour vérification testnet uniquement · la plateforme ne détient ni fonds ni stock ni logistique",
      "foot.draft": "L'arabe, le français et l'allemand sont des traductions automatiques en attente de relecture",

      "modal.title": "Choisir un portefeuille",
      "modal.desc": "Portefeuilles détectés ci-dessous—cliquez sur « Connecter » pour autoriser. TP / MetaMask / OKX sont des portefeuilles EVM qui se connectent directement à Sidra Chain ; les portefeuilles Bitcoin mainnet ne sont pas pris en charge. Si aucun portefeuille n'est détecté dans un navigateur mobile ordinaire, ouvrez cette page avec le navigateur intégré de TP / MetaMask / OKX.",
      "modal.cancel": "Annuler",

      "w.none.p1": "Aucun portefeuille détecté. C'est normal dans un navigateur mobile ordinaire—TP / MetaMask / OKX sont des applications autonomes qui ne s'injectent pas dans le navigateur ordinaire.",
      "w.none.p2": "Procédure correcte : ouvrez cette page avec le navigateur intégré de TP / MetaMask / OKX, le portefeuille sera détecté et se connectera automatiquement.",
      "w.none.p3": "(Sur ordinateur, installez l'extension du navigateur correspondante et actualisez.)",
      "w.get.tp": "Obtenir TP Wallet (TokenPocket)", "w.get.mm": "Obtenir MetaMask", "w.get.okx": "Obtenir OKX Wallet",
      "w.badge.tp": "Courant sur Sidra · TP", "w.badge.mm": "Courant sur Sidra · MetaMask", "w.badge.okx": "Courant sur Sidra · OKX",
      "w.connect": "Connecter →", "w.injected": "Portefeuille navigateur par défaut",

      "msg.connectfail": "Échec de connexion : ", "msg.fetchfail": "Échec du chargement : ", "msg.fail": "Échec : ",
      "msg.configloaded": "Adresses de déploiement chargées (chainId {x})", "msg.configured": "Configuré",
      "alert.connectfirst": "Connectez d'abord un portefeuille", "alert.noescrow": "Adresse du contrat de séquestre manquante", "alert.nofee": "Adresse du contrat de service manquante",
      "alert.badaddr": "Adresse de la partie B invalide", "alert.amountzero": "Le montant doit être supérieur à 0", "alert.nodealid": "Saisissez le Deal ID",
      "msg.sending": "Envoi de la transaction...", "msg.txsubmitted": "Transaction envoyée : ",
      "msg.created": "Séquestre créé · #{x} · tx {y}", "msg.createfail": "Échec de création : ",
      "msg.payfee": "Envoi de la transaction (frais {x} ETH)...", "msg.paid": "Frais payés · tx {x}", "msg.payfail": "Échec du paiement : ",
      "msg.released": "Règlement libéré · tx {x}", "msg.releasefail": "Échec de libération : ",
      "msg.noorders": "Aucun enregistrement pour l'instant", "msg.ordersfail": "Échec du chargement des enregistrements : ",
      "rec.prefix": "Règlement", "rec.partyA": "Partie A", "rec.partyB": "Partie B", "rec.unit": "",

      "svc.0": "Ancrage du résultat de vérification", "svc.1": "Frappe de certificat de lot (attestation numérique)", "svc.2": "Affichage prioritaire (service numérique)",
      "svc.3": "Enregistrement de décision arbitrale", "svc.4": "Service technique de canal de règlement",

      "mine.title": "Ma page",
      "mine.desc": "Espace client privé. Le contenu saisi ici est stocké uniquement dans le stockage local de votre navigateur ; la plateforme/l'officiel ne peut ni le lire, ni l'uploader, ni le consulter. N'y stockez pas d'identifiants ou de clés privées hautement sensibles.",
      "mine.save": "Enregistrer localement",
      "mine.clear": "Effacer le contenu local",
      "mine.private": "Espace privé · La plateforme ne voit pas",
      "priv.title": "Politique de confidentialité",
      "priv.desc": "<h3>1. Champ d'application</h3><p>La présente politique de confidentialité s'applique à votre utilisation de l'application front-end de l'infrastructure numérique MIZAN et de ses interfaces. En utilisant l'application, vous confirmez avoir lu et accepté cette politique. La version actuelle est un exemple non audité, réservé à la vérification sur testnet.</p><h3>2. Données conservées</h3><p>Pour tenir un index hors chaîne des enregistrements de règlement, le service conserve les adresses de portefeuille que vous soumettez, l'adresse de la contrepartie, le montant et la devise, l'identifiant de l'enregistrement, le hachage de transaction on-chain, la note ainsi que les horodatages de création et de mise à jour. Ces champs servent uniquement à afficher et vérifier l'état du règlement ; ils ne contiennent ni nom, ni numéro de pièce d'identité, ni numéro de téléphone.</p><h3>3. « Ma page » reste locale</h3><p>Tout ce que vous saisissez dans « Ma page » est stocké uniquement dans le stockage local de votre navigateur. La plateforme ne le collecte pas, ne le téléverse pas, ne le consulte pas et ne peut pas le lire depuis le serveur. Vous pouvez le supprimer à tout moment avec « Effacer le contenu local ». Ce contenu n'est pas synchronisé si vous effacez les données du navigateur ou changez d'appareil : faites votre propre sauvegarde. N'y stockez pas de clés privées, de phrases de récupération ou de données très sensibles.</p><h3>4. Caractère public des données on-chain</h3><p>Le séquestre de règlement, les frais de service et les hachages d'attestation sont inscrits sur une blockchain publique, consultables par tous et impossibles à supprimer ou modifier après écriture. N'inscrivez pas d'informations d'identité personnelle dans les notes de transaction ou les champs on-chain. Les données on-chain ne contiennent jamais le contenu de « Ma page ».</p><h3>5. Services tiers</h3><p>L'application interagit avec la blockchain via le portefeuille et le réseau de votre choix. Les fournisseurs de portefeuilles et les opérateurs de nœuds RPC ont leurs propres politiques de confidentialité et sont responsables des données qu'ils collectent. La plateforme ne reçoit jamais votre clé privée ni votre phrase de récupération et ne signe pas à votre place.</p><h3>6. Identité et KYC</h3><p>Cette version ne collecte ni pièce d'identité, ni numéro de téléphone, ni adresse e-mail. Si une vérification d'identité (KYC) est ajoutée plus tard, elle sera traitée par un prestataire indépendant après information distincte et consentement explicite ; l'application ne collectera jamais ces données silencieusement.</p><h3>7. Conservation et vos droits</h3><p>Les enregistrements de l'index sont conservés pour les besoins d'exploitation et d'audit. Vous pouvez demander l'export ou la suppression des données vous concernant en ouvrant un Issue dans le dépôt public. Le contenu de « Ma page » reste sous votre contrôle et peut être exporté ou effacé à tout moment, sauf conservation imposée par la loi.</p><h3>8. Mises à jour</h3><p>Cette politique peut évoluer avec le produit ; les mises à jour seront publiées sur cette page. Continuer à utiliser l'application vaut acceptation de la politique mise à jour.</p><h3>9. Contact</h3><p>Pour toute question de confidentialité ou demande de données, ouvrez un Issue sur github.com/qihui1234/sidra-multilateral-rwa.</p>",
      "terms.title": "Conditions d'utilisation",
      "terms.desc": "<h3>1. Nature du service</h3><p>L'application est un exemple non audité d'infrastructure numérique pour le règlement on-chain et la vérification de confiance, fourni uniquement pour validation sur testnet et démonstration. Elle ne constitue ni conseil en investissement, ni offre, ni engagement produit. La plateforme ne détient ni fonds ni stock et n'organise aucune logistique ; l'état faisant autorité est le contrat on-chain.</p><h3>2. Éligibilité</h3><p>Vous devez avoir au moins 18 ans, jouir de votre pleine capacité juridique et ne pas vous trouver dans une juridiction où l'utilisation est interdite ou restreinte. Votre usage doit respecter le droit applicable et ne pas servir au blanchiment, à la fraude, à une collecte illégale de fonds ou à toute autre fin illicite.</p><h3>3. Portefeuille et clés</h3><p>L'application ne conserve pas vos fonds et ne stocke jamais votre clé privée ni votre phrase de récupération. Gardez vos identifiants en sécurité et méfiez-vous du hameçonnage et des pages contrefaites. Les pertes dues à la perte ou à la divulgation des clés ou à une erreur de manipulation sont à votre charge.</p><h3>4. Risques financiers et transactionnels</h3><p>Les transactions on-chain sont irréversibles après soumission : vérifiez l'adresse, le montant et le réseau avant d'agir. Les contrats intelligents peuvent comporter des failles non découvertes et l'application n'est pas auditée. Les cours, la liquidité et les frais de gaz peuvent fluctuer et entraîner des pertes. La plateforme ne supporte ni le défaut de la contrepartie, ni les défauts de contrat, ni le risque de marché.</p><h3>5. Séquestre et frais de service</h3><p>Les fonds de règlement sont détenus et libérés par le contrat on-chain selon les conditions convenues, et les frais de service sont perçus selon les règles du contrat vers le compte désigné. L'index hors chaîne sert uniquement à l'affichage et à la recherche ; il ne modifie pas la propriété ni l'état des actifs on-chain.</p><h3>6. Attestation et litiges</h3><p>Un hachage d'attestation on-chain prouve seulement qu'un fichier a été soumis à un moment donné et que son contenu n'a pas été modifié ; il ne prouve pas automatiquement la véracité ou la licéité du contenu. Les arbitrages et remboursements pour expiration sont exécutés selon les règles du contrat : ce sont des actions on-chain, pas des décisions de justice, et elles ne remplacent pas les recours légaux.</p><h3>7. Jetons MIZAN</h3><p>Le jeton MIZAN est conçu comme un jeton d'utilité pour les fonctions et la gouvernance de l'écosystème ; aucune émission n'a eu lieu dans cette version et la page concernée est purement informative. Aucun rendement fixe, garantie de capital ou valorisation n'est promis, et aucun dividende d'actionnaire n'est versé. Le jeton n'est ni une action, ni une dette, ni un produit d'investissement.</p><h3>8. Tiers et exonérations</h3><p>Les portefeuilles, blockchains publiques et nœuds RPC échappent au contrôle de la plateforme ; leur disponibilité et leur sécurité relèvent de leurs fournisseurs. Dans la mesure maximale autorisée par la loi, la plateforme n'est pas responsable des pertes indirectes, des pertes de profit ou des pertes de données.</p><h3>9. Modifications</h3><p>Ces conditions peuvent évoluer avec le produit ; les mises à jour seront publiées sur cette page. Continuer à utiliser l'application vaut acceptation des conditions mises à jour.</p>",
      "footer.privacy": "Politique de confidentialité",
      "footer.terms": "Conditions d'utilisation",
      "i18n.draft": "brouillon",
      "common.sameorigin": "même origine", "i18n.switch": "Changer de langue"
    },

    de: {
      "doc.title": "MIZAN · On-Chain-Abrechnung & Vertrauensverifizierungs-Infrastruktur",
      "doc.desc": "MIZAN — eine vollständig digitale Infrastruktur für On-Chain-Abrechnung und Vertrauensverifizierung auf Sidra Chain. Die Plattform hält weder Gelder noch Inventar und organisiert keine Logistik.",
      "brand.alt": "MIZAN Waage-Token · On-Chain-Abrechnung & Vertrauensverifizierung",
      "brand.tag": "Waage-Token · FÜR FAIREN HANDEL",
      "hdr.connect.a": "Wallet", "hdr.connect.b": "verbinden", "hdr.connect.title": "Wallet verbinden",
      "hdr.notconnected": "Nicht verbunden", "hdr.menu": "Bereiche öffnen", "hdr.lang": "Sprache",

      "nav.g.overview": "Übersicht", "nav.g.core": "Kernfunktionen", "nav.g.eco": "Ökosystem & Governance", "nav.g.sys": "System",
      "nav.overview": "Start", "nav.settlement": "Abrechnungs-Treuhand", "nav.attestation": "Vertrauensbestätigung",
      "nav.dispute": "Streit & Schiedsverfahren", "nav.token": "MIZAN-Token", "nav.network": "Netzwerk & Knoten", "nav.settings": "Einstellungen",
      "nav.state.ready": " Aktiv", "nav.state.soon": "Bald", "nav.state.planned": "Geplant",
      "nav.state.private": "Privat",
      "nav.mine": "Meine Seite",
      "nav.foot": "Rein digitale Infrastruktur · Inhalte werden fortlaufend ergänzt",

      "ov.intro": "MIZAN bietet vollständig digitale On-Chain-Abrechnungskanäle und Vertrauensbestätigungs-Dienste. Wert fließt direkt zwischen den Parteien und Smart Contracts; die Plattform hält oder verwahrt weder Gelder, Inventar noch Logistik.",
      "ov.k.current": "Aktueller Bereich", "ov.v.count": "8", "ov.s.count": "1 aktiv · 7 offen",
      "ov.k.wallet": "Wallet", "ov.s.wallet": "TP / MetaMask und andere EVM-Wallets",
      "ov.k.orders": "Abrechnungsprotokolle", "ov.s.orders": "Off-Chain-Index · On-Chain maßgeblich",
      "ov.k.config": "Vertragskonfiguration", "ov.v.config": "Nicht geladen", "ov.s.config": "Escrow / Fee / Treasury",
      "ov.quick.title": "Schnellzugriff",
      "ov.quick.settle.b": "⇄ Abrechnungs-Treuhand", "ov.quick.settle.s": "Erstellen · zahlen · freigeben",
      "ov.quick.attest.b": "◈ Vertrauensbestätigung", "ov.quick.attest.s": "Chargenzertifikate · Hash-Verankerung",
      "ov.quick.dispute.b": "⚖ Streitfälle", "ov.quick.dispute.s": "prüfbare Streitprotokolle",
      "ov.skel.title": "Was ist dieses Gerüst",
      "ov.skel.desc": "Die Bereiche links bilden das vollständige App-Gerüst: fertige Funktionen liegen im jeweiligen Bereich, unfertige zeigen Platzhalter. Inhalte werden Bereich für Bereich ohne Neuaufbau ergänzt. Alle Bereiche behalten die Positionierung „reiner digitalen Infrastruktur“ – kein Produktverkauf, kein Inventar, keine Logistik.",

      "st.config.title": "On-Chain-Konfiguration",
      "st.escrow": "Treuhandvertrag (Escrow)", "st.fee": "Dienstvertrag (Fee)", "st.treasury": "Treasury-Adresse",
      "st.load": "Bereitstellungsadressen vom Backend laden",
      "st.ph.addr": "0x...",
      "st.create.title": "① Abrechnungs-Treuhand erstellen · Partei A sperrt Abrechnungswert",
      "st.counterparty": "Adresse Partei B (Counterparty B)", "st.amount": "Betrag (ETH)",
      "st.create.btn": "Abrechnungs-Treuhand erstellen",
      "st.create.hint": "Erstellt nur eine On-Chain-Treuhand, ohne physische Güter, Inventar oder Logistik; die zugrunde liegende Handelspflicht erfüllen die Parteien selbst.",
      "st.fee.title": "② On-Chain-Dienstgebühr zahlen · fester veröffentlicht Preis, unabhängig von Betrag/Dauer",
      "st.service": "Diensttyp", "st.pay": "Dienstgebühr zahlen",
      "st.release.title": "③ Abrechnung freigeben · Vertrag zahlt nach Bestätigung aus",
      "st.dealid": "Abrechnungsnummer (Deal ID)", "st.release.btn": "Abrechnung freigeben",
      "st.orders.title": "Abrechnungsprotokolle · Off-Chain-Index", "st.refresh": "Aktualisieren", "st.loading": "Lädt...",
      "st.orders.hint": "Dies ist eine Off-Chain-Index-Ansicht; maßgeblich ist der On-Chain-Vertrag.",

      "ph.ready": "Gerüst bereit · Inhalte folgen", "ph.planned": "Geplant · nicht in dieser Version", "ph.net": "Geplant · Testnet-Adresse ausstehend",
      "att.title": "Vertrauensbestätigung",
      "att.desc": "Ergebnisse externer Prüfungen und Chargenzertifikate werden als Hash on-chain verankert; Privatdaten bleiben off-chain verschlüsselt. Die Verträge `mintBatch` / `getBatch` sind bereit; Oberfläche folgt.",
      "att.i1.b": "Chargenzertifikat prägen", "att.i1.s": "mintBatch(inspectionHash) → batchId",
      "att.i2.b": "Bestätigung abfragen", "att.i2.s": "getBatch(batchId) prüft Hash & Zuordnung",
      "att.i3.b": "Prüfer-Whitelist", "att.i3.s": "Geplant · Berechtigungen & Zulassung",
      "disp.title": "Streit & Schiedsverfahren",
      "disp.desc": "Streitbeginn und Entscheidungen werden vollständig on-chain als prüfbares neutrales Protokoll erfasst. Die Funktionen `dispute` / `arbitrate` / `timeoutRefund` sind bereit.",
      "disp.i1.b": "Streit eröffnen", "disp.i1.s": "dispute(dealId) · Auszahlung einfrieren",
      "disp.i2.b": "Schiedsspruch", "disp.i2.s": "arbitrate(dealId, buyerWins)",
      "disp.i3.b": "Rückerstattung bei Fristablauf", "disp.i3.s": "timeoutRefund(dealId)",
      "tok.title": "MIZAN-Token",
      "tok.desc": "Positioniert als Utility-Token: feste Gesamtmenge, nach Rolle und Beitrag verteilt, für Zugangsschwellen und Ökosystem-Vorteile. Keine garantierte Rendite, kein Kapital- oder Wertsatz und keine Aktionärsdividende.",
      "tok.i1.b": "Tokenomik", "tok.i1.s": "Angebot & Verteilung · zu entwerfen",
      "tok.i2.b": "Halteschwelle", "tok.i2.s": "Zugangsnutzen · zu entwerfen",
      "tok.i3.b": "Guthaben abfragen", "tok.i3.s": "Vertragsadresse nach Bereitstellung eintragen",
      "net.title": "Netzwerk & Knoten",
      "net.desc": "Verbindung zu Sidra-Testnet / Mainnet, Anzeige der aktuellen chainId und Wechsel mit einem Klick. Wartet auf Testnet-RPC und Vertragsadressen.",
      "net.i1.b": "Netzwerkwechsel", "net.i1.s": "wallet_switchEthereumChain · zu konfigurieren",
      "net.i2.b": "Regionalvertreter / Knoten", "net.i2.s": "Team aus 5 Ländern · Rekrutierung nach Start",
      "net.i3.b": "Block-Explorer", "net.i3.s": "Verifizierungslinks · Bereitstellung offen",
      "set.title": "Einstellungen",
      "set.desc": "API-Basis, Sprache, Design, Version und weitere Systempunkte werden schrittweise ergänzt. Aktuelle API-Basis: `{base}`.",
      "set.i1.b": "API-Basis", "set.i1.s": "Same-Origin / ?api= Override",
      "set.i2.b": "Sprache", "set.i2.s": "5 Sprachen · hier oder im Footer wechseln",
      "set.i3.b": "Version & Haftungsausschluss", "set.i3.s": "Geplant",
      "set.lang.title": "Oberflächensprache / Language",

      "foot.text": "Ungeprüftes Beispiel · nur zur Testnet-Verifizierung · die Plattform hält keine Gelder, kein Inventar und keine Logistik",
      "foot.draft": "Arabisch, Französisch und Deutsch sind maschinell übersetzte Entwürfe, die noch der Korrektur bedürfen",

      "modal.title": "Wallet auswählen",
      "modal.desc": "Erkannte Wallets unten—klicken Sie auf „Verbinden“ zur Autorisierung. TP / MetaMask / OKX sind EVM-Wallets und verbinden sich direkt mit Sidra Chain; Bitcoin-Mainnet-Wallets werden nicht unterstützt. Wird im normalen Handy-Browser kein Wallet erkannt, öffnen Sie diese Seite mit dem In-App-Browser von TP / MetaMask / OKX.",
      "modal.cancel": "Abbrechen",

      "w.none.p1": "Kein Wallet erkannt. Im normalen Handy-Browser ist das normal—TP / MetaMask / OKX sind eigenständige Apps und injizieren nicht in normale Browser.",
      "w.none.p2": "Richtige Vorgehensweise: Öffnen Sie diese Seite mit dem In-App-Browser von TP / MetaMask / OKX, dann wird das Wallet automatisch erkannt und verbunden.",
      "w.none.p3": "(Auf dem Desktop installieren Sie die entsprechende Browser-Erweiterung und aktualisieren.)",
      "w.get.tp": "TP Wallet (TokenPocket) erhalten", "w.get.mm": "MetaMask erhalten", "w.get.okx": "OKX Wallet erhalten",
      "w.badge.tp": "Auf Sidra verbreitet · TP", "w.badge.mm": "Auf Sidra verbreitet · MetaMask", "w.badge.okx": "Auf Sidra verbreitet · OKX",
      "w.connect": "Verbinden →", "w.injected": "Standard-Browser-Wallet",

      "msg.connectfail": "Verbindung fehlgeschlagen: ", "msg.fetchfail": "Laden fehlgeschlagen: ", "msg.fail": "Fehlgeschlagen: ",
      "msg.configloaded": "Bereitstellungsadressen geladen (chainId {x})", "msg.configured": "Konfiguriert",
      "alert.connectfirst": "Zuerst Wallet verbinden", "alert.noescrow": "Treuhand-Vertragsadresse fehlt", "alert.nofee": "Dienst-Vertragsadresse fehlt",
      "alert.badaddr": "Ungültige Adresse Partei B", "alert.amountzero": "Betrag muss größer als 0 sein", "alert.nodealid": "Deal ID eingeben",
      "msg.sending": "Transaktion wird gesendet...", "msg.txsubmitted": "Transaktion gesendet: ",
      "msg.created": "Treuhand erstellt · #{x} · tx {y}", "msg.createfail": "Erstellung fehlgeschlagen: ",
      "msg.payfee": "Transaktion wird gesendet (Dienstgebühr {x} ETH)...", "msg.paid": "Dienstgebühr gezahlt · tx {x}", "msg.payfail": "Zahlung fehlgeschlagen: ",
      "msg.released": "Abrechnung freigegeben · tx {x}", "msg.releasefail": "Freigabe fehlgeschlagen: ",
      "msg.noorders": "Noch keine Abrechnungsprotokolle", "msg.ordersfail": "Laden der Protokolle fehlgeschlagen: ",
      "rec.prefix": "Abrechnung", "rec.partyA": "Partei A", "rec.partyB": "Partei B", "rec.unit": "",

      "svc.0": "Prüfergebnis on-chain verankern", "svc.1": "Chargenzertifikat prägen (digitale Bestätigung)", "svc.2": "Priorisierte Anzeige (digitaler Dienst)",
      "svc.3": "Schiedsentscheid-Protokoll", "svc.4": "Technischer Dienst des Abrechnungskanals",

      "i18n.draft": "Entwurf",
      "common.sameorigin": "Same-Origin", "i18n.switch": "Sprache wechseln",
      "mine.title": "Meine Seite",
      "mine.desc": "Privater Kundenbereich. Alle hier eingegebenen Daten werden ausschließlich lokal in Ihrem Browser gespeichert; die Plattform kann sie nicht lesen, übertragen oder einsehen. Bewahren Sie hier keine besonders sensiblen Zugangsdaten oder privaten Schlüssel auf.",
      "mine.save": "Lokal speichern",
      "mine.clear": "Lokalen Inhalt löschen",
      "mine.private": "Privater Bereich · für die Plattform unsichtbar",
      "priv.title": "Datenschutzerklärung",
      "priv.desc": "<h3>1. Geltungsbereich</h3><p>Diese Datenschutzerklärung gilt für Ihre Nutzung der Frontend-Anwendung der MIZAN-Infrastruktur und der zugehörigen Schnittstellen. Durch die Nutzung bestätigen Sie, diese Erklärung gelesen und akzeptiert zu haben. Die aktuelle Version ist ein nicht geprüftes Beispiel ausschließlich zur Validierung im Testnetz.</p><h3>2. Gespeicherte Daten</h3><p>Für den Off-Chain-Index der Abrechnungsdatensätze speichert der Dienst die von Ihnen übermittelten Wallet-Adressen, die Adresse der Gegenpartei, Betrag und Währung, die Datensatznummer, die On-Chain-Transaktions-Hash, die Notiz sowie Erstellungs- und Aktualisierungszeitpunkte. Diese Felder dienen nur der Anzeige und Prüfung des Abrechnungsstatus und enthalten keine Namen, Ausweisnummern oder Telefonnummern.</p><h3>3. „Meine Seite“ bleibt lokal</h3><p>Alles, was Sie auf „Meine Seite“ eingeben, wird ausschließlich im lokalen Speicher Ihres Browsers gespeichert. Die Plattform erhebt, überträgt und betrachtet diese Inhalte nicht und kann sie nicht vom Server aus lesen. Sie können sie jederzeit über „Lokale Inhalte löschen“ entfernen. Beim Löschen der Browserdaten oder Gerätewechsel werden sie nicht synchronisiert – erstellen Sie selbst eine Sicherung. Bewahren Sie dort keine privaten Schlüssel, Seed-Phrasen oder besonders sensiblen Daten auf.</p><h3>4. Öffentlichkeit der On-Chain-Daten</h3><p>Abrechnungs-Treuhand, Servicegebühren und Attestierungs-Hashes werden auf einer öffentlichen Blockchain gespeichert, sind für jedermann sichtbar und können nach dem Schreiben nicht gelöscht oder geändert werden. Tragen Sie keine personenbezogenen Daten in Transaktionsnotizen oder On-Chain-Felder ein. On-Chain-Daten enthalten niemals die Inhalte von „Meine Seite“.</p><h3>5. Dienste Dritter</h3><p>Die Anwendung kommuniziert über die von Ihnen gewählte Wallet und das gewählte Netz mit der Blockchain. Wallet-Anbieter und RPC-Betreiber haben eigene Datenschutzerklärungen und sind für ihre erhobenen Daten verantwortlich. Die Plattform erhält niemals Ihren privaten Schlüssel oder Ihre Seed-Phrase und signiert nicht in Ihrem Namen.</p><h3>6. Identität und KYC</h3><p>Diese Version erhebt keine Ausweisdokumente, Telefonnummern oder E-Mail-Adressen. Sollte später eine Identitätsprüfung (KYC) eingeführt werden, erfolgt sie durch einen unabhängigen Anbieter nach gesonderter Information und Ihrer ausdrücklichen Zustimmung; die Anwendung erhebt solche Daten niemals stillschweigend.</p><h3>7. Aufbewahrung und Ihre Rechte</h3><p>Die Indexdatensätze werden für Betrieb und Prüfung aufbewahrt. Sie können Export oder Löschung Ihrer Daten über ein Issue im öffentlichen Repository anfordern. Inhalte von „Meine Seite“ liegen vollständig in Ihrer Hand und können jederzeit exportiert oder gelöscht werden, sofern das Gesetz keine Aufbewahrung verlangt.</p><h3>8. Aktualisierungen</h3><p>Diese Erklärung kann sich mit dem Produkt weiterentwickeln; Aktualisierungen werden auf dieser Seite veröffentlicht. Die weitere Nutzung gilt als Zustimmung zur aktualisierten Erklärung.</p><h3>9. Kontakt</h3><p>Bei Datenschutzfragen oder Datenanfragen öffnen Sie bitte ein Issue unter github.com/qihui1234/sidra-multilateral-rwa.</p>",
      "terms.title": "Nutzungsbedingungen",
      "terms.desc": "<h3>1. Art des Dienstes</h3><p>Die Anwendung ist ein nicht geprüftes Beispiel digitaler Infrastruktur für On-Chain-Abrechnung und Vertrauensnachweise, ausschließlich zur Testnetz-Validierung und Demonstration. Sie ist keine Anlageberatung, kein Angebot und keine Produktzusage. Die Plattform hält keine Gelder, keinen Lagerbestand und organisiert keine Logistik; maßgeblich ist der On-Chain-Vertrag.</p><h3>2. Berechtigung</h3><p>Sie müssen mindestens 18 Jahre alt und voll geschäftsfähig sein und dürfen sich nicht in einer Rechtsordnung befinden, in der die Nutzung untersagt oder eingeschränkt ist. Ihre Nutzung muss dem geltenden Recht entsprechen und darf nicht Geldwäsche, Betrug, illegaler Geldbeschaffung oder anderen unrechtmäßigen Zwecken dienen.</p><h3>3. Wallet und Schlüssel</h3><p>Die Anwendung verwahrt keine Gelder und speichert niemals Ihren privaten Schlüssel oder Ihre Seed-Phrase. Bewahren Sie Ihre Wallet-Zugangsdaten sicher auf und achten Sie auf Phishing und gefälschte Seiten. Verluste durch verlorene oder preisgegebene Schlüssel oder durch Fehlbedienung tragen Sie selbst.</p><h3>4. Geld- und Transaktionsrisiken</h3><p>On-Chain-Transaktionen sind nach dem Absenden unwiderruflich; prüfen Sie Adresse, Betrag und Netz vorab. Smart Contracts können unentdeckte Schwachstellen enthalten und die Anwendung ist nicht geprüft. Kurse, Liquidität und Gas-Gebühren können schwanken und Verluste verursachen. Die Plattform trägt weder das Risiko eines Vertragsbruchs der Gegenpartei noch Vertragsfehler oder Marktrisiken.</p><h3>5. Treuhand und Servicegebühren</h3><p>Abrechnungsgelder werden vom On-Chain-Vertrag nach vereinbarten Bedingungen gehalten und freigegeben; Servicegebühren werden nach den Vertragsregeln auf das festgelegte Konto eingezogen. Der Off-Chain-Index dient nur der Anzeige und Suche und ändert weder Eigentum noch Status der On-Chain-Vermögenswerte.</p><h3>6. Attestierung und Streitfälle</h3><p>Eine On-Chain-Attestierungs-Hash belegt nur, dass eine Datei zu einem bestimmten Zeitpunkt eingereicht und ihr Inhalt nicht verändert wurde; sie beweist nicht automatisch die Richtigkeit oder Rechtmäßigkeit des Inhalts. Schiedsentscheidungen und Timeout-Erstattungen erfolgen nach den Vertragsregeln. Es handelt sich um On-Chain-Aktionen, nicht um gerichtliche Entscheidungen, und sie ersetzen keine Rechtsbehelfe.</p><h3>7. MIZAN-Token</h3><p>Der MIZAN-Token ist als Utility-Token für Funktionen und Governance des Ökosystems konzipiert; in dieser Version wurde kein Token ausgegeben, die entsprechende Seite dient nur der Information. Es werden weder feste Erträge noch Kapitalerhalt oder Wertzuwachs zugesagt, noch gibt es Aktionärsdividenden. Der Token ist weder Eigenkapital noch Schuld noch ein Anlageprodukt.</p><h3>8. Dritte und Haftungsausschluss</h3><p>Wallets, öffentliche Blockchains und RPC-Knoten liegen außerhalb der Kontrolle der Plattform; ihre Verfügbarkeit und Sicherheit liegen bei ihren Anbietern. Im gesetzlich zulässigen Umfang haftet die Plattform nicht für mittelbare Verluste, entgangenen Gewinn oder Datenverlust.</p><h3>9. Änderungen</h3><p>Diese Hinweise können sich mit dem Produkt weiterentwickeln; Aktualisierungen werden auf dieser Seite veröffentlicht. Die weitere Nutzung gilt als Zustimmung zu den aktualisierten Hinweisen.</p>",
      "footer.privacy": "Datenschutz",
      "footer.terms": "Nutzungsbedingungen",
    }
  };

  var current = DEFAULT_LANG;

  function normalize(code) {
    code = String(code || "").toLowerCase();
    if (code.indexOf("zh") === 0) return "zh";
    if (code.indexOf("ar") === 0) return "ar";
    if (code.indexOf("fr") === 0) return "fr";
    if (code.indexOf("de") === 0) return "de";
    if (code.indexOf("en") === 0) return "en";
    return null;
  }

  function getLang() { return current; }

  function isDraft(code) { return code === "ar" || code === "fr" || code === "de"; }

  function t(key, vars) {
    var table = DIC[current] || DIC[DEFAULT_LANG];
    var s = table[key];
    if (s == null) s = (DIC[DEFAULT_LANG] && DIC[DEFAULT_LANG][key]) || key;
    if (vars) {
      Object.keys(vars).forEach(function (k) {
        s = s.split("{" + k + "}").join(String(vars[k]));
      });
    }
    return s;
  }

  // 把 `code` 片段渲染成 <code>，其余文本转义，避免注入。
  function htmlValue(raw) {
    var out = "", i = 0, parts = String(raw).split("`");
    for (var p = 0; p < parts.length; p++) {
      if (p % 2 === 1) {
        out += "<code>" + escapeText(parts[p]) + "</code>";
      } else {
        out += escapeText(parts[p]);
      }
    }
    return out;
  }
  function escapeText(v) {
    return String(v).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  function applyI18n(root) {
    root = root || document;
    root.querySelectorAll("[data-i18n]").forEach(function (el) {
      el.textContent = t(el.getAttribute("data-i18n"));
    });
    root.querySelectorAll("[data-i18n-html]").forEach(function (el) {
      el.innerHTML = htmlValue(t(el.getAttribute("data-i18n-html")));
    });
    root.querySelectorAll("[data-i18n-title]").forEach(function (el) {
      el.setAttribute("title", t(el.getAttribute("data-i18n-title")));
    });
    root.querySelectorAll("[data-i18n-placeholder]").forEach(function (el) {
      el.setAttribute("placeholder", t(el.getAttribute("data-i18n-placeholder")));
    });
    root.querySelectorAll("[data-i18n-aria]").forEach(function (el) {
      el.setAttribute("aria-label", t(el.getAttribute("data-i18n-aria")));
    });
    // 语言选择器自身显示当前语言名
    root.querySelectorAll("[data-lang-select]").forEach(function (sel) {
      if (sel) sel.value = current;
    });
  }

  function syncDocument() {
    var meta = LANGS.filter(function (l) { return l.code === current; })[0] || LANGS[0];
    var html = document.documentElement;
    html.setAttribute("lang", current === "zh" ? "zh-CN" : current);
    html.setAttribute("dir", meta.dir);
    document.title = t("doc.title");
    var desc = document.querySelector('meta[name="description"]');
    if (desc) desc.setAttribute("content", t("doc.desc"));
  }

  function setLang(code) {
    var c = normalize(code);
    if (!c) return false;
    current = c;
    try { localStorage.setItem(STORE_KEY, c); } catch (_) {}
    syncDocument();
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", function () { applyI18n(document); });
    } else {
      applyI18n(document);
    }
    // 通知外部模块（如 app.js 重绘动态内容）
    try { window.dispatchEvent(new CustomEvent("mizan:langchange", { detail: { lang: c } })); } catch (_) {}
    return true;
  }

  function init() {
    var stored = null;
    try { stored = localStorage.getItem(STORE_KEY); } catch (_) {}
    current = normalize(stored) || DEFAULT_LANG;
    syncDocument();
  }

  // 首屏尽早同步 lang/dir，避免 RTL 闪烁
  init();

  global.MIZAN_I18N = {
    t: t,
    applyI18n: applyI18n,
    setLang: setLang,
    getLang: getLang,
    isDraft: isDraft,
    langs: LANGS,
    current: function () { return current; }
  };
})(window);
