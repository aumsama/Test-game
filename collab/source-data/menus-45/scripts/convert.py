"""Convert AUM2_45_Menus.xlsx + current game data into the new per-business data files (AUM2-CHG-156)."""
import json, sys, os, collections
import openpyxl

XLSX = sys.argv[1]
REPO = sys.argv[2]
D = os.path.join(REPO, 'data')
OLD = sys.argv[3] if len(sys.argv) > 3 else D
wb = openpyxl.load_workbook(XLSX, data_only=True)

def load(p): return json.load(open(os.path.join(OLD, p), encoding='utf-8'))
def is_scalar(v): return not isinstance(v, (dict, list))
def fmt(v, ind=0):
    """JSON like the repo's hand-written files: objects one key per line, scalar arrays (and arrays of scalar arrays) on one line."""
    pad = '  ' * ind
    if isinstance(v, dict):
        if not v: return '{}'
        items = [f'{pad}  {json.dumps(k, ensure_ascii=False)}: {fmt(x, ind + 1)}' for k, x in v.items()]
        return '{\n' + ',\n'.join(items) + f'\n{pad}}}'
    if isinstance(v, list):
        if all(is_scalar(x) for x in v) or all(isinstance(x, list) and all(is_scalar(y) for y in x) for x in v):
            return json.dumps(v, ensure_ascii=False).replace('],[', '], [')
        items = [f'{pad}  {fmt(x, ind + 1)}' for x in v]
        return '[\n' + ',\n'.join(items) + f'\n{pad}]'
    return json.dumps(v, ensure_ascii=False)
def write(path, doc):
    open(path, 'w', encoding='utf-8').write(fmt(doc) + '\n')
ing_old = load('ingredients.json')
prod_old = load('products.json')
market = load('market.json')
economy = load('economy.json')

BIZ = {'ร้านหมูปิ้ง': 'pork_skewer', 'ร้านข้าวกล่อง': 'boxed_meal', 'ร้านน้ำปั่น': 'smoothie', 'ร้านกาแฟ': 'coffee',
       'ร้านอาหารอีสาน': 'isan_food', 'ร้านอาหารเหนือ': 'northern_food', 'ร้านอาหารตามสั่ง': 'made_to_order'}
STATION = {'เตาผัด': 'stove', 'เตาย่าง': 'grill', 'เครื่องปั่น': 'blender', 'เครื่องไสน้ำแข็ง SP01': 'shaver',
           'เครื่องสกัดเย็น SP03': 'juicer', 'เครื่องเอสเปรสโซ': 'espresso_machine', 'ครก': 'mortar'}
UNIT_SELL = {'ชุด': 'set', 'กล่อง': 'box', 'แก้ว': 'cup'}
STORAGE = {'สด': 'fresh', 'แห้ง': 'dry', 'แช่แข็ง': 'fresh'}  # Aum 2026-12-06: coconut ice cream kept fresh in the fridge
PUNIT = {'กก.': 'kg', 'ลิตร': 'L', 'ถาด': 'tray'}
RUNIT = {'กรัม': 'g', 'มล.': 'ml'}

MENU_ID = {
 'หมูปิ้งแกงฮังเล': 'pork_skewer_hang_lay_set', 'หมูปิ้งตะไคร้พริกไทยอ่อน': 'pork_skewer_lemongrass_set',
 'หมูปิ้งพริกขิง': 'pork_skewer_prik_khing_set', 'หมูปิ้งมะขามพริกคั่ว': 'pork_skewer_tamarind_set',
 'หมูปิ้งกะทิใบมะกรูด': 'pork_skewer_coconut_set',
 'ข้าวไก่ย่างขมิ้นน้ำจิ้มมะขาม': 'turmeric_chicken_rice', 'ข้าวหมูอบพะโล้ไข่ยางมะตูม': 'palo_pork_egg_rice',
 'ข้าวปลาทูทอดซอสมะขาม': 'fried_mackerel_tamarind_rice', 'ข้าวหน้าไก่คั่วพริกเกลือใบมะกรูด': 'salt_chili_chicken_rice',
 'ข้าวหมูตุ๋นพริกแกงใต้': 'southern_curry_pork_rice',
 'สมูทตี้มะม่วงข้าวเหนียวกะทิ': 'mango_sticky_rice_smoothie', 'สมูทตี้กล้วยบวชชี': 'banana_coconut_smoothie',
 'สมูทตี้สับปะรดโหระพา': 'pineapple_basil_smoothie', 'สมูทตี้ขนุนกะทิใบเตย': 'jackfruit_pandan_smoothie',
 'สมูทตี้เสาวรสมะพร้าวอ่อน': 'passion_coconut_smoothie', 'บิงซูบัวลอยไข่เค็ม': 'bua_loy_salted_egg_bingsu',
 'บิงซูข้าวเหนียวดำมะพร้าวอ่อน': 'black_sticky_rice_bingsu', 'บิงซูลอดช่องน้ำกะทิ': 'lod_chong_bingsu',
 'บิงซูกล้วยเชื่อมกะทิเค็ม': 'candied_banana_bingsu', 'บิงซูไอศกรีมกะทิขนมปังปิ้ง': 'coconut_ice_cream_toast_bingsu',
 'ฝรั่งพริกเกลือมะนาว': 'guava_chili_salt_cold_press_juice', 'สับปะรดขิงมะกรูด': 'pineapple_ginger_cold_press_juice',
 'แตงโมมะนาวใบสะระแหน่': 'watermelon_lime_mint_cold_press_juice', 'ส้มเขียวหวานเสาวรสตะไคร้': 'tangerine_passion_cold_press_juice',
 'มะม่วงดิบสับปะรดใบโหระพา': 'green_mango_pineapple_cold_press_juice',
 'ลาเต้ใบเตยน้ำตาลโตนด': 'coffee_pandan_palm_sugar_latte', 'อเมริกาโน่ส้มจี๊ดน้ำผึ้ง': 'coffee_calamansi_honey_americano',
 'เอสเปรสโซมะพร้าวคั่ว': 'coffee_toasted_coconut_espresso', 'มอคค่างาดำกะทิ': 'coffee_black_sesame_coconut_mocha',
 'กาแฟดำมะขามน้ำตาลอ้อย': 'coffee_tamarind_cane_sugar_black',
 'ลาบเห็ดเผาะย่าง': 'isan_larb_grilled_puffball', 'ส้มตำข้าวโพดย่างไข่เค็ม': 'isan_som_tam_corn_salted_egg',
 'ข้าวจี่ไส้หมูน้ำตก': 'isan_khao_jee_nam_tok', 'แกงอ่อมเนื้อตุ๋น': 'isan_gaeng_om_beef', 'ต้มแซ่บเห็ดรวมข้าวคั่ว': 'isan_tom_saep_mushroom',
 'ข้าวซอยเนื้อตุ๋นพริกคั่ว': 'north_khao_soi_beef', 'ข้าวผัดไส้อั่วน้ำพริกหนุ่ม': 'north_sai_ua_fried_rice',
 'ขนมจีนน้ำเงี้ยวหมูกรอบ': 'north_khanom_chin_nam_ngiao_crispy_pork', 'ข้าวเหนียวจี่ไส้แกงฮังเล': 'north_khao_jee_hang_lay',
 'คั่วโฮะหมูย่าง': 'north_khua_ho_grilled_pork',
 'ข้าวผัดน้ำพริกเผาปลาสลิด': 'made_to_order_salid_chili_jam_fried_rice', 'ไข่ข้นกะเพราหมูกรอบราดข้าว': 'made_to_order_crispy_pork_basil_omelet_rice',
 'เส้นใหญ่คั่วไก่ซอสพริกขิง': 'made_to_order_ginger_chili_chicken_noodle', 'ผัดซีอิ๊วไก่ย่างขมิ้น': 'made_to_order_turmeric_chicken_pad_see_ew',
 'บะหมี่ผัดต้มยำแห้งกุ้งย่าง': 'made_to_order_tom_yum_shrimp_noodle',
}
OPT_ID = {
 'V169': 'pork_neck_kurobuta', 'V170': 'light_soy_sauce_basic', 'V173': 'green_peppercorn_fresh', 'V182': 'turmeric_root_fresh',
 'V183': 'turmeric_root_surat', 'V185': 'five_spice_powder', 'V188': 'thai_mackerel_meat', 'V189': 'thai_mackerel_maeklong',
 'V191': 'southern_curry_paste_basic', 'V192': 'southern_curry_paste_handpounded', 'V194': 'salid_fish_sun_dried',
 'V195': 'salid_fish_bang_bo', 'V197': 'chili_jam_basic', 'V199': 'chili_jam_dried_shrimp', 'V200': 'oyster_sauce_basic',
 'V201': 'oyster_sauce_extract', 'V203': 'dry_noodle_thai_instant', 'V204': 'dry_noodle_korean_ramyeon',
 'V205': 'dry_noodle_japanese_ramen', 'V206': 'lime_juice_basic', 'V207': 'lime_juice_paen', 'V210': 'banana_nuan_chan',
 'V211': 'banana_pak_chong', 'V212': 'pandan_leaf_fresh', 'V215': 'thai_basil_fresh', 'V217': 'jackfruit_fresh',
 'V218': 'jackfruit_thong_prasert', 'V219': 'jackfruit_daeng_suriya', 'V220': 'passion_fruit_purple', 'V221': 'passion_fruit_yellow',
 'V223': 'glutinous_rice_flour_basic', 'V225': 'pumpkin_fresh', 'V226': 'salted_egg_basic', 'V227': 'salted_egg_chaiya',
 'V229': 'sticky_rice_black_luem_phua', 'V230': 'sticky_rice_black_luem_phua_organic', 'V231': 'lod_chong_pandan',
 'V233': 'coconut_ice_cream_basic', 'V236': 'bread_slice_white', 'V237': 'bread_slice_brioche', 'V238': 'guava_kimju',
 'V239': 'guava_paen_sithong', 'V241': 'makrut_lime_fresh', 'V243': 'watermelon_jintara', 'V246': 'orange_tangerine_bang_mot',
 'V247': 'orange_tangerine_sai_nam_phueng', 'V248': 'green_mango_kaew', 'V249': 'green_mango_raed', 'V251': 'palm_sugar_phetchaburi',
 'V253': 'calamansi_juice_basic', 'V256': 'honey_longan', 'V257': 'honey_lychee', 'V258': 'honey_coffee_blossom',
 'V259': 'toasted_coconut_basic', 'V262': 'black_sesame_toasted', 'V265': 'cane_sugar_unrefined', 'V266': 'cane_sugar_block',
 'V268': 'puffball_mushroom_cotton', 'V269': 'puffball_mushroom_leather', 'V271': 'sweet_corn_kernel', 'V272': 'sweet_corn_bicolor',
 'V274': 'sticky_rice_rd6', 'V275': 'sticky_rice_khiao_ngu', 'V276': 'beef_shank', 'V277': 'beef_brisket_crying_tiger',
 'V279': 'oyster_mushroom_bhutan', 'V282': 'straw_mushroom_basic', 'V283': 'straw_mushroom_button', 'V285': 'king_oyster_mushroom_basic',
}
CATEGORY = {
 'meat_seafood': ('เนื้อสัตว์ ไข่ และอาหารทะเล', 'pork_meat chicken_meat chicken_thigh beef_meat beef_stew_cut pork_spare_rib pork_blood_curd sausage_casing shrimp dried_shrimp thai_mackerel salid_fish egg salted_egg'),
 'vegetables_herbs': ('ผัก สมุนไพร และเห็ด', 'acacia_shoot bamboo_shoot cabbage chili chinese_kale coriander cucumber dill flowering_cabbage galangal garlic ginger green_chili green_papaya holy_basil kaffir_lime_leaf lemongrass lime mint_leaf napa_cabbage onion shallot spring_onion thai_eggplant tomato water_spinach wood_ear_mushroom yanang_juice yardlong_bean green_peppercorn turmeric_root pandan_leaf thai_basil pumpkin puffball_mushroom sweet_corn oyster_mushroom straw_mushroom king_oyster_mushroom'),
 'fruit': ('ผลไม้และน้ำผลไม้', 'banana mango watermelon pineapple strawberry orange dragonfruit avocado coconut kiwi jackfruit passion_fruit_pulp guava makrut_lime_fruit green_mango orange_juice lime_juice calamansi_juice'),
 'dairy_coconut_milk': ('นม ครีม และกะทิ', 'milk_base cream_cheese whipped_cream evaporated_milk sweetened_condensed_milk yogurt coconut_milk'),
 'rice_noodles_flour': ('ข้าว เส้น แป้ง และขนมปัง', 'jasmine_rice sticky_rice egg_noodles glass_noodle rice_vermicelli wide_rice_noodle dry_wheat_noodle tapioca_starch glutinous_rice_flour bread_slice'),
 'sauces_seasonings': ('ซอส เครื่องปรุง พริกแกง และน้ำตาล', 'pork_marinade black_pepper cooking_oil cooking_seasoning dark_soy_sauce light_soy_sauce dried_chili_flakes fermented_fish_sauce fermented_soybean fermented_soybean_paste fish_sauce hang_lay_paste khae_paste khao_soi_paste nam_ngiao_paste nam_prik_aong_paste northern_lap_spices red_curry_paste southern_curry_paste chili_jam oyster_sauce suki_sauce tamarind_paste sea_salt five_spice palm_sugar cane_sugar honey sweetener_base'),
 'nuts_dried_pickled': ('ถั่ว งา ของแห้ง และของดอง', 'dried_cotton_flower pickled_garlic pickled_mustard roasted_rice_powder peanut roasted_peanut sesame black_sesame cashew_nut toasted_coconut'),
 'drinks_coffee': ('กาแฟ โกโก้ น้ำ และน้ำแข็ง', 'coffee_bean cocoa_powder drinking_water ice'),
 'ready_made': ('ของสำเร็จรูปและท็อปปิ้ง', 'crispy_pork lod_chong coconut_ice_cream wafer tapioca_pearl fruit_jelly'),
}
CAT_OF = {p: c for c, (_, ps) in CATEGORY.items() for p in ps.split()}

def tab(name):
    rows = list(wb[name].iter_rows(values_only=True))
    h = next(i for i, r in enumerate(rows) if r and r[0] == 'x')
    return rows[h], [r for r in rows[h + 1:] if any(c not in (None, '') for c in r)]

# ---------- ingredients ----------
old_opts = {o['optionId']: o for o in ing_old['options']}
_, irows = tab('วัตถุดิบ')
vmap = {}
new_opts = []
diffs = []
for r in irows:
    name, stars, punit, price, storage, runit, per, smult, impact, oid, parent, egroup, src, detail, vcode = r[1:16]
    oid = oid or OPT_ID[vcode]
    vmap[vcode] = oid
    o = {'optionId': oid, 'parentIngredientId': parent, 'displayNameTh': name, 'storageClass': STORAGE[storage],
         'purchaseUnit': PUNIT[punit], 'recipeUnit': RUNIT[runit], 'basePriceThb': price, 'stars': stars,
         'starMultiplier': smult, 'impactMultiplier': impact}
    if per != 1000: o['stockPerPurchaseUnit'] = per
    if punit == 'ถาด': o['displayUnit'] = 'egg'; o['gramsPerDisplayUnit'] = 60
    o['_group'] = egroup if egroup in ('meat', 'vegetable', 'fruit', 'dairy') else None
    if oid in old_opts:
        g = old_opts[oid]
        for k in ('parentIngredientId', 'displayNameTh', 'storageClass', 'purchaseUnit', 'recipeUnit', 'basePriceThb', 'stars', 'starMultiplier', 'impactMultiplier'):
            if g.get(k) != o.get(k): diffs.append((oid, k, g.get(k), o.get(k)))
    else:
        new_opts.append(o)
print('existing-option differences:', diffs)
# Crispy pork (Aum 2026-12-06, Q7/Q15) and mineral water (Aum's note, Q12)
new_opts += [
 {'optionId': 'crispy_pork_regular', 'parentIngredientId': 'crispy_pork', 'displayNameTh': 'หมูกรอบ', 'storageClass': 'fresh', 'purchaseUnit': 'kg', 'recipeUnit': 'g', 'basePriceThb': 280, 'stars': 2, 'starMultiplier': 0.5, 'impactMultiplier': 2, '_group': 'meat'},
 {'optionId': 'crispy_pork_lean', 'parentIngredientId': 'crispy_pork', 'displayNameTh': 'หมูกรอบมันน้อย', 'storageClass': 'fresh', 'purchaseUnit': 'kg', 'recipeUnit': 'g', 'basePriceThb': 360, 'stars': 3, 'starMultiplier': 0.6, 'impactMultiplier': 2, '_group': 'meat'},
 {'optionId': 'drinking_water_mineral', 'parentIngredientId': 'drinking_water', 'displayNameTh': 'น้ำแร่', 'storageClass': 'dry', 'purchaseUnit': 'L', 'recipeUnit': 'ml', 'basePriceThb': 15, 'stars': 2, 'starMultiplier': 0.5, 'impactMultiplier': 2, '_group': None},
]
groups = collections.defaultdict(set)
for o in new_opts:
    if o['_group']: groups[o['_group']].add(o['parentIngredientId'])
renamed = dict(old_opts)
renamed['cooking_seasoning_basic'] = {**old_opts['cooking_seasoning_basic'], 'displayNameTh': 'ซอสอเนกประสงค์'}
all_opts = list(renamed.values()) + [{k: v for k, v in o.items() if k != '_group'} for o in new_opts]
missing = sorted({o['parentIngredientId'] for o in all_opts} - set(CAT_OF))
assert not missing, missing
os.makedirs(os.path.join(D, 'ingredients'), exist_ok=True)
for cat, (nameTh, _) in CATEGORY.items():
    opts = [o for o in all_opts if CAT_OF[o['parentIngredientId']] == cat]
    # Group options of one parent together, keeping the first appearance order of each parent.
    order = list(dict.fromkeys(o['parentIngredientId'] for o in opts))
    opts.sort(key=lambda o: order.index(o['parentIngredientId']))
    write(os.path.join(D, 'ingredients', f'{cat}.json'), {'schemaVersion': 1, 'category': cat, 'nameTh': nameTh,
          'source': 'file 06 §14 (pork-shop Balance AUM2-CHG-048, names CHG-046; meat catalog CHG-045) and §19 (CHG-062 options); options added by AUM2-CHG-156 come from AUM2_45_Menus.xlsx (collab/source-data/menus-45/), crispy pork and mineral water from Aum 2026-12-06',
          'options': opts})
print('options total', len(all_opts), 'new', len(new_opts))
json.dump({k: sorted(v) for k, v in groups.items()}, open('/tmp/new_supply_groups.json', 'w'), indent=1)

# ---------- menus ----------
_, mrows = tab('เมนู')
menus = [(r[2], BIZ[r[3]], r[4], r[5], UNIT_SELL[r[6]], r[7]) for r in mrows if r[1]]
srows = list(wb['ระบบเกม'].iter_rows(values_only=True))
start = next(i for i, r in enumerate(srows) if r and 'สถานีผลิตและผลต่อระบบ' in [str(c) for c in r])
given_id, station = {}, {}
for r in srows[start + 1:]:
    v = [x for x in r if x not in (None, '')]
    if len(v) >= 3 and str(v[1]).startswith('ร้าน'):
        if str(v[2]) in STATION: station[v[0]] = STATION[v[2]]
        elif len(v) > 3 and str(v[3]) in STATION: given_id[v[0]] = v[2]; station[v[0]] = STATION[v[3]]
        else: print('station row skipped:', v[:3])
station['ข้าวไก่ย่างขมิ้นน้ำจิ้มมะขาม'] = 'stove'  # Aum 2026-12-06 Q2: pan-grilled on the stove
_, rrows = tab('สูตร')
recipes = collections.OrderedDict()
for r in rrows:
    name = r[1]
    key = (name, BIZ[r[19]]) if name == 'ข้าวเหนียว' else name
    opts = [vmap[c] for c in r[15:19] if c]
    recipes.setdefault(key, []).append({'parentIngredientId': r[13], 'quantity': r[4], 'unit': RUNIT[r[5]], 'allowedOptions': opts, '_v': r[2]})
_, crows = tab('ลูกค้า')
pref = {r[1]: list(r[3:15]) for r in crows if r[1] and r[3] is not None}

CRISPY = {'ขนมจีนน้ำเงี้ยวหมูกรอบ', 'คะน้าหมูกรอบราดข้าว', 'ไข่ข้นกะเพราหมูกรอบราดข้าว'}
MINERAL = {'อเมริกาโนร้อน', 'อเมริกาโนเย็น', 'อเมริกาโนส้ม', 'อเมริกาโน่ส้มจี๊ดน้ำผึ้ง'}
TOASTER = {'บิงซูไอศกรีมกะทิขนมปังปิ้ง'}
opt_by_id = {o['optionId']: o for o in all_opts}
new_products = collections.defaultdict(list)
check = []
for name, biz, price, cost, unit, score in menus:
    pid = given_id.get(name) or MENU_ID[name]
    slots = []
    for s in recipes[name]:
        s = dict(s); s.pop('_v')
        if name in CRISPY and s['allowedOptions'] == ['pork_belly']:
            s = {'parentIngredientId': 'crispy_pork', 'quantity': round(s['quantity'] * 0.8), 'unit': 'g', 'allowedOptions': ['crispy_pork_regular', 'crispy_pork_lean']}
        if name in MINERAL and s['parentIngredientId'] == 'drinking_water':
            s['allowedOptions'] = s['allowedOptions'] + ['drinking_water_mineral']
        if s['parentIngredientId'] in ('egg', 'salted_egg') and s['quantity'] % 60 == 0:
            s['displayQuantity'] = s['quantity'] // 60; s['displayUnit'] = 'egg'
        if isinstance(s['quantity'], float) and s['quantity'].is_integer(): s['quantity'] = int(s['quantity'])
        slots.append(s)
    parents = [s['parentIngredientId'] for s in slots]
    if len(set(parents)) != len(parents): print('DUPLICATE PARENT', pid, parents)
    if name in MINERAL and not any(s['parentIngredientId'] == 'drinking_water' for s in slots): print('NO WATER SLOT', name)
    p = {'productId': pid, 'displayNameTh': name, 'sellUnit': unit, 'equipmentFamily': station[name],
         'recipeSlots': slots, 'requiresBox': unit != 'cup', 'requiresBag': True, 'requiresCup': unit == 'cup'}
    if name in TOASTER: p['requiresEquipmentFamilies'] = ['toaster']
    new_products[biz].append(p)
    check.append((pid, name, biz, price, cost, score))
json.dump(check, open('/tmp/menu_check.json', 'w', encoding='utf-8'), ensure_ascii=False)
print('menus', sum(len(v) for v in new_products.values()))

os.makedirs(os.path.join(D, 'products'), exist_ok=True)
old_by_biz = collections.defaultdict(list)
for p in prod_old['products']:
    q = dict(p); q.pop('businessTypeId'); old_by_biz[p['businessTypeId']].append(q)
for biz in BIZ.values():
    rows = old_by_biz[biz] + new_products[biz]
    ids = [p['productId'] for p in rows]; assert len(set(ids)) == len(ids)
    write(os.path.join(D, 'products', f'{biz}.json'), {'schemaVersion': 1, 'businessTypeId': biz,
          'source': prod_old['source'] + ' Menus added by AUM2-CHG-156 come from AUM2_45_Menus.xlsx (collab/source-data/menus-45/).',
          'products': rows})

# ---------- businesses ----------
SEG = ['school_student', 'white_collar', 'blue_collar', 'lower_income_family', 'middle_income_family', 'food_enthusiast',
       'health_conscious', 'tourist', 'homemaker', 'university_student', 'wealthy_family', 'senior_citizen']
def prefs_for(biz, old_block):
    out = {}
    if old_block:
        for i, pid in enumerate(old_block['productOrder']):
            out[pid] = [old_block['productPreference'][s][i] for s in SEG]
    for p in new_products[biz]:
        out[p['productId']] = pref[p['displayNameTh']]
    return out
B = market['businesses']
pork_market = {'source': 'file 06 §17 (trial propensity set, Aum 2026-11-29), §10 weather; new-menu preference from AUM2_45_Menus.xlsx (AUM2-CHG-156)',
               'purchasePropensityPct': market['porkPurchasePropensityPct'], 'basketPct': market['porkBasketPct'],
               'weatherDeltaHundredths': market['porkWeatherDeltaHundredths']}
def copy_market(src_id, note):
    b = B[src_id]
    return {'source': note, 'purchasePropensityPct': b['purchasePropensityPct'], 'basketPct': b['basketPct'], 'weatherDeltaHundredths': b['weatherDeltaHundredths']}
SHOP = {
 'pork_skewer': {'productionPoints': [{'pointId': 'grill_1', 'families': ['grill'], 'spot': 'counter_1'}, {'pointId': 'grill_2', 'families': ['grill'], 'spot': 'counter_2'}], 'rearCounterExtraFamilies': []},
 'boxed_meal': {'productionPoints': [{'pointId': 'stove_1', 'families': ['stove'], 'spot': 'floor_1'}, {'pointId': 'stove_2', 'families': ['stove'], 'spot': 'floor_2'}], 'rearCounterExtraFamilies': [], 'shortRearCounter': True},
 'smoothie': {'productionPoints': [{'pointId': 'blender_1', 'families': ['blender', 'shaver', 'juicer'], 'spot': 'counter_1'}, {'pointId': 'blender_2', 'families': ['blender', 'shaver', 'juicer'], 'spot': 'counter_2'}], 'rearCounterExtraFamilies': ['foam_mixer', 'toaster']},
 'coffee': {'productionPoints': [{'pointId': 'espresso_1', 'families': ['espresso_machine'], 'spot': 'counter_1'}, {'pointId': 'espresso_2', 'families': ['espresso_machine'], 'spot': 'counter_2'}], 'rearCounterExtraFamilies': []},
 'isan_food': {'productionPoints': [{'pointId': 'cook_1', 'families': ['stove', 'grill'], 'spot': 'floor_1'}, {'pointId': 'cook_2', 'families': ['stove', 'grill'], 'spot': 'floor_2'}], 'rearCounterExtraFamilies': ['mortar'], 'shortRearCounter': True},
 'northern_food': {'productionPoints': [{'pointId': 'cook_1', 'families': ['stove', 'grill'], 'spot': 'floor_1'}, {'pointId': 'cook_2', 'families': ['stove', 'grill'], 'spot': 'floor_2'}], 'rearCounterExtraFamilies': [], 'shortRearCounter': True},
 'made_to_order': {'productionPoints': [{'pointId': 'stove_1', 'families': ['stove'], 'spot': 'floor_1'}, {'pointId': 'stove_2', 'families': ['stove'], 'spot': 'floor_2'}], 'rearCounterExtraFamilies': [], 'shortRearCounter': True},
}
RICE_MIN = {'homemaker': 4, 'lower_income_family': 4, 'middle_income_family': 4, 'wealthy_family': 4}
def rice(biz, grams):
    s = recipes[('ข้าวเหนียว', biz)][0]
    return {'addOnId': f"{'isan' if biz == 'isan_food' else 'north'}_sticky_rice", 'nameTh': 'ข้าวเหนียว',
            'parentIngredientId': 'sticky_rice', 'gramsPerUnit': grams, 'allowedOptions': s['allowedOptions'],
            'priceThbByStars': {'1': 10, '2': 15, '3': 20}, 'minUnitsBySegment': RICE_MIN, 'defaultMinUnits': 1}
NOTE_FOOD = 'Temporary: copied from boxed_meal (AUM2_45_Menus.xlsx "เทียบเคียงตลาด", AUM2-CHG-156); menu preference from the 12-segment sheet'
NOTE_COFFEE = 'Temporary: copied from smoothie (AUM2_45_Menus.xlsx "เทียบเคียงตลาด", AUM2-CHG-156); menu preference from the 12-segment sheet'
BUSINESSES = [
 ('pork_skewer', 1, 'ร้านหมูปิ้ง', 'หมูปิ้งย่างร้อน ๆ ขายเป็นชุดคู่กับข้าวเหนียว', 'ชุด', 'ติดตั้งเตาปิ้งอย่างน้อย 1 เครื่องก่อน', 'takeaway', ['grill'], (0.4, 0.8), None, pork_market, prefs_for('pork_skewer', None)),
 ('boxed_meal', 2, 'ร้านข้าวกล่อง', 'อาหารจานเดียวบรรจุกล่อง', 'กล่อง', 'ติดตั้งเตาผัดที่ใช้งานได้อย่างน้อย 1 เครื่องก่อน', 'takeaway', ['stove'], (0.5, 1.0), None, {**copy_market('boxed_meal', B['boxed_meal']['source'])}, prefs_for('boxed_meal', B['boxed_meal'])),
 ('smoothie', 3, 'ร้านน้ำปั่น', 'น้ำผลไม้ปั่นสดๆ เย็นชื่นใจ', 'แก้ว', 'ติดตั้งเครื่องปั่นอย่างน้อย 1 เครื่องก่อน', 'takeaway', ['blender', 'shaver', 'juicer'], (0.5, 1.0), None, {**copy_market('smoothie', B['smoothie']['source'])}, prefs_for('smoothie', B['smoothie'])),
 ('coffee', 4, 'ร้านกาแฟ', 'กาแฟสดชงจากเครื่องเอสเปรสโซ ทั้งร้อนและเย็น', 'แก้ว', 'ติดตั้งเครื่องชงกาแฟอย่างน้อย 1 เครื่องก่อน', 'dine_in', ['espresso_machine'], (0.5, 1.0), None, copy_market('smoothie', NOTE_COFFEE), prefs_for('coffee', None)),
 ('isan_food', 5, 'ร้านอาหารอีสาน', 'ส้มตำ ลาบ ไก่ย่าง และข้าวเหนียว', 'กล่อง', 'ติดตั้งเตาหรือครกอย่างน้อย 1 ชิ้นก่อน', 'dine_in', ['mortar', 'grill', 'stove'], (0.5, 1.0), rice('isan_food', 75), copy_market('boxed_meal', NOTE_FOOD), prefs_for('isan_food', None)),
 ('northern_food', 6, 'ร้านอาหารเหนือ', 'ข้าวซอย น้ำเงี้ยว แกงฮังเล และน้ำพริก', 'กล่อง', 'ติดตั้งเตาอย่างน้อย 1 เครื่องก่อน', 'dine_in', ['stove', 'grill'], (0.5, 1.0), rice('northern_food', 90), copy_market('boxed_meal', NOTE_FOOD), prefs_for('northern_food', None)),
 ('made_to_order', 7, 'ร้านอาหารตามสั่ง', 'ผัดร้อน ๆ ราดข้าว และเส้นผัด ทำตามสั่ง', 'กล่อง', 'ติดตั้งเตาผัดที่ใช้งานได้อย่างน้อย 1 เครื่องก่อน', 'dine_in', ['stove'], (0.5, 1.0), None, copy_market('boxed_meal', NOTE_FOOD), prefs_for('made_to_order', None)),
]
os.makedirs(os.path.join(D, 'businesses'), exist_ok=True)
for (bid, order, name, body, unit, noeq, style, fams, (fx, ctl), addon, mk, prefs) in BUSINESSES:
    doc = {'schemaVersion': 1, 'businessTypeId': bid, 'order': order,
           'text': {'name': name, 'cardBody': body, 'sellUnit': unit, 'noEquipment': noeq},
           'serviceStyle': style, 'productionFamilies': fams, 'shop': SHOP[bid],
           'service': {'fixedMin': fx, 'controllableMin': ctl}}
    if addon: doc['orderAddOn'] = addon
    doc['market'] = {**mk, 'productPreference': prefs}
    write(os.path.join(D, 'businesses', f'{bid}.json'), doc)
print('done')
