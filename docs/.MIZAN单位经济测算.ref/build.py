# -*- coding: utf-8 -*-
"""MIZAN 平台单位经济测算表 — 从零生成工作簿"""
import json, os
from datetime import date
try:
    import openpyxl
except ImportError:
    import subprocess, sys
    subprocess.check_call([sys.executable, "-m", "pip", "install", "--quiet", "openpyxl>=3.1.0"])
    import openpyxl
from openpyxl import Workbook
from openpyxl.styles import Font, PatternFill, Alignment, Border, Side
from openpyxl.utils import get_column_letter

def xl_color(css_hex: str) -> str:
    value = css_hex.removeprefix("#").upper()
    if len(value) != 6:
        raise ValueError(f"Expected #RRGGBB, got: {css_hex}")
    return "FF" + value

XL_PRIMARY   = xl_color("#4472C4")
XL_PRIMARY_D = xl_color("#2F5597")
XL_HEADER_TXT = xl_color("#FFFFFF")
XL_INPUT     = xl_color("#D9E2F3")
XL_CALC      = xl_color("#F2F2F2")
XL_WARN      = xl_color("#FFEB9C")
XL_WARN_TXT  = xl_color("#9C6500")
XL_BAD_BG    = xl_color("#FFC7CE")
XL_BAD_TXT   = xl_color("#9C0006")
XL_OK_BG     = xl_color("#C6EFCE")
XL_OK_TXT    = xl_color("#006100")
XL_BORDER    = xl_color("#BFBFBF")

thin = Side(style="thin", color=XL_BORDER)
border = Border(left=thin, right=thin, top=thin, bottom=thin)
F_TITLE = Font(name="微软雅黑", size=14, bold=True, color=XL_PRIMARY_D)
F_HEAD  = Font(name="微软雅黑", size=10, bold=True, color=XL_HEADER_TXT)
F_SUB   = Font(name="微软雅黑", size=10, bold=True, color=XL_PRIMARY_D)
F_BODY  = Font(name="微软雅黑", size=10)
F_CALC  = Font(name="微软雅黑", size=10, italic=True, color=xl_color("#595959"))
FILL_HEAD  = PatternFill("solid", fgColor=XL_PRIMARY)
FILL_INPUT = PatternFill("solid", fgColor=XL_INPUT)
FILL_CALC  = PatternFill("solid", fgColor=XL_CALC)
AL_C = Alignment(horizontal="center", vertical="center", wrap_text=True)
AL_L = Alignment(horizontal="left", vertical="center", wrap_text=True)
AL_R = Alignment(horizontal="right", vertical="center")

FMT_USD = '"$"#,##0.00'
FMT_USD0 = '"$"#,##0'
FMT_ETH = '0.000" ETH"'
FMT_NUM = '#,##0'
FMT_PCT = '0.0%'

MAT = "F:/WorkBuddy/Workspaces/2026-12-05-18-40-30/.sheet-materials/20261207_103843"
OUT = "F:/WorkBuddy/sidra-multilateral-rwa/docs/MIZAN单位经济测算.xlsx"

wb = Workbook()

def title(ws, text, span):
    ws.merge_cells(start_row=1, start_column=1, end_row=1, end_column=span)
    c = ws.cell(row=1, column=1, value=text)
    c.font = F_TITLE; c.alignment = AL_L
    ws.row_dimensions[1].height = 26

# ============ Sheet 1: 参数与假设 ============
ws = wb.active
ws.title = "参数与假设"
title(ws, "MIZAN 单位经济测算 — 参数与假设（浅蓝底可改）", 5)
hdr = ["参数", "取值", "单位", "来源", "说明"]
for j, h in enumerate(hdr, 1):
    c = ws.cell(row=3, column=j, value=h); c.font = F_HEAD; c.fill = FILL_HEAD; c.alignment = AL_C; c.border = border
rows = [
    ["ETH 现价", 1445, "USD/ETH", "公开行情 2026-12-07", "测算基准价，波动大，可改"],
    ["检测上链费率", 0.001, "ETH", "MizanFee.sol", "固定费，不随金额/时间"],
    ["批次铸造费率", 0.001, "ETH", "MizanFee.sol", ""],
    ["优先展示费率", 0.002, "ETH", "MizanFee.sol", ""],
    ["争议仲裁费率", 0.003, "ETH", "MizanFee.sol", ""],
    ["结算通道费率", 0.001, "ETH", "MizanFee.sol", ""],
    ["建设预算合计", 30000, "USD", "MILESTONES.md", "5阶段/8个月，一次性"],
    ["建设周期", 8, "月", "MILESTONES.md", ""],
    ["团队规模", 14, "职位", "WHITEPAPER.md", "5国节点+9职能"],
    ["月固定运营成本", 15000, "USD/月", "测算假设", "团队+服务器+法务+市场，需按实际改"],
]
for i, r in enumerate(rows, 4):
    for j, v in enumerate(r, 1):
        c = ws.cell(row=i, column=j, value=v); c.font = F_BODY; c.alignment = AL_L if j in (1,4,5) else AL_R; c.border = border
        if j == 2: c.fill = FILL_INPUT
ws["B4"].number_format = FMT_USD0
for rr in (5,6,7,8,9): ws.cell(row=rr, column=2).number_format = FMT_ETH
for rr in (10,12,13): ws.cell(row=rr, column=2).number_format = FMT_USD0
ws["B11"].number_format = FMT_NUM
ws.column_dimensions["A"].width = 20
ws.column_dimensions["B"].width = 14
ws.column_dimensions["C"].width = 12
ws.column_dimensions["D"].width = 22
ws.column_dimensions["E"].width = 34
ws.freeze_panes = "A4"

# ============ Sheet 2: 收入侧 ============
ws = wb.create_sheet("收入侧")
title(ws, "收入侧 — 5 项服务单次收入（按 ETH 现价折算）", 6)
hdr = ["服务", "费率(ETH)", "折合USD", "建议付费方", "月频次假设", "月收入贡献(USD)"]
for j, h in enumerate(hdr, 1):
    c = ws.cell(row=3, column=j, value=h); c.font = F_HEAD; c.fill = FILL_HEAD; c.alignment = AL_C; c.border = border
svc = [
    ["检测上链", "='参数与假设'!B5", "卖家"],
    ["批次铸造", "='参数与假设'!B6", "卖家"],
    ["优先展示", "='参数与假设'!B7", "卖家"],
    ["争议仲裁", "='参数与假设'!B8", "败诉方/平台"],
    ["结算通道", "='参数与假设'!B9", "卖家"],
]
freq = [300, 200, 150, 20, 500]
for i, (name, fee_ref, payer) in enumerate(svc, 4):
    ws.cell(row=i, column=1, value=name)
    ws.cell(row=i, column=2, value=fee_ref)
    ws.cell(row=i, column=3, value=f"=B{i}*'参数与假设'!$B$4")
    ws.cell(row=i, column=4, value=payer)
    ws.cell(row=i, column=5, value=freq[i-4])
    ws.cell(row=i, column=6, value=f"=C{i}*E{i}")
    for j in range(1,7):
        c = ws.cell(row=i, column=j); c.font = F_BODY; c.border = border
        c.alignment = AL_L if j in (1,4) else AL_R
    ws.cell(row=i, column=2).number_format = FMT_ETH
    ws.cell(row=i, column=3).number_format = FMT_USD
    ws.cell(row=i, column=5).number_format = FMT_NUM
    ws.cell(row=i, column=6).number_format = FMT_USD
    ws.cell(row=i, column=5).fill = FILL_INPUT
    ws.cell(row=i, column=6).fill = FILL_CALC
# 合计行 第9行
ws.cell(row=9, column=1, value="合计").font = F_SUB
ws.cell(row=9, column=1).fill = FILL_HEAD; ws.cell(row=9, column=1).font = F_HEAD
for j in range(2,7):
    c = ws.cell(row=9, column=j); c.fill = FILL_HEAD; c.font = F_HEAD; c.border = border
ws.cell(row=9, column=5, value="=SUM(E4:E8)").number_format = FMT_NUM
ws.cell(row=9, column=6, value="=SUM(F4:F8)").number_format = FMT_USD
ws.cell(row=9, column=5).alignment = AL_R; ws.cell(row=9, column=6).alignment = AL_R
ws.cell(row=9, column=5).font = F_HEAD; ws.cell(row=9, column=6).font = F_HEAD
ws.cell(row=11, column=1, value="注：频次为测算假设（月度），可在浅蓝底单元格修改；费率真实来自合约。").font = F_CALC
ws.merge_cells("A11:F11")
for col, w in zip("ABCDEF", [16,12,12,16,14,20]):
    ws.column_dimensions[col].width = w
ws.freeze_panes = "A4"

# ============ Sheet 3: 成本侧 ============
ws = wb.create_sheet("成本侧")
title(ws, "成本侧 — 一次性建设 + 月度运营", 5)
ws.cell(row=3, column=1, value="A. 一次性建设成本（8个月，来自 MILESTONES.md）").font = F_SUB
hdr = ["阶段", "名称", "预算(USD)", "周期(月)", "说明"]
for j, h in enumerate(hdr, 1):
    c = ws.cell(row=4, column=j, value=h); c.font = F_HEAD; c.fill = FILL_HEAD; c.alignment = AL_C; c.border = border
stages = [
    [1,"研究与合规框架",8000,2],
    [2,"MVP 发展",6000,2],
    [3,"试点启动与用户测试",5000,1.5],
    [4,"扩展基础设施与安全性",5000,1.5],
    [5,"完整平台启动与市场推广",6000,1],
]
for i, s in enumerate(stages, 5):
    vals = s + [""]
    for j, v in enumerate(vals, 1):
        c = ws.cell(row=i, column=j, value=v); c.font = F_BODY; c.border = border
        c.alignment = AL_L if j==2 else AL_R
    ws.cell(row=i, column=3).number_format = FMT_USD0
ws.cell(row=10, column=1, value="合计").font = F_HEAD
ws.cell(row=10, column=1).fill = FILL_HEAD
for j in range(2,6):
    c = ws.cell(row=10, column=j); c.fill = FILL_HEAD; c.font = F_HEAD; c.border = border
ws.cell(row=10, column=3, value="=SUM(C5:C9)").number_format = FMT_USD0
ws.cell(row=10, column=4, value="=SUM(D5:D9)").number_format = FMT_NUM
ws.cell(row=10, column=3).font = F_HEAD; ws.cell(row=10, column=4).font = F_HEAD
ws.cell(row=10, column=3).alignment = AL_R; ws.cell(row=10, column=4).alignment = AL_R

ws.cell(row=12, column=1, value="B. 月度运营成本（测算假设，需按实际调整）").font = F_SUB
hdr2 = ["成本项", "月金额(USD)", "说明"]
for j, h in enumerate(hdr2, 1):
    c = ws.cell(row=13, column=j, value=h); c.font = F_HEAD; c.fill = FILL_HEAD; c.alignment = AL_C; c.border = border
opex = [
    ["团队薪酬", 9000, "14职位按兼职/代币激励折算，全职需上调"],
    ["服务器与基础设施", 1000, "节点、RPC、存储"],
    ["法务/审计/合规", 2000, "教法顾问、安全审计摊销"],
    ["市场推广", 2000, "拉新、节点招募"],
    ["其他杂项", 1000, ""],
]
for i, o in enumerate(opex, 14):
    for j, v in enumerate(o, 1):
        c = ws.cell(row=i, column=j, value=v); c.font = F_BODY; c.border = border
        c.alignment = AL_L if j in (1,3) else AL_R
    ws.cell(row=i, column=2).number_format = FMT_USD0
    ws.cell(row=i, column=2).fill = FILL_INPUT
ws.cell(row=19, column=1, value="月固定成本合计").font = F_HEAD
ws.cell(row=19, column=1).fill = FILL_HEAD
for j in range(2,4):
    c = ws.cell(row=19, column=j); c.fill = FILL_HEAD; c.font = F_HEAD; c.border = border
ws.cell(row=19, column=2, value="=SUM(B14:B18)").number_format = FMT_USD0
ws.cell(row=19, column=2).alignment = AL_R
for col, w in zip("ABCDE", [22,16,16,12,36]):
    ws.column_dimensions[col].width = w
ws.freeze_panes = "A4"

# ============ Sheet 4: 盈亏平衡 ============
ws = wb.create_sheet("盈亏平衡")
title(ws, "盈亏平衡 — 每月要多少笔交易才能覆盖成本", 5)
ws.cell(row=3, column=1, value="核心测算").font = F_SUB
hdr = ["指标", "数值", "单位", "说明"]
for j, h in enumerate(hdr, 1):
    c = ws.cell(row=4, column=j, value=h); c.font = F_HEAD; c.fill = FILL_HEAD; c.alignment = AL_C; c.border = border
be = [
    ["月固定运营成本", "='成本侧'!B19", "USD/月", "来自成本侧"],
    ["月收入合计(基准情景)", "='收入侧'!F9", "USD/月", "来自收入侧"],
    ["月净损益", "=B6-B5", "USD/月", "正=盈利 负=亏损"],
    ["加权平均单次收入", "=IF(OR('收入侧'!E9=\"\",'收入侧'!E9=0),\"\",'收入侧'!F9/'收入侧'!E9)", "USD/笔", "总收入÷总笔数，分母保护"],
    ["盈亏平衡所需月交易笔数", "=IF(OR(B8=\"\",B8=0),\"\",B5/B8)", "笔/月", "月成本÷单次收入，分母保护"],
    ["当前假设月交易笔数", "='收入侧'!E9", "笔/月", ""],
    ["达成率", "=IF(OR(B10=\"\",B10=0),\"\",B9/B10)", "", "当前笔数÷平衡笔数"],
]
for i, r in enumerate(be, 5):
    for j, v in enumerate(r, 1):
        c = ws.cell(row=i, column=j, value=v); c.font = F_BODY; c.border = border
        c.alignment = AL_L if j in (1,4) else AL_R
    ws.cell(row=i, column=2).fill = FILL_CALC
ws["B5"].number_format = FMT_USD0
ws["B6"].number_format = FMT_USD
ws["B7"].number_format = FMT_USD
ws["B8"].number_format = FMT_USD
ws["B9"].number_format = FMT_NUM
ws["B10"].number_format = FMT_NUM
ws["B11"].number_format = FMT_PCT
# 条件格式：净损益负数标红，达成率<100%标红
from openpyxl.formatting.rule import CellIsRule
ws.conditional_formatting.add("B7", CellIsRule(operator="lessThan", formula=["0"], fill=PatternFill("solid", fgColor=XL_BAD_BG), font=Font(color=XL_BAD_TXT)))
ws.conditional_formatting.add("B7", CellIsRule(operator="greaterThanOrEqual", formula=["0"], fill=PatternFill("solid", fgColor=XL_OK_BG), font=Font(color=XL_OK_TXT)))
ws.conditional_formatting.add("B11", CellIsRule(operator="lessThan", formula=["1"], fill=PatternFill("solid", fgColor=XL_BAD_BG), font=Font(color=XL_BAD_TXT)))
ws.conditional_formatting.add("B11", CellIsRule(operator="greaterThanOrEqual", formula=["1"], fill=PatternFill("solid", fgColor=XL_OK_BG), font=Font(color=XL_OK_TXT)))

ws.cell(row=14, column=1, value="敏感性分析 — 若只靠单一费率").font = F_SUB
hdr3 = ["情景", "单次收入(USD)", "月成本(USD)", "平衡笔数/月", "现实性"]
for j, h in enumerate(hdr3, 1):
    c = ws.cell(row=15, column=j, value=h); c.font = F_HEAD; c.fill = FILL_HEAD; c.alignment = AL_C; c.border = border
scen = [
    ["只收检测上链 0.001ETH", "='参数与假设'!B5*'参数与假设'!B4"],
    ["只收结算通道 0.001ETH", "='参数与假设'!B9*'参数与假设'!B4"],
    ["只收优先展示 0.002ETH", "='参数与假设'!B7*'参数与假设'!B4"],
]
for i, s in enumerate(scen, 16):
    ws.cell(row=i, column=1, value=s[0])
    ws.cell(row=i, column=2, value=s[1])
    ws.cell(row=i, column=3, value="=$B$5")
    ws.cell(row=i, column=4, value=f'=IF(OR(B{i}="",B{i}=0),"",C{i}/B{i})')
    ws.cell(row=i, column=5, value="需极高交易量")
    for j in range(1,6):
        c = ws.cell(row=i, column=j); c.font = F_BODY; c.border = border
        c.alignment = AL_L if j in (1,5) else AL_R
    ws.cell(row=i, column=2).number_format = FMT_USD
    ws.cell(row=i, column=3).number_format = FMT_USD0
    ws.cell(row=i, column=4).number_format = FMT_NUM
for col, w in zip("ABCDE", [26,18,16,18,20]):
    ws.column_dimensions[col].width = w
ws.freeze_panes = "A4"

# ============ Sheet 5: 关键结论 ============
ws = wb.create_sheet("关键结论")
title(ws, "关键结论 — 平台能不能靠服务费活", 3)
concl = [
    ["1. 服务费扮演什么角色", "按合约实际费率（0.001~0.003 ETH，约 $1.45~$4.34/笔），单笔收入很低。服务费只能覆盖边际成本+小额盈余，撑不起整个平台运营。"],
    ["2. 谁该付费", "建议主体向卖家收（上架/展示/铸造/结算通道），买家只在自己要求的增值服务付费。当前合约 pay() 不校验调用者，前端是买家在付 — 与建议错配，需改合约。"],
    ["3. 平台靠什么活", "三条腿：①服务费走量 ②节点年费（固定、稳定现金流）③生态/赞助资金。单靠服务费，按当前费率需月交易量达数千至上万笔才能盈亏平衡，早期不现实。"],
    ["4. 建设期怎么算", "里程碑预算合计 $30,000/8个月，平均 $3,750/月。这段是投入期，收入几乎为零，靠出资/赞助覆盖，不指望服务费。"],
    ["5. 分红这件事", "代币四分法分的是 MIZAN 代币份额，不是现金分红权。文档明确不承诺回报。持币人≠股东，无自动分红权。若要分红，需另建法律实体+治理规则+教法意见，不是改合约能解决。"],
    ["6. 投 SDA 图什么", "若完全无回报预期，理性人不会投。可行逻辑：治理权+生态使用权+代币增值的可能性（不承诺）。要让人愿意投，必须把'权益'讲清楚，而不是空谈'份额'。"],
]
ws.cell(row=3, column=1, value="议题").font = F_HEAD; ws.cell(row=3, column=1).fill = FILL_HEAD
ws.cell(row=3, column=2, value="结论").font = F_HEAD; ws.cell(row=3, column=2).fill = FILL_HEAD
ws.cell(row=3, column=1).alignment = AL_C; ws.cell(row=3, column=2).alignment = AL_C
ws.cell(row=3, column=1).border = border; ws.cell(row=3, column=2).border = border
for i, (k, v) in enumerate(concl, 4):
    a = ws.cell(row=i, column=1, value=k); a.font = F_SUB; a.alignment = AL_L; a.border = border; a.fill = FILL_CALC
    b = ws.cell(row=i, column=2, value=v); b.font = F_BODY; b.alignment = AL_L; b.border = border
    ws.row_dimensions[i].height = 60
ws.column_dimensions["A"].width = 24
ws.column_dimensions["B"].width = 92

wb.properties.title = "MIZAN单位经济测算"
wb.save(OUT)
print("SAVED:", OUT)
print("SHEETS:", wb.sheetnames)
