"""Build the menu / shop / business design template (AUM2-CHG-159; cost / market / premium ceiling checks AUM2-CHG-160).

Usage: python3 tools/build-design-template.py docs/menu-business-design/design-template-v1.xlsx
Reads the game data in data/ so the sheets of existing ingredients and menus match the game.
Rules for the template: docs/menu-business-design/README.md
"""
import json, glob, sys, datetime
from pathlib import Path
from openpyxl import Workbook
from openpyxl.styles import Font, PatternFill, Alignment, Border, Side
from openpyxl.worksheet.datavalidation import DataValidation
from openpyxl.formatting.rule import FormulaRule
from openpyxl.comments import Comment
from openpyxl.utils import get_column_letter as L

R = str(Path(__file__).resolve().parents[1]) + '/'
OUT = sys.argv[1]
F = 'Arial'
fnt = Font(name=F, size=10)
bold = Font(name=F, size=10, bold=True)
hdr_font = Font(name=F, size=10, bold=True, color='FFFFFF')
title_font = Font(name=F, size=14, bold=True)
blue = Font(name=F, size=10, color='0000FF')
HDR = PatternFill('solid', fgColor='305496')
INP = PatternFill('solid', fgColor='FFF2CC')   # fill in
CALC = PatternFill('solid', fgColor='E2EFDA')  # formula
EX = PatternFill('solid', fgColor='EDEDED')    # example
REF = PatternFill('solid', fgColor='DDEBF7')
RED = PatternFill('solid', fgColor='F8CBAD')
thin = Side(style='thin', color='BFBFBF')
box = Border(left=thin, right=thin, top=thin, bottom=thin)
wrap = Alignment(wrap_text=True, vertical='top')

def style_all(ws):
    for row in ws.iter_rows():
        for c in row:
            if c.font is None or c.font.name != F:
                c.font = Font(name=F, size=c.font.size if c.font and c.font.size else 10, bold=c.font.bold if c.font else False, color=c.font.color if c.font else None)

def header(ws, row, cols, widths=None):
    for i, h in enumerate(cols, 1):
        c = ws.cell(row=row, column=i, value=h)
        c.font = hdr_font; c.fill = HDR; c.alignment = Alignment(wrap_text=True, vertical='center'); c.border = box
    if widths:
        for i, w in enumerate(widths, 1):
            ws.column_dimensions[L(i)].width = w
    ws.freeze_panes = ws.cell(row=row + 1, column=1)

def title(ws, text, sub=None):
    ws['A1'] = text; ws['A1'].font = title_font
    if sub:
        ws['A2'] = sub; ws['A2'].font = Font(name=F, size=10, italic=True, color='595959')

# ---------- data ----------
opts = []
cat_name = {}
for f in sorted(glob.glob(R + 'data/ingredients/*.json')):
    d = json.load(open(f)); cat_name[d['category']] = d['nameTh']
    for o in d['options']:
        o['_cat'] = d['category']; opts.append(o)
products = []
for f in sorted(glob.glob(R + 'data/products/*.json')):
    d = json.load(open(f))
    for p in d['products']:
        p['_biz'] = d['businessTypeId']; products.append(p)
biz = {}
for f in sorted(glob.glob(R + 'data/businesses/*.json')):
    b = json.load(open(f)); biz[b['businessTypeId']] = b
events = json.load(open(R + 'data/events.json'))
supply_of = {p: c['id'] for c in events['supplyCategories'] for p in c['parents']}
harvest = {h['parentIngredientId']: h['startMonth'] for h in events['harvest']}
equip = json.load(open(R + 'data/equipment.json'))
market = json.load(open(R + 'data/market.json'))
ceil = market['premiumCeiling']
SEG = [('school_student','นักเรียน',18),('white_collar','พนักงานออฟฟิศ',12),('blue_collar','ผู้ใช้แรงงาน',16),('lower_income_family','ครอบครัวชนชั้นล่าง',20),('middle_income_family','ครอบครัวชนชั้นกลาง',14),('food_enthusiast','นักชิม',8),('health_conscious','คนรักสุขภาพ',8),('tourist','นักท่องเที่ยว',10),('homemaker','พ่อบ้าน/แม่บ้าน',14),('university_student','นักศึกษา',16),('wealthy_family','ครอบครัวเศรษฐี',6),('senior_citizen','ผู้สูงอายุ',12)]
WEA = [('sunny','แดดดี'),('normal','ปกติ'),('drizzle','ฝนตกปรอยๆ'),('thunderstorm','ฝนฟ้าคะนอง'),('heavy_rain','ฝนตกหนัก'),('storm','พายุ'),('typhoon','พายุไต้ฝุ่น'),('hail','ลูกเห็บตก'),('hot','ร้อนจัด'),('cold','หนาวเย็น'),('fog','หมอกลงบางๆ'),('dust','ฝุ่นเริ่มสูง'),('smog','ฝุ่นอันตราย')]
FAM = [('grill','เตาย่าง'),('stove','เตาผัด'),('blender','เครื่องปั่น'),('shaver','เครื่องไสน้ำแข็ง'),('juicer','เครื่องสกัดเย็น'),('espresso_machine','เครื่องชงเอสเปรสโซ'),('mortar','ครก'),('foam_mixer','เครื่องตีครีมชีส (ไม่มีกำลังผลิต)'),('toaster','เครื่องปิ้งขนมปัง (ไม่มีกำลังผลิต)')]

wb = Workbook()

# ---------- ค่าที่อนุญาต ----------
va = wb.active; va.title = 'ค่าที่อนุญาต'
title(va, 'ค่าที่อนุญาต (ใช้ทำรายการให้เลือก ห้ามแก้)', 'ทุกช่องที่มีรายการให้เลือกในแทบอื่นดึงจากแทบนี้')
lists = {
    'ธุรกิจ (businessTypeId)': list(biz.keys()) + ['(ธุรกิจใหม่ ใส่รหัสเอง)'],
    'หน่วยขาย (sellUnit)': ['box', 'cup', 'set'],
    'ประเภทเครื่อง (family)': [f for f, _ in FAM],
    'ชื่อประเภทเครื่อง': [n for _, n in FAM],
    'หน่วยในสูตร': ['g', 'ml'],
    'หน่วยซื้อ': ['kg', 'L', 'tray'],
    'การเก็บ (storageClass)': ['fresh', 'dry'],
    'ดาว': [1, 2, 3],
    'ตัวคูณผลกระทบ': [1, 2, 3, 5],
    'หมวดวัตถุดิบ': list(cat_name.keys()),
    'ชื่อหมวด': list(cat_name.values()),
    'กลุ่มเหตุการณ์ราคา': [c['id'] for c in events['supplyCategories']] + ['none'],
    'แบบร้าน (serviceStyle)': ['takeaway', 'dine_in'],
    'จุดวางเครื่อง (spot)': ['counter_1', 'counter_2', 'floor_1', 'floor_2'],
    'ใช่/ไม่ใช่': ['Y', 'N'],
}
col = 1; ranges = {}
for name, vals in lists.items():
    c = va.cell(row=4, column=col, value=name); c.font = hdr_font; c.fill = HDR; c.alignment = Alignment(wrap_text=True)
    for i, v in enumerate(vals):
        va.cell(row=5 + i, column=col, value=v).font = fnt
    ranges[name] = f"'ค่าที่อนุญาต'!${L(col)}$5:${L(col)}${4 + len(vals)}"
    va.column_dimensions[L(col)].width = 22
    col += 1
# constants block
kc = col + 1
va.cell(row=4, column=kc, value='ค่าคงที่ที่สูตรใช้').font = hdr_font; va.cell(row=4, column=kc).fill = HDR
va.cell(row=4, column=kc + 1, value='ค่า').font = hdr_font; va.cell(row=4, column=kc + 1).fill = HDR
va.cell(row=4, column=kc + 2, value='ที่มา').font = hdr_font; va.cell(row=4, column=kc + 2).fill = HDR
consts = [('ตัวคูณ 1 ดาว', 0.4, 'data/ingredients (ทุกตัว 1 ดาว = 0.4)'), ('ตัวคูณ 2 ดาว', 0.5, 'data/ingredients'), ('ตัวคูณ 3 ดาว', 0.6, 'data/ingredients'),
          ('ขนาดหน่วยซื้อ kg หรือ L', 1000, 'src/config/ingredients.ts'), ('ขนาดแผงไข่ (g)', 1800, '30 ฟอง × 60 g'),
          ('กล่องโฟม (บาท/ใบ)', 0.5, 'data/packaging.json ระดับ 1'), ('ถุงพลาสติกบาง (บาท/ใบ)', 0.3, 'data/packaging.json ระดับ 1'), ('แก้วพลาสติกบาง (บาท/ใบ)', 0.5, 'data/packaging.json ระดับ 1'),
          ('ต้นทุนต่ำสุดที่ยอมรับ (สัดส่วน)', 0.30, 'Aum 2026-12-06: เวอร์ชันธรรมดา 30–60%'), ('ต้นทุนสูงสุดที่ยอมรับ (สัดส่วน)', 0.60, 'Aum 2026-12-06: เวอร์ชันธรรมดา 30–60%'),
          ('ต้นทุนสูงสุดของเวอร์ชันแพงสุด (สัดส่วน)', 0.70, 'Aum 2026-12-06: ใช้วัตถุดิบแพงได้ถึง 70% ขาดทุนเป็นทางเลือกของผู้เล่น'),
          ('ราคาตลาดห่างได้ไม่เกิน (สัดส่วน)', 0.30, 'Aum 2026-12-06: เทียบเฉพาะเวอร์ชันธรรมดา')]
K = {}
for i, (n, v, s) in enumerate(consts):
    r = 5 + i
    va.cell(row=r, column=kc, value=n).font = fnt
    c = va.cell(row=r, column=kc + 1, value=v); c.font = blue
    if 'สัดส่วน' in n: c.number_format = '0%'
    va.cell(row=r, column=kc + 2, value=s).font = fnt
    K[n] = f"'ค่าที่อนุญาต'!${L(kc + 1)}${r}"
va.column_dimensions[L(kc)].width = 30; va.column_dimensions[L(kc + 2)].width = 36
# premium ceiling (AUM2-CHG-160): group ceiling × plain price, commercial-area mix, one step table
pc = kc + 4
for j, h in enumerate(['กลุ่มลูกค้า', 'เพดาน (เท่าของราคาธรรมดา)', 'สัดส่วนในย่านธุรกิจ (%)']):
    c = va.cell(row=4, column=pc + j, value=h); c.font = hdr_font; c.fill = HDR; c.alignment = Alignment(wrap_text=True)
mix = market['segmentCompositionPct']['commercial']
for i, (sid, th, _) in enumerate(SEG):
    r = 5 + i
    va.cell(row=r, column=pc, value=th).font = fnt
    c = va.cell(row=r, column=pc + 1, value=ceil['ceilingMultiplierPct'][sid] / 100); c.font = blue; c.number_format = '0.0'
    c = va.cell(row=r, column=pc + 2, value=mix[i]); c.font = blue
va.cell(row=5 + len(SEG), column=pc, value='ที่มา: data/market.json (premiumCeiling, segmentCompositionPct.commercial)').font = fnt
CEIL_RNG = f"'ค่าที่อนุญาต'!${L(pc + 1)}$5:${L(pc + 1)}${4 + len(SEG)}"
MIX_RNG = f"'ค่าที่อนุญาต'!${L(pc + 2)}$5:${L(pc + 2)}${4 + len(SEG)}"
st = pc + 4
for j, h in enumerate(['เกินเพดานมากกว่า (%)', 'ยังซื้อ (คน/100)']):
    c = va.cell(row=4, column=st + j, value=h); c.font = hdr_font; c.fill = HDR; c.alignment = Alignment(wrap_text=True)
steps = [(-1000, 100)] + [(lo, v) for lo, v in zip([0] + [b for b, _ in ceil['steps']], [v for _, v in ceil['steps']] + [ceil['beyondBuyersPer100']])]
for i, (lo, v) in enumerate(steps):
    va.cell(row=5 + i, column=st, value=lo).font = blue
    va.cell(row=5 + i, column=st + 1, value=v).font = blue
va.cell(row=5 + len(steps), column=st, value='ไม่เกินเพดาน = 100 คน ไม่มีวันเป็น 0 (ที่มา: data/market.json premiumCeiling.steps)').font = fnt
STEP_LO = f"'ค่าที่อนุญาต'!${L(st)}$5:${L(st)}${4 + len(steps)}"
STEP_V = f"'ค่าที่อนุญาต'!${L(st + 1)}$5:${L(st + 1)}${4 + len(steps)}"
for cc, w in ((pc, 20), (pc + 1, 14), (pc + 2, 14), (st, 14), (st + 1, 12)):
    va.column_dimensions[L(cc)].width = w

def dv(ws, listname, rng, allow_blank=True):
    d = DataValidation(type='list', formula1='=' + ranges[listname], allow_blank=allow_blank, showErrorMessage=True,
                       errorTitle='ค่าไม่ถูกต้อง', error='เลือกจากรายการเท่านั้น (ดูแทบ ค่าที่อนุญาต)')
    ws.add_data_validation(d); d.add(rng)

# ---------- วัตถุดิบที่มีอยู่แล้ว ----------
ex = wb.create_sheet('วัตถุดิบที่มีอยู่แล้ว')
title(ex, f'วัตถุดิบที่มีอยู่แล้วในเกม ({len(opts)} ตัวเลือก) ค้นที่นี่ก่อนเพิ่มของใหม่ทุกครั้ง', 'ข้อมูลจากเกม ห้ามแก้ ถ้าต้องการเปลี่ยนให้เขียนในแทบ คำถามถึง Aum')
EXH = ['รหัสตัวเลือก (optionId)', 'วัตถุดิบหลัก (parentIngredientId)', 'ชื่อไทย', 'หมวด', 'การเก็บ', 'หน่วยซื้อ', 'หน่วยในสูตร', 'ราคาซื้อ (บาท/หน่วยซื้อ)', 'ดาว', 'ตัวคูณดาว', 'ตัวคูณผลกระทบ', 'ขนาดหน่วยซื้อ (g หรือ ml)', 'กลุ่มเหตุการณ์ราคา', 'ใช้ในกี่เมนู']
header(ex, 4, EXH, [26, 26, 26, 30, 9, 9, 9, 12, 6, 9, 10, 12, 12, 9])
use = {}
for p in products:
    for s in p['recipeSlots']:
        for o in s['allowedOptions']: use[o] = use.get(o, 0) + 1
opts.sort(key=lambda o: (o['_cat'], o['parentIngredientId'], o['stars'], o['basePriceThb']))
for i, o in enumerate(opts):
    r = 5 + i
    vals = [o['optionId'], o['parentIngredientId'], o['displayNameTh'], cat_name[o['_cat']], o['storageClass'], o['purchaseUnit'], o['recipeUnit'], o['basePriceThb'], o['stars'], o['starMultiplier'], o['impactMultiplier'], o.get('stockPerPurchaseUnit', 1000), supply_of.get(o['parentIngredientId'], 'none'), use.get(o['optionId'], 0)]
    for j, v in enumerate(vals, 1):
        c = ex.cell(row=r, column=j, value=v); c.font = fnt
EX_LAST = 4 + len(opts)
ex.auto_filter.ref = f'A4:{L(len(EXH))}{EX_LAST}'

# ---------- เมนูที่มีอยู่แล้ว ----------
em = wb.create_sheet('เมนูที่มีอยู่แล้ว')
title(em, f'เมนูที่มีอยู่แล้วในเกม ({len(products)} เมนู) ห้ามตั้งรหัสหรือชื่อซ้ำ', 'ข้อมูลจากเกม ห้ามแก้')
header(em, 4, ['รหัสเมนู (productId)', 'ชื่อไทย', 'ธุรกิจ', 'หน่วยขาย', 'เครื่องผลิต', 'จำนวนช่องวัตถุดิบ', 'วัตถุดิบหลักในสูตร'], [30, 30, 16, 9, 16, 10, 80])
for i, p in enumerate(products):
    r = 5 + i
    vals = [p['productId'], p['displayNameTh'], p['_biz'], p['sellUnit'], p['equipmentFamily'], len(p['recipeSlots']), ', '.join(s['parentIngredientId'] for s in p['recipeSlots'])]
    for j, v in enumerate(vals, 1):
        em.cell(row=r, column=j, value=v).font = fnt
EM_LAST = 4 + len(products)
em.auto_filter.ref = f'A4:G{EM_LAST}'

# ---------- วัตถุดิบใหม่ ----------
nw = wb.create_sheet('วัตถุดิบใหม่', 0)
title(nw, 'วัตถุดิบใหม่ (กรอกเฉพาะเมื่อหาในแทบ วัตถุดิบที่มีอยู่แล้ว ไม่เจอจริงๆ)', 'ช่องสีเหลือง = กรอก, ช่องสีเขียว = คำนวณให้เอง, แถวสีเทา = ตัวอย่าง (ลบได้)')
NWH = ['รหัสตัวเลือก (optionId)', 'วัตถุดิบหลัก (parentIngredientId)', 'วัตถุดิบหลักนี้มีอยู่แล้ว?', 'ชื่อไทย (ชื่อที่ตลาดขาย)', 'หมวด', 'การเก็บ', 'หน่วยซื้อ', 'หน่วยในสูตร', 'ราคาซื้อ (บาท/หน่วยซื้อ)', 'ดาว', 'ตัวคูณดาว', 'ตัวคูณผลกระทบ', 'ขนาดหน่วยซื้อ (g หรือ ml)', 'กลุ่มเหตุการณ์ราคา', 'เดือนเริ่มฤดูเก็บเกี่ยว (ถ้ามี)', 'แหล่งราคาและเดือนที่ดู', 'ทำไมของเดิมใช้แทนไม่ได้', 'ตรวจ']
header(nw, 4, NWH, [24, 24, 14, 26, 30, 9, 9, 9, 12, 6, 9, 10, 12, 12, 12, 30, 34, 30])
NW_FIRST, NW_LAST = 5, 104
for r in range(NW_FIRST, NW_LAST + 1):
    for j in range(1, len(NWH) + 1):
        c = nw.cell(row=r, column=j); c.font = fnt; c.border = box
        c.fill = CALC if j in (3, 11, 13, 18) else INP
    nw[f'C{r}'] = f'=IF(B{r}="","",IF(COUNTIF(\'วัตถุดิบที่มีอยู่แล้ว\'!$B$5:$B${EX_LAST},B{r})>0,"มีแล้ว ต้องใช้ตัวเลือกชุดเดิม","ใหม่"))'
    nw[f'K{r}'] = f'=IF(J{r}="","",CHOOSE(J{r},{K["ตัวคูณ 1 ดาว"]},{K["ตัวคูณ 2 ดาว"]},{K["ตัวคูณ 3 ดาว"]}))'
    nw[f'M{r}'] = f'=IF(G{r}="","",IF(G{r}="tray",{K["ขนาดแผงไข่ (g)"]},{K["ขนาดหน่วยซื้อ kg หรือ L"]}))'
    nw[f'R{r}'] = (f'=IF(A{r}="","",IF(COUNTIF(\'วัตถุดิบที่มีอยู่แล้ว\'!$A$5:$A${EX_LAST},A{r})>0,"รหัสซ้ำกับของในเกม",'
                   f'IF(COUNTIF($A${NW_FIRST}:$A${NW_LAST},A{r})>1,"รหัสซ้ำในแทบนี้",'
                   f'IF(COUNTIF(\'วัตถุดิบที่มีอยู่แล้ว\'!$C$5:$C${EX_LAST},D{r})>0,"ชื่อไทยซ้ำกับของในเกม",'
                   f'IF(COUNTBLANK(B{r}:J{r})+COUNTBLANK(L{r})+COUNTBLANK(N{r})+COUNTBLANK(P{r}:Q{r})>1,"กรอกไม่ครบ","ผ่าน")))))')
    nw[f'I{r}'].number_format = '#,##0.0'
dv(nw, 'หมวดวัตถุดิบ', f'E{NW_FIRST}:E{NW_LAST}'); dv(nw, 'การเก็บ (storageClass)', f'F{NW_FIRST}:F{NW_LAST}')
dv(nw, 'หน่วยซื้อ', f'G{NW_FIRST}:G{NW_LAST}'); dv(nw, 'หน่วยในสูตร', f'H{NW_FIRST}:H{NW_LAST}')
dv(nw, 'ดาว', f'J{NW_FIRST}:J{NW_LAST}'); dv(nw, 'ตัวคูณผลกระทบ', f'L{NW_FIRST}:L{NW_LAST}'); dv(nw, 'กลุ่มเหตุการณ์ราคา', f'N{NW_FIRST}:N{NW_LAST}')
# example row
exrow = ['example_lemon_basil', 'example_lemon_basil', None, 'ใบแมงลัก', 'vegetables_herbs', 'fresh', 'kg', 'g', 80, 1, None, 2, None, 'vegetable', None, 'ตัวอย่าง: ตลาดไท ธ.ค. 2569 (ประมาณ)', 'ตัวอย่าง: ในเกมมีกะเพราแต่ไม่มีแมงลัก กลิ่นต่างกัน']
for j, v in enumerate(exrow, 1):
    if v is not None: nw.cell(row=5, column=j, value=v)
for j in range(1, len(NWH) + 1): nw.cell(row=5, column=j).fill = EX
nw['A5'].comment = Comment('แถวตัวอย่าง ลบได้ ราคาเป็นตัวอย่างเท่านั้น ไม่ใช่ราคาที่ตรวจแล้ว', 'Claude')
nw.conditional_formatting.add(f'R{NW_FIRST}:R{NW_LAST}', FormulaRule(formula=[f'AND(R{NW_FIRST}<>"",R{NW_FIRST}<>"ผ่าน")'], fill=RED))

# combined lookup helper: price / size / star / impact / parent by optionId
def lk(col_new, col_ex, ref):
    return (f'IFERROR(INDEX(\'วัตถุดิบใหม่\'!${col_new}${NW_FIRST}:${col_new}${NW_LAST},MATCH({ref},\'วัตถุดิบใหม่\'!$A${NW_FIRST}:$A${NW_LAST},0)),'
            f'INDEX(\'วัตถุดิบที่มีอยู่แล้ว\'!${col_ex}$5:${col_ex}${EX_LAST},MATCH({ref},\'วัตถุดิบที่มีอยู่แล้ว\'!$A$5:$A${EX_LAST},0)))')

# ---------- สูตร ----------
sr = wb.create_sheet('สูตร', 0)
title(sr, 'สูตรเมนู: 1 แถว = 1 ช่องวัตถุดิบ', 'กรอกช่องสีเหลือง ระบบหาราคา คะแนน และต้นทุนให้เอง (ช่องสีเขียว) คอลัมน์ ตรวจ ต้องขึ้น "ผ่าน" ทุกแถว')
SRH = ['รหัสเมนู (productId)', 'ลำดับช่อง', 'วัตถุดิบหลัก (parentIngredientId)', 'ปริมาณต่อหน่วยขาย (รวมส่วนที่ทิ้ง)', 'หน่วย', 'ตัวเลือกที่ใช้ได้ทั้งหมด (คั่นด้วย , )', 'ตัวเลือกธรรมดา (ดาวน้อยสุด ถ้าดาวเท่ากันใส่ตัวถูกกว่า)', 'ข้อความแสดงปริมาณ (ถ้ามี เช่น 1 ฟอง)', 'ราคาซื้อ', 'ขนาดหน่วยซื้อ', 'ตัวคูณดาว', 'ตัวคูณผลกระทบ', 'คะแนน', 'ต้นทุน (บาท)', 'วัตถุดิบหลักของตัวเลือก', 'ตรวจ',
       'ตัวเลือกแพงสุด (ดาวมากสุด ถ้าดาวเท่ากันใส่ตัวแพงกว่า มีตัวเดียวใส่ตัวเดิม)', 'ราคาซื้อ (แพงสุด)', 'ขนาดหน่วยซื้อ (แพงสุด)', 'ตัวคูณดาว (แพงสุด)', 'ตัวคูณผลกระทบ (แพงสุด)', 'คะแนน (แพงสุด)', 'ต้นทุน (แพงสุด)', 'ตรวจตัวแพงสุด', 'หมายเหตุ (ส่วนที่ทิ้ง ทำไมปริมาณเท่านี้)']
header(sr, 4, SRH, [24, 7, 24, 12, 7, 46, 26, 14, 9, 10, 8, 9, 7, 10, 22, 30, 26, 9, 10, 8, 9, 7, 10, 30, 34])
SR_FIRST, SR_LAST = 5, 404
for r in range(SR_FIRST, SR_LAST + 1):
    for j in range(1, len(SRH) + 1):
        c = sr.cell(row=r, column=j); c.font = fnt; c.border = box
        c.fill = CALC if (9 <= j <= 16 or 18 <= j <= 24) else INP
    sr[f'I{r}'] = f'=IF(G{r}="","",{lk("I", "H", f"G{r}")})'
    sr[f'J{r}'] = f'=IF(G{r}="","",{lk("M", "L", f"G{r}")})'
    sr[f'K{r}'] = f'=IF(G{r}="","",{lk("K", "J", f"G{r}")})'
    sr[f'L{r}'] = f'=IF(G{r}="","",{lk("L", "K", f"G{r}")})'
    sr[f'M{r}'] = f'=IF(OR(G{r}="",ISERROR(I{r})),"",ROUNDUP(I{r}*D{r}/J{r}*K{r}*L{r},0))'
    sr[f'N{r}'] = f'=IF(OR(G{r}="",ISERROR(I{r})),"",I{r}*D{r}/J{r})'
    sr[f'O{r}'] = f'=IF(G{r}="","",IFERROR({lk("B", "B", f"G{r}")},"ไม่พบ"))'
    sr[f'P{r}'] = (f'=IF(A{r}="","",IF(ISERROR(I{r}),"ไม่พบรหัสตัวเลือก",IF(O{r}<>C{r},"ตัวเลือกไม่ใช่ของวัตถุดิบหลักนี้",'
                   f'IF(COUNTIFS($A${SR_FIRST}:$A${SR_LAST},A{r},$C${SR_FIRST}:$C${SR_LAST},C{r})>1,"วัตถุดิบหลักซ้ำในเมนูเดียว",'
                   f'IF(ISERROR(SEARCH(G{r},F{r})),"ตัวเลือกที่คำนวณไม่อยู่ในรายการที่ใช้ได้",'
                   f'IF(D{r}<=0,"ปริมาณต้องมากกว่า 0",IF(X{r}<>"ผ่าน",X{r},"ผ่าน")))))))')
    # dearest option of the slot (AUM2-CHG-160): its score and cost give the dearest version of the menu
    sr[f'R{r}'] = f'=IF(Q{r}="","",{lk("I", "H", f"Q{r}")})'
    sr[f'S{r}'] = f'=IF(Q{r}="","",{lk("M", "L", f"Q{r}")})'
    sr[f'T{r}'] = f'=IF(Q{r}="","",{lk("K", "J", f"Q{r}")})'
    sr[f'U{r}'] = f'=IF(Q{r}="","",{lk("L", "K", f"Q{r}")})'
    sr[f'V{r}'] = f'=IF(OR(Q{r}="",ISERROR(R{r})),"",ROUNDUP(R{r}*D{r}/S{r}*T{r}*U{r},0))'
    sr[f'W{r}'] = f'=IF(OR(Q{r}="",ISERROR(R{r})),"",R{r}*D{r}/S{r})'
    sr[f'X{r}'] = (f'=IF(A{r}="","",IF(Q{r}="","ใส่ตัวเลือกแพงสุด (มีตัวเดียวใส่ตัวเดิม)",IF(ISERROR(R{r}),"ไม่พบรหัสตัวเลือกแพงสุด",'
                   f'IF(IFERROR({lk("B", "B", f"Q{r}")},"")<>C{r},"ตัวเลือกแพงสุดไม่ใช่ของวัตถุดิบหลักนี้",'
                   f'IF(ISERROR(SEARCH(Q{r},F{r})),"ตัวเลือกแพงสุดไม่อยู่ในรายการที่ใช้ได้",'
                   f'IF(OR(T{r}<K{r},R{r}<I{r}),"ตัวแพงสุดต้องดาวไม่น้อยกว่าและราคาไม่ต่ำกว่าตัวธรรมดา","ผ่าน"))))))')
    sr[f'W{r}'].number_format = '0.00'; sr[f'R{r}'].number_format = '#,##0.0'
    sr[f'N{r}'].number_format = '0.00'
    sr[f'I{r}'].number_format = '#,##0.0'
dv(sr, 'หน่วยในสูตร', f'E{SR_FIRST}:E{SR_LAST}')
sr.conditional_formatting.add(f'P{SR_FIRST}:P{SR_LAST}', FormulaRule(formula=[f'AND(P{SR_FIRST}<>"",P{SR_FIRST}<>"ผ่าน")'], fill=RED))
sr.conditional_formatting.add(f'X{SR_FIRST}:X{SR_LAST}', FormulaRule(formula=[f'AND(X{SR_FIRST}<>"",X{SR_FIRST}<>"ผ่าน")'], fill=RED))
opt_by_id = {o['optionId']: o for o in opts}
def plain_of(ids): return sorted(ids, key=lambda i: (opt_by_id[i]['stars'], opt_by_id[i]['basePriceThb']))[0]
def dear_of(ids): return sorted(ids, key=lambda i: (-opt_by_id[i]['stars'], -opt_by_id[i]['basePriceThb']))[0]
efr = next(p for p in products if p['productId'] == 'egg_fried_rice')
notes = {'egg': 'ไข่ 1 ฟอง = 60 g'}
for i, s in enumerate(efr['recipeSlots']):
    r = SR_FIRST + i
    disp = f"{s['displayQuantity']} ฟอง" if 'displayQuantity' in s else None
    vals = ['example_egg_fried_rice', i + 1, s['parentIngredientId'], s['quantity'], s['unit'], ', '.join(s['allowedOptions']), plain_of(s['allowedOptions']), disp]
    for j, v in enumerate(vals, 1):
        if v is not None: sr.cell(row=r, column=j, value=v)
    sr.cell(row=r, column=17, value=dear_of(s['allowedOptions']))
    sr.cell(row=r, column=25, value='ตัวอย่างจากข้าวผัดไข่ในเกม' if i == 0 else notes.get(s['parentIngredientId']))
    for j in range(1, len(SRH) + 1): sr.cell(row=r, column=j).fill = EX

# ---------- เมนู ----------
mn = wb.create_sheet('เมนู', 0)
title(mn, 'เมนูใหม่: 1 แถว = 1 เมนู', 'กรอกช่องสีเหลือง คะแนน ราคาอ้างอิง ต้นทุน คำนวณจากแทบ สูตร (ช่องสีเขียว) ความชอบ 12 กลุ่ม: ค่ากลาง 10 ใช้อยู่ 4–16 ขยับทีละ 2')
MNH = ['รหัสเมนู (productId)', 'ชื่อไทย', 'ธุรกิจ (businessTypeId)', 'หน่วยขาย', 'เครื่องผลิต (family)', 'เครื่องที่ต้องมีแต่ไม่มีกำลังผลิต (ถ้ามี)', 'ใช้กล่อง', 'ใช้ถุง', 'ใช้แก้ว', 'ราคาปลดล็อก (บาท ว่าง = เปิดตั้งแต่ต้น)'] + [f'ชอบ: {t}' for _, t, _ in SEG] + ['ราคาขายจริงในตลาด (บาท เทียบกับเวอร์ชันธรรมดา)', 'แหล่งที่ดูราคา', 'จำนวนช่อง', 'คะแนนรวม (ธรรมดา)', 'ราคาอ้างอิงเวอร์ชันธรรมดา (บาท)', 'ต้นทุนวัตถุดิบ (ธรรมดา บาท)', 'ต้นทุนบรรจุภัณฑ์ (บาท)', 'สัดส่วนต้นทุน (ธรรมดา)', 'ราคาอ้างอิงธรรมดาต่างจากตลาด',
       'คะแนนรวม (แพงสุด)', 'ราคาอ้างอิงเวอร์ชันแพงสุด (บาท)', 'ต้นทุนวัตถุดิบ (แพงสุด บาท)', 'สัดส่วนต้นทุน (แพงสุด)', 'เวอร์ชันแพงสุดยังขายได้กี่คนจาก 100 (ย่านธุรกิจ)', 'ตรวจ', 'หมายเหตุ']
header(mn, 4, MNH, [26, 26, 16, 8, 16, 16, 7, 7, 7, 12] + [9] * 12 + [14, 22, 8, 9, 11, 11, 10, 9, 11, 9, 11, 11, 9, 14, 34, 30])
c0 = 11 + 12  # column index of market price (W)
cM, cS = L(c0), L(c0 + 1)
cN, cH, cR, cC, cP, cT, cD, cH2, cR2, cC2, cT2, cB, cK = [L(c0 + k) for k in range(2, 15)]
MN_FIRST, MN_LAST = 5, 104
for r in range(MN_FIRST, MN_LAST + 1):
    for j in range(1, len(MNH) + 1):
        c = mn.cell(row=r, column=j); c.font = fnt; c.border = box
        c.fill = CALC if c0 + 2 <= j <= c0 + 14 else INP
    sid = f"'สูตร'!$A${SR_FIRST}:$A${SR_LAST}"
    mn[f'{cN}{r}'] = f'=IF(A{r}="","",COUNTIF({sid},A{r}))'
    mn[f'{cH}{r}'] = f'=IF(A{r}="","",SUMIF({sid},A{r},\'สูตร\'!$M${SR_FIRST}:$M${SR_LAST}))'
    def ref_price(score):
        band = f'ROUNDUP({score}/2,0)'
        return f'20+3*MAX(0,MIN({band},25)-1)+5*MAX(0,MIN({band},50)-25)+10*MAX(0,MIN({band},100)-50)+15*MAX(0,{band}-100)'
    mn[f'{cR}{r}'] = f'=IF(OR(A{r}="",N({cH}{r})<1),"",{ref_price(f"{cH}{r}")})'
    mn[f'{cH2}{r}'] = f'=IF(A{r}="","",SUMIF({sid},A{r},\'สูตร\'!$V${SR_FIRST}:$V${SR_LAST}))'
    mn[f'{cR2}{r}'] = f'=IF(OR(A{r}="",N({cH2}{r})<1),"",{ref_price(f"{cH2}{r}")})'
    mn[f'{cC2}{r}'] = f'=IF(A{r}="","",SUMIF({sid},A{r},\'สูตร\'!$W${SR_FIRST}:$W${SR_LAST}))'
    mn[f'{cT2}{r}'] = f'=IF(OR(A{r}="",{cR2}{r}=""),"",({cC2}{r}+{cP}{r})/{cR2}{r})'
    # buyers of 100 in the commercial area at the dearest version's reference price: Σ mix × steps(over the group's ceiling)
    mn[f'{cB}{r}'] = (f'=IF(OR({cR}{r}="",{cR2}{r}=""),"",ROUND(SUMPRODUCT({MIX_RNG},'
                      f'LOOKUP({cR2}{r}/({CEIL_RNG}*{cR}{r})*100-100-0.000001,{STEP_LO},{STEP_V}))/100,0))')
    mn[f'{cC}{r}'] = f'=IF(A{r}="","",SUMIF({sid},A{r},\'สูตร\'!$N${SR_FIRST}:$N${SR_LAST}))'
    mn[f'{cP}{r}'] = f'=IF(A{r}="","",(G{r}="Y")*{K["กล่องโฟม (บาท/ใบ)"]}+(H{r}="Y")*{K["ถุงพลาสติกบาง (บาท/ใบ)"]}+(I{r}="Y")*{K["แก้วพลาสติกบาง (บาท/ใบ)"]})'
    mn[f'{cT}{r}'] = f'=IF(OR(A{r}="",{cR}{r}=""),"",({cC}{r}+{cP}{r})/{cR}{r})'
    mn[f'{cD}{r}'] = f'=IF(OR({cR}{r}="",{cM}{r}=""),"",{cR}{r}/{cM}{r}-1)'
    prefs = f'K{r}:{L(10 + 12)}{r}'
    mn[f'{cK}{r}'] = (f'=IF(A{r}="","",IF(COUNTIF(\'เมนูที่มีอยู่แล้ว\'!$A$5:$A${EM_LAST},A{r})>0,"รหัสซ้ำกับเมนูในเกม",'
                      f'IF(COUNTIF(\'เมนูที่มีอยู่แล้ว\'!$B$5:$B${EM_LAST},B{r})>0,"ชื่อซ้ำกับเมนูในเกม",'
                      f'IF(COUNTIF($A${MN_FIRST}:$A${MN_LAST},A{r})>1,"รหัสซ้ำในแทบนี้",'
                      f'IF({cN}{r}=0,"ยังไม่มีสูตรในแทบ สูตร",'
                      f'IF(COUNTIFS(\'สูตร\'!$A${SR_FIRST}:$A${SR_LAST},A{r},\'สูตร\'!$P${SR_FIRST}:$P${SR_LAST},"<>ผ่าน")>0,"สูตรมีแถวที่ไม่ผ่าน",'
                      f'IF(COUNT({prefs})<12,"ความชอบไม่ครบ 12 กลุ่ม",'
                      f'IF(COUNTBLANK(B{r}:E{r})>0,"กรอกหัวเมนูไม่ครบ",'
                      f'IF(OR({cT}{r}<{K["ต้นทุนต่ำสุดที่ยอมรับ (สัดส่วน)"]},{cT}{r}>{K["ต้นทุนสูงสุดที่ยอมรับ (สัดส่วน)"]}),"ต้นทุนเวอร์ชันธรรมดานอกช่วง 30–60% ต้องเขียนเหตุผล",'
                      f'IF(N({cT2}{r})>{K["ต้นทุนสูงสุดของเวอร์ชันแพงสุด (สัดส่วน)"]},"ต้นทุนเวอร์ชันแพงสุดเกิน 70% ต้องเขียนเหตุผล",'
                      f'IF(AND({cD}{r}<>"",ABS(N({cD}{r}))>{K["ราคาตลาดห่างได้ไม่เกิน (สัดส่วน)"]}),"ราคาอ้างอิงธรรมดาห่างจากตลาดเกิน 30% ต้องเขียนเหตุผล","ผ่าน")))))))))))')
    for cc in (cC, cP, cC2): mn[f'{cc}{r}'].number_format = '0.00'
    mn[f'{cT2}{r}'].number_format = '0%'
    mn[f'{cT}{r}'].number_format = '0%'; mn[f'{cD}{r}'].number_format = '+0%;-0%;0%'
dv(mn, 'ธุรกิจ (businessTypeId)', f'C{MN_FIRST}:C{MN_LAST}')
dv(mn, 'หน่วยขาย (sellUnit)', f'D{MN_FIRST}:D{MN_LAST}'); dv(mn, 'ประเภทเครื่อง (family)', f'E{MN_FIRST}:F{MN_LAST}')
dv(mn, 'ใช่/ไม่ใช่', f'G{MN_FIRST}:I{MN_LAST}')
pv = DataValidation(type='whole', operator='between', formula1='1', formula2='30', showErrorMessage=True, error='ใส่จำนวนเต็ม 1–30 (ค่ากลาง 10)')
mn.add_data_validation(pv); pv.add(f'K{MN_FIRST}:{L(22)}{MN_LAST}')
mn.conditional_formatting.add(f'{cK}{MN_FIRST}:{cK}{MN_LAST}', FormulaRule(formula=[f'AND({cK}{MN_FIRST}<>"",{cK}{MN_FIRST}<>"ผ่าน")'], fill=RED))
# example row: egg fried rice prefs from game
pref = biz['boxed_meal']['market']['productPreference']['egg_fried_rice']
prefv = [pref[s] for s, _, _ in SEG] if isinstance(pref, dict) else pref
exm = ['example_egg_fried_rice', 'ตัวอย่าง: ข้าวผัดไข่', 'boxed_meal', 'box', 'stove', None, 'Y', 'Y', 'N', None] + prefv + [40, 'ตัวอย่าง: ร้านข้าวผัดทั่วไป 35–45 บาท (ประมาณ)']
for j, v in enumerate(exm, 1):
    if v is not None: mn.cell(row=5, column=j, value=v)
for j in range(1, len(MNH) + 1): mn.cell(row=5, column=j).fill = EX
mn.cell(row=5, column=len(MNH), value='แถวตัวอย่าง ลบได้ ชื่อไม่ซ้ำเพราะเติมคำว่า ตัวอย่าง')

# ---------- ธุรกิจ ----------
bz = wb.create_sheet('ธุรกิจ', 3)
title(bz, 'ธุรกิจใหม่: 1 คอลัมน์ = 1 ธุรกิจ', 'คอลัมน์ C เป็นตัวอย่างจริงจากร้านอาหารอีสานในเกม คอลัมน์ D–E กรอกธุรกิจใหม่')
header(bz, 4, ['ช่อง', 'ความหมาย / ค่าที่ใส่ได้', 'ตัวอย่าง: isan_food', 'ธุรกิจใหม่ 1', 'ธุรกิจใหม่ 2'], [30, 52, 30, 30, 30])
isan = biz['isan_food']
pts = isan['shop']['productionPoints']
rows = [
    ('รหัสธุรกิจ (businessTypeId)', 'ภาษาอังกฤษ ตัวเล็ก คั่นด้วย _ ตั้งแล้วห้ามเปลี่ยน', 'isan_food'),
    ('ชื่อร้าน', 'ชื่อที่ผู้เล่นเห็น', isan['text']['name']),
    ('คำอธิบายบนการ์ด', '1 ประโยค บอกว่าขายอะไร ไม่อธิบายกติกา', isan['text']['cardBody']),
    ('คำเรียกหน่วยขาย', 'ที่ / แก้ว / ชุด', isan['text']['sellUnit']),
    ('ข้อความเมื่อยังไม่มีเครื่อง', 'บอกว่าต้องติดตั้งเครื่องอะไร', isan['text']['noEquipment']),
    ('แบบร้าน (serviceStyle)', 'takeaway = ซื้อกลับอย่างเดียว ร้าน 10 ตร.ม. / dine_in = เลือก 10/20/40/80 ตร.ม.', isan['serviceStyle']),
    ('ประเภทเครื่องผลิต (productionFamilies)', 'คั่นด้วย , จากแทบ ค่าที่อนุญาต', ', '.join(isan['productionFamilies'])),
    ('จุดผลิต 1: รหัสจุด', 'เช่น cook_1', pts[0]['pointId']),
    ('จุดผลิต 1: เครื่องที่วางได้', 'คั่นด้วย ,', ', '.join(pts[0]['families'])),
    ('จุดผลิต 1: ที่วาง (spot)', 'counter_1 / counter_2 / floor_1 / floor_2', pts[0]['spot']),
    ('จุดผลิต 2: รหัสจุด', '', pts[1]['pointId']),
    ('จุดผลิต 2: เครื่องที่วางได้', '', ', '.join(pts[1]['families'])),
    ('จุดผลิต 2: ที่วาง (spot)', '', pts[1]['spot']),
    ('วางบนเคาน์เตอร์หลังได้', 'เครื่องที่ไม่อยู่จุดผลิต เช่น mortar, foam_mixer, toaster', ', '.join(isan['shop']['rearCounterExtraFamilies'])),
    ('เวลาบริการคงที่ (นาที)', 'ค่ามาตรฐาน 0.5 (หมูปิ้ง 0.4)', isan['service']['fixedMin']),
    ('เวลาบริการที่ทักษะลดได้ (นาที)', 'ค่ามาตรฐาน 1.0 (หมูปิ้ง 0.8)', isan['service']['controllableMin']),
    ('ของสั่งเพิ่ม (orderAddOnId)', 'ว่าง หรือรหัสจากแทบ ของสั่งเพิ่ม', isan.get('orderAddOnId', '')),
    ('ที่มาของตัวเลขตลาด', 'ถ้าคัดลอกจากร้านอื่นต้องเขียนชื่อร้าน', 'ชั่วคราว: คัดลอกจากร้านข้าวกล่อง'),
]
for i, (k, d, v) in enumerate(rows):
    r = 5 + i
    bz.cell(row=r, column=1, value=k).font = bold
    bz.cell(row=r, column=2, value=d).font = fnt
    c = bz.cell(row=r, column=3, value=v); c.font = fnt; c.fill = EX
    for col in (4, 5):
        c = bz.cell(row=r, column=col); c.fill = INP; c.font = fnt; c.border = box
    for col in range(1, 6): bz.cell(row=r, column=col).alignment = wrap
dv(bz, 'แบบร้าน (serviceStyle)', 'D10:E10'); dv(bz, 'จุดวางเครื่อง (spot)', 'D14:E14'); dv(bz, 'จุดวางเครื่อง (spot)', 'D17:E17')

# ---------- ตลาดลูกค้า ----------
mk = wb.create_sheet('ตลาดลูกค้า', 4)
title(mk, 'ตลาดลูกค้าของธุรกิจใหม่', 'คอลัมน์ C ตัวอย่างจริง (ร้านกาแฟ) คอลัมน์ D–E กรอกตามลำดับธุรกิจในแทบ ธุรกิจ')
header(mk, 4, ['ช่อง', 'คำอธิบาย', 'ตัวอย่าง: coffee', 'ธุรกิจใหม่ 1', 'ธุรกิจใหม่ 2'], [26, 46, 16, 16, 16])
cof = biz['coffee']['market']
r = 5
mk.cell(row=r, column=1, value='ก. ความอยากซื้อ (%) ต่อกลุ่ม').font = bold; r += 1
for sid, th, _ in SEG:
    mk.cell(row=r, column=1, value=th).font = fnt
    mk.cell(row=r, column=2, value=f'{sid}: ใส่จำนวนเต็ม % (ในเกมใช้ 8–38)').font = fnt
    mk.cell(row=r, column=3, value=cof['purchasePropensityPct'][sid]).fill = EX
    for col in (4, 5): mk.cell(row=r, column=col).fill = INP; mk.cell(row=r, column=col).border = box
    r += 1
r += 1
mk.cell(row=r, column=1, value='ข. จำนวนหน่วยต่อออเดอร์').font = bold
mk.cell(row=r, column=2, value='กรอกในแทบ จำนวนต่อออเดอร์ (แยกทุกกลุ่ม)').font = fnt
r += 1
r += 2
mk.cell(row=r, column=1, value='ค. ผลจากอากาศ (% ยอดขายเพิ่มหรือลด)').font = bold
mk.cell(row=r, column=2, value='ต้องครบ 13 ช่อง ปกติ = 0 เสมอ ลบใส่เครื่องหมาย -').font = fnt; r += 1
for wid, th in WEA:
    mk.cell(row=r, column=1, value=th).font = fnt
    mk.cell(row=r, column=2, value=wid).font = fnt
    mk.cell(row=r, column=3, value=cof['weatherDeltaHundredths'][wid]).fill = EX
    for col in (4, 5): mk.cell(row=r, column=col).fill = INP; mk.cell(row=r, column=col).border = box
    r += 1
r += 1
mk.cell(row=r, column=1, value='ง. ความชอบรายเมนู').font = bold
mk.cell(row=r, column=2, value='กรอกในแทบ เมนู (12 คอลัมน์ต่อเมนู)').font = fnt

# ---------- จำนวนต่อออเดอร์ ----------
bk = wb.create_sheet('จำนวนต่อออเดอร์')
title(bk, 'จำนวนหน่วยต่อออเดอร์ แยกตามกลุ่มลูกค้า (%)', 'แต่ละแถวรวมต้องได้ 100 ในเกมตอนนี้ใช้สูงสุด 4 หน่วย')
header(bk, 4, ['ธุรกิจ', 'กลุ่มลูกค้า', '1 หน่วย', '2 หน่วย', '3 หน่วย', '4 หน่วย', '5 หน่วย', '6 หน่วย', 'ตรวจ'], [18, 22, 9, 9, 9, 9, 9, 9, 22])
r = 5
for label, src in (('ตัวอย่าง: coffee', cof['basketPct']), ('ธุรกิจใหม่ 1', None), ('ธุรกิจใหม่ 2', None)):
    for sid, th, _ in SEG:
        bk.cell(row=r, column=1, value=label).font = fnt
        bk.cell(row=r, column=2, value=th).font = fnt
        d = dict(src[sid]) if src else {}
        for u in range(1, 7):
            c = bk.cell(row=r, column=2 + u, value=d.get(u) if src else None); c.font = fnt; c.border = box
            c.fill = EX if src else INP
        c = bk.cell(row=r, column=9, value=f'=IF(COUNT(C{r}:H{r})=0,"",IF(SUM(C{r}:H{r})=100,"ผ่าน","รวม "&SUM(C{r}:H{r})&" ไม่ใช่ 100"))'); c.fill = CALC; c.font = fnt
        r += 1
bk.conditional_formatting.add(f'I5:I{r-1}', FormulaRule(formula=['AND(I5<>"",I5<>"ผ่าน")'], fill=RED))
bk.sheet_properties.tabColor = 'FFD966'

# ---------- อุปกรณ์ใหม่ ----------
eq = wb.create_sheet('อุปกรณ์ใหม่', 5)
title(eq, 'อุปกรณ์ใหม่ (กรอกเมื่อเครื่องในเกมใช้ไม่ได้จริง)', 'ประเภทเครื่องใหม่ต้องแก้โค้ด Claude จะถาม Aum ก่อน แถวสีเทา = ตัวอย่างจริงจากเกม')
EQH = ['รหัสอุปกรณ์ (equipmentId)', 'รหัสสั้น (code)', 'ชื่อรูป (prototypeId)', 'ชื่อไทย', 'ประเภท (family)', 'ประเภทใหม่?', 'ราคาซื้อ (บาท)', 'กำลังผลิต (หน่วย/ชั่วโมง ว่าง = ไม่มี)', 'ค่าเสื่อมต่อวัน (สัดส่วน)', 'ค่าแก๊ส (บาท/ชม.)', 'ไฟฟ้า (หน่วย/ชม.)', 'น้ำ (ลบ.ม./ชม.)', 'คนคุมต่อเครื่อง', 'คน 1 คนคุมได้กี่เครื่อง', 'วางที่ไหน', 'เมนูที่ต้องใช้', 'แหล่งราคา', 'ตรวจ']
header(eq, 4, EQH, [26, 9, 14, 24, 16, 12, 11, 12, 11, 10, 10, 10, 9, 10, 18, 26, 24, 26])
eqm = equip['models']
exs = [m for m in eqm if m['code'] in ('M01', 'E01')]
EQ_FIRST, EQ_LAST = 5, 54
for r in range(EQ_FIRST, EQ_LAST + 1):
    for j in range(1, len(EQH) + 1):
        c = eq.cell(row=r, column=j); c.font = fnt; c.border = box; c.fill = CALC if j in (6, 18) else INP
    eq[f'F{r}'] = f'=IF(E{r}="","",IF(COUNTIF({ranges["ประเภทเครื่อง (family)"]},E{r})>0,"มีแล้ว","ใหม่ ต้องแก้โค้ด"))'
    eq[f'R{r}'] = f'=IF(A{r}="","",IF(AND(H{r}<>"",H{r}<=0),"กำลังผลิตต้องมากกว่า 0",IF(OR(I{r}<=0,I{r}>0.02),"ค่าเสื่อมควรอยู่ 0.001–0.01",IF(COUNTBLANK(A{r}:E{r})+COUNTBLANK(G{r})+COUNTBLANK(O{r}:Q{r})>0,"กรอกไม่ครบ","ผ่าน"))))'
    eq[f'I{r}'].number_format = '0.0000'
for i, m in enumerate(exs):
    r = EQ_FIRST + i
    vals = [m['equipmentId'], m['code'], m['prototypeId'], 'ครก' if m['family'] == 'mortar' else 'เครื่องชงเอสเปรสโซ รุ่นเล็ก', m['family'], None, m['purchasePriceThb'], m.get('capacitySetsPerHour'), m['dailyDepreciationRate'], m['fuelCostThbPerHour'], m['electricityUnitsPerHour'], m['waterUnitsPerHour'], m.get('operatorsPerUnit', 1), equip['maxStationsPerOperator'].get(m['family']), 'เคาน์เตอร์หลัง' if m['family'] == 'mortar' else 'เคาน์เตอร์หน้า', 'ส้มตำทุกเมนู' if m['family'] == 'mortar' else 'กาแฟทุกเมนู', 'ตัวอย่างจากเกม']
    for j, v in enumerate(vals, 1):
        if v is not None: eq.cell(row=r, column=j, value=v)
    for j in range(1, len(EQH) + 1): eq.cell(row=r, column=j).fill = EX
eq.conditional_formatting.add(f'R{EQ_FIRST}:R{EQ_LAST}', FormulaRule(formula=[f'AND(R{EQ_FIRST}<>"",R{EQ_FIRST}<>"ผ่าน")'], fill=RED))

# ---------- ของสั่งเพิ่ม ----------
ad = wb.create_sheet('ของสั่งเพิ่ม', 6)
addon = json.load(open(R + 'data/order_add_ons.json'))['addOns'][0]
title(ad, 'ของสั่งเพิ่ม (ใช้ของที่มีอยู่ก่อน ของสั่งเพิ่มไม่ต้องมีรูป)', 'คอลัมน์ C เป็นของจริงในเกม คอลัมน์ D กรอกของใหม่')
header(ad, 4, ['ช่อง', 'ความหมาย', 'ในเกม: ข้าวเหนียว', 'ของสั่งเพิ่มใหม่'], [30, 46, 46, 40])
arows = [('รหัส (addOnId)', 'ภาษาอังกฤษ', addon['addOnId']), ('ชื่อไทย', '', addon['nameTh']), ('หน่วย', '', addon['unitTh']),
         ('วัตถุดิบหลัก', 'ต้องมีในแทบ วัตถุดิบที่มีอยู่แล้ว หรือ วัตถุดิบใหม่', addon['parentIngredientId']),
         ('ปริมาณต่อหน่วย (g หรือ ml)', '', addon['gramsPerUnit']), ('ตัวเลือกที่ใช้ได้', 'ต้องเป็นชุดเดียวกับเมนูที่ใช้วัตถุดิบนี้', ', '.join(addon['allowedOptions'])),
         ('ราคาขาย 1 ดาว (บาท)', '', addon['priceThbByStars']['1']), ('ราคาขาย 2 ดาว (บาท)', '', addon['priceThbByStars']['2']), ('ราคาขาย 3 ดาว (บาท)', '', addon['priceThbByStars']['3']),
         ('จำนวนขั้นต่ำตามกลุ่ม', 'กลุ่มที่ไม่ได้ระบุใช้ค่าปกติ', ', '.join(f'{k} {v}' for k, v in addon['minUnitsBySegment'].items())),
         ('จำนวนปกติ', '', addon['defaultMinUnits']), ('ธุรกิจที่ใช้', '', 'isan_food, northern_food')]
for i, (k, d, v) in enumerate(arows):
    r = 5 + i
    ad.cell(row=r, column=1, value=k).font = bold; ad.cell(row=r, column=2, value=d).font = fnt
    c = ad.cell(row=r, column=3, value=v); c.fill = EX; c.font = fnt; c.alignment = wrap
    c = ad.cell(row=r, column=4); c.fill = INP; c.border = box; c.font = fnt

# ---------- ท็อปปิ้ง ----------
tp = wb.create_sheet('ท็อปปิ้ง', 7)
tops = json.load(open(R + 'data/toppings.json'))
title(tp, 'ท็อปปิ้ง (เฉพาะน้ำปั่นและบิงซู ท็อปปิ้ง 1 อย่างใช้ 30 g)', 'แถวสีเทา = ท็อปปิ้งที่มีในเกม')
header(tp, 4, ['รหัสท็อปปิ้ง', 'ตัวเลือกวัตถุดิบ (optionId)', 'น้ำหนักโอกาสถูกเลือก', 'ราคาบวกเพิ่ม (บาท)', 'เครื่องที่ต้องมี', 'ตรวจ'], [28, 28, 12, 12, 18, 30])
r = 5
for t in tops['toppings']:
    for j, v in enumerate([t['toppingId'], t['optionId'], t['weight'], t['surchargeThb'], t.get('requiresEquipmentFamily')], 1):
        c = tp.cell(row=r, column=j, value=v); c.fill = EX; c.font = fnt
    r += 1
TP_FIRST = r
for rr in range(TP_FIRST, TP_FIRST + 20):
    for j in range(1, 6):
        c = tp.cell(row=rr, column=j); c.fill = INP; c.border = box; c.font = fnt
    c = tp.cell(row=rr, column=6, value=f'=IF(B{rr}="","",IF(COUNTIF(\'วัตถุดิบที่มีอยู่แล้ว\'!$A$5:$A${EX_LAST},B{rr})+COUNTIF(\'วัตถุดิบใหม่\'!$A${NW_FIRST}:$A${NW_LAST},B{rr})=0,"ไม่พบรหัสตัวเลือก","ผ่าน"))')
    c.fill = CALC; c.font = fnt
tp.cell(row=TP_FIRST + 21, column=1, value='เมนูที่ใส่ท็อปปิ้งได้ตอนนี้: ' + ', '.join(tops['eligibleProductIds'])).font = fnt

# ---------- คำถามถึง Aum ----------
qa = wb.create_sheet('คำถามถึง Aum', 8)
title(qa, 'คำถามถึง Aum (เรื่องที่ไม่แน่ใจ ห้ามเดา ให้ถามที่นี่)')
header(qa, 4, ['#', 'แทบ / แถว', 'คำถาม', 'ข้อเสนอของผู้ออกแบบ', 'คำตอบของ Aum'], [5, 18, 50, 40, 40])
qa['A5'] = 1; qa['B5'] = 'ตัวอย่าง: เมนู แถว 6'; qa['C5'] = 'ตัวอย่าง: ไก่ย่างขมิ้นใช้เตาย่างหรือเตาผัด ร้านข้าวกล่องไม่มีเตาย่าง'; qa['D5'] = 'ใช้เตาผัด (ย่างกระทะ)'
for j in range(1, 6): qa.cell(row=5, column=j).fill = EX; qa.cell(row=5, column=j).alignment = wrap
for rr in range(6, 36):
    for j in range(1, 6): c = qa.cell(row=rr, column=j); c.fill = INP if j < 5 else REF; c.border = box; c.alignment = wrap

# ---------- เช็กลิสต์ ----------
ck = wb.create_sheet('เช็กลิสต์ก่อนส่ง', 9)
title(ck, 'เช็กลิสต์ก่อนส่ง (ต้องเป็น Y ทุกข้อ)')
header(ck, 4, ['#', 'เรื่องที่ต้องตรวจ', 'ตรวจแล้ว (Y/N)', 'สถานะอัตโนมัติ'], [5, 80, 14, 40])
auto = {
    3: f'=IF(COUNTIF(\'วัตถุดิบใหม่\'!$R${NW_FIRST}:$R${NW_LAST},"<>ผ่าน")-COUNTBLANK(\'วัตถุดิบใหม่\'!$R${NW_FIRST}:$R${NW_LAST})>0,"มีแถวไม่ผ่าน","ผ่าน")',
    7: f'=IF(COUNTIF(\'สูตร\'!$P${SR_FIRST}:$P${SR_LAST},"<>ผ่าน")-COUNTBLANK(\'สูตร\'!$P${SR_FIRST}:$P${SR_LAST})>0,"มีแถวไม่ผ่าน","ผ่าน")',
    9: f'=IF(COUNTIF(\'เมนู\'!${cK}${MN_FIRST}:${cK}${MN_LAST},"<>ผ่าน")-COUNTBLANK(\'เมนู\'!${cK}${MN_FIRST}:${cK}${MN_LAST})>0,"มีแถวไม่ผ่าน","ผ่าน")',
}
items = ['ลบแถวตัวอย่าง (สีเทา) ในแทบที่กรอกแล้ว',
         'ค้นทุกวัตถุดิบในแทบ วัตถุดิบที่มีอยู่แล้ว ก่อน ทั้งชื่อไทยและอังกฤษ',
         'แทบ วัตถุดิบใหม่ ทุกแถวขึ้น ผ่าน',
         'ชื่อวัตถุดิบเป็นชื่อที่ตลาดขาย ไม่มีวิธีเตรียม (หมัก ปอก หั่น ต้ม) ในชื่อ',
         'ส่วนที่ทิ้ง (เปลือก ก้าง เมล็ด) อยู่ในปริมาณสูตร และเขียนไว้ในหมายเหตุ',
         'วัตถุดิบหลักที่มีอยู่แล้ว ใช้ตัวเลือกชุดเดียวกับเมนูอื่นทุกร้าน',
         'แทบ สูตร ทุกแถวขึ้น ผ่าน',
         'ตัวเลือกดาวสูงแพงกว่าและต่างกันจริง ไม่มีตัวเลือกที่ดีกว่าทุกด้านฟรี',
         'แทบ เมนู ทุกแถวขึ้น ผ่าน (หรือเขียนเหตุผลในหมายเหตุ)',
         'ทุกเมนูมีเครื่องผลิตที่ร้านนั้นติดตั้งได้',
         'ความชอบครบ 12 กลุ่มทุกเมนู และมีเหตุผลรองรับ',
         'ธุรกิจใหม่: ตลาดลูกค้าครบ 12 กลุ่ม 13 อากาศ และจำนวนต่อออเดอร์ทุกกลุ่มรวม 100',
         'ไม่ใช้ระบบที่เกมยังไม่มี (เช่น เตรียมของล่วงหน้า คิวรอ) ถ้าต้องการให้ใส่ในคำถาม',
         'ข้อความที่ผู้เล่นเห็นเป็นคำเต็ม อ่านเข้าใจทันที ใช้ ซื้อกลับ ไม่ใช้ กลับบ้าน',
         'เรื่องที่ไม่แน่ใจทั้งหมดอยู่ในแทบ คำถามถึง Aum']
for i, t in enumerate(items, 1):
    r = 4 + i
    ck.cell(row=r, column=1, value=i).font = fnt
    ck.cell(row=r, column=2, value=t).font = fnt
    c = ck.cell(row=r, column=3); c.fill = INP; c.border = box
    if i in auto:
        c = ck.cell(row=r, column=4, value=auto[i]); c.fill = CALC; c.font = fnt
dv(ck, 'ใช่/ไม่ใช่', 'C5:C19')

# ---------- วิธีใช้ ----------
hw = wb.create_sheet('วิธีใช้', 0)
title(hw, 'เทมเพลตออกแบบเมนู ร้าน และธุรกิจใหม่ — Siam Foodventure', 'ใช้คู่กับเอกสาร "คู่มือออกแบบเมนู ร้าน และธุรกิจใหม่"')
hw.column_dimensions['A'].width = 6; hw.column_dimensions['B'].width = 110
lines = [
    ('สีของช่อง', None),
    ('', 'สีเหลือง = ช่องที่ต้องกรอก'), ('', 'สีเขียว = สูตรคำนวณให้เอง ห้ามพิมพ์ทับ'), ('', 'สีเทา = แถวตัวอย่าง ลบได้ก่อนส่ง'), ('', 'สีฟ้าอ่อน = ข้อมูลอ้างอิงจากเกม ห้ามแก้'), ('', 'สีแดงในคอลัมน์ ตรวจ = มีปัญหา ต้องแก้ก่อนส่ง'),
    ('ลำดับการกรอก', None),
    ('1', 'ธุรกิจใหม่เท่านั้น: กรอกแทบ ธุรกิจ, ตลาดลูกค้า และ จำนวนต่อออเดอร์'),
    ('2', 'ค้นวัตถุดิบทุกตัวในแทบ วัตถุดิบที่มีอยู่แล้ว (กด Ctrl+F) ถ้ามีให้ใช้รหัสเดิม'),
    ('3', 'ถ้าไม่มีจริงๆ ค่อยกรอกแทบ วัตถุดิบใหม่ พร้อมเหตุผลว่าทำไมของเดิมใช้แทนไม่ได้'),
    ('4', 'กรอกแทบ สูตร: 1 แถวต่อ 1 ช่องวัตถุดิบ ปริมาณเป็น g หรือ ml รวมส่วนที่ทิ้งแล้ว ใส่ทั้งตัวเลือกธรรมดา (ดาวน้อยสุด ถ้าดาวเท่ากันตัวถูกกว่า) และตัวเลือกแพงสุด'),
    ('5', 'กรอกแทบ เมนู: หัวเมนู บรรจุภัณฑ์ ความชอบ 12 กลุ่ม และราคาขายจริงในตลาด (ของเวอร์ชันธรรมดา) แล้วดูราคาอ้างอิง สัดส่วนต้นทุน และจำนวนคนที่ยังซื้อเวอร์ชันแพงสุด'),
    ('6', 'ถ้ามีเครื่องใหม่ ของสั่งเพิ่ม หรือท็อปปิ้ง กรอกแทบนั้นๆ'),
    ('7', 'เรื่องที่ไม่แน่ใจใส่แทบ คำถามถึง Aum ห้ามเดา'),
    ('8', 'ไล่แทบ เช็กลิสต์ก่อนส่ง ให้เป็น Y ทุกข้อ แล้วส่งไฟล์นี้ให้ Aum'),
    ('การคำนวณ', None),
    ('', 'คะแนนต่อช่อง = ปัดขึ้น(ราคาซื้อ × ปริมาณ ÷ ขนาดหน่วยซื้อ × ตัวคูณดาว × ตัวคูณผลกระทบ)'),
    ('', 'ราคาอ้างอิง = 20 บาท + ขั้นละ 2 คะแนน: ขั้นละ 3 บาท (คะแนน 3–50) 5 บาท (51–100) 10 บาท (101–200) 15 บาท (201 ขึ้นไป)'),
    ('', 'สัดส่วนต้นทุน = (ต้นทุนวัตถุดิบ + บรรจุภัณฑ์) ÷ ราคาอ้างอิง (Aum 2026-12-06) เวอร์ชันธรรมดาต้องอยู่ 30–60% เวอร์ชันแพงสุดไม่เกิน 70% ถ้านอกช่วงต้องเขียนเหตุผล'),
    ('', 'ราคาขายจริงในตลาดเทียบกับเวอร์ชันธรรมดาเท่านั้น ห่างได้ไม่เกิน 30% ตัวเลือกพรีเมียม เช่น เนื้อวากิว ไม่ต้องเทียบตลาด'),
    ('', 'เพดานราคาตามกลุ่มลูกค้า: แต่ละกลุ่มซื้อครบเมื่อราคาไม่เกิน ราคาธรรมดา × เพดานของกลุ่ม (1.3–6 เท่า) เกินแล้วคนซื้อลดตามตารางขั้นบันได ไม่มีวันเป็น 0 คอลัมน์ "เวอร์ชันแพงสุดยังขายได้กี่คนจาก 100" คิดที่ราคาอ้างอิงของเวอร์ชันแพงสุดในย่านธุรกิจ'),
    ('', 'ค่าทั้งหมดอยู่ในแทบ ค่าที่อนุญาต และดึงจากข้อมูลเกม'),
    ('ข้อมูลอ้างอิง', None),
    ('', f'วัตถุดิบในเกม {len(opts)} ตัวเลือก และเมนูในเกม {len(products)} เมนู ดึงจากข้อมูลเกมในโฟลเดอร์ data/ วันที่สร้างไฟล์ {datetime.date.today().isoformat()}'),
]
r = 4
for a, b in lines:
    if b is None:
        hw.cell(row=r, column=1, value=a).font = Font(name=F, size=12, bold=True); r += 1; continue
    hw.cell(row=r, column=1, value=a).font = fnt
    c = hw.cell(row=r, column=2, value=b); c.font = fnt; c.alignment = wrap
    if b.startswith('สีเหลือง'): c.fill = INP
    if b.startswith('สีเขียว'): c.fill = CALC
    if b.startswith('สีเทา'): c.fill = EX
    if b.startswith('สีฟ้า'): c.fill = REF
    if b.startswith('สีแดง'): c.fill = RED
    r += 1

for ws in (ex, em, va):
    ws.sheet_properties.tabColor = '9BC2E6'
for ws in (nw, sr, mn, bz, mk, eq, ad, tp):
    ws.sheet_properties.tabColor = 'FFD966'
order = ['วิธีใช้', 'ธุรกิจ', 'ตลาดลูกค้า', 'จำนวนต่อออเดอร์', 'เมนู', 'สูตร', 'วัตถุดิบใหม่', 'อุปกรณ์ใหม่', 'ของสั่งเพิ่ม', 'ท็อปปิ้ง', 'คำถามถึง Aum', 'เช็กลิสต์ก่อนส่ง', 'วัตถุดิบที่มีอยู่แล้ว', 'เมนูที่มีอยู่แล้ว', 'ค่าที่อนุญาต']
wb._sheets = [wb[n] for n in order]
wb.active = 0
wb.save(OUT)
print('saved', OUT)
