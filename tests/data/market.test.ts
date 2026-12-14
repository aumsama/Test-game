// Data check for data/market.json and data/market_areas.json (runs with every npm test).
import { describe, expect, it } from 'vitest';
import marketData from '../../data/market.json';
import { BUSINESSES, BUSINESS_LIST } from '../../src/config/businesses';
import areaData from '../../data/market_areas.json';
import eventsData from '../../data/events.json';
import provinceData from '../../data/thailand_population_70m_77provinces.json';
import balanceDoc from '../../docs/06_BALANCE_CONFIG_V1.md?raw';
import worldDoc from '../../docs/02_BUSINESS_MARKET_AND_WORLD.md?raw';
import * as economy from '../../src/config/economy';
import * as market from '../../src/config/market';
import * as marketAreas from '../../src/config/marketAreas';
import { CATEGORY_IDS, SEGMENT_IDS, TIER_IDS, WEATHER_TYPES } from '../../src/config';

const MK = marketData;
const AR = areaData;
const EV = eventsData;

/** Rows (cells after the label) of the first Markdown table after `marker` in `doc`, keyed by the label cell. */
function tableAfter(doc: string, marker: string): Map<string, string[]> {
  const start = doc.indexOf(marker);
  expect(start, `"${marker}"`).toBeGreaterThan(-1);
  const lines = doc.slice(start).split('\n');
  const first = lines.findIndex((l) => l.startsWith('|'));
  const rows = new Map<string, string[]>();
  for (const line of lines.slice(first + 2)) {
    if (!line.startsWith('|')) break;
    const cells = line.split('|').slice(1, -1).map((c) => c.trim());
    rows.set(cells[0], cells.slice(1));
  }
  return rows;
}
const num = (s: string) => Number(s.replace(/[%,]/g, '').replace(/\(.*\)/, '').trim());
const keys = (o: object) => Object.keys(o);

/** Thai labels used by the file 06 tables, in the code's ID order. */
const SEGMENT_TH = ['นักเรียน', 'พนักงานออฟฟิศ', 'ผู้ใช้แรงงาน', 'ครอบครัวชนชั้นล่าง', 'ครอบครัวชนชั้นกลาง', 'นักชิม',
  'คนรักสุขภาพ', 'นักท่องเที่ยว', 'พ่อบ้าน/แม่บ้าน', 'นักศึกษา', 'ครอบครัวเศรษฐี', 'ผู้สูงอายุ'];
const CATEGORY_TH = ['การศึกษา', 'การค้า', 'ชุมชน', 'อุตสาหกรรม', 'ท่องเที่ยว'];
const GROUP_TH: Record<string, string> = {
  bangkok_metro: 'กรุงเทพฯ และปริมณฑล',
  industrial_city: 'เมืองอุตสาหกรรม',
  regional_hub: 'เมืองศูนย์กลาง',
  tourism_city: 'เมืองท่องเที่ยว',
  border_trade: 'เมืองการค้าชายแดน',
  agri_community: 'จังหวัดเกษตรและชุมชน',
};
const TIER_TH: Record<string, string> = { high: 'สูง', medium: 'กลาง', low: 'ต่ำ' };

/** Per-business market tables live in data/businesses/*.json (AUM2-CHG-156). */
const PORK_MK = BUSINESSES.pork_skewer.market;
const BIZ_MK = Object.fromEntries(BUSINESS_LIST.filter((b) => b.businessTypeId !== 'pork_skewer').map((b) => [b.businessTypeId, b.market]));

describe('data/market.json', () => {
  it('has schemaVersion 1 and every table is keyed by the game IDs in order', () => {
    expect(MK.schemaVersion).toBe(1);
    for (const t of [MK.segmentCompositionPct, MK.areaProfile]) expect(keys(t)).toEqual([...CATEGORY_IDS]);
    for (const t of [MK.segmentHourlyWeights, PORK_MK.purchasePropensityPct, MK.priceElasticityE, PORK_MK.basketPct]) {
      expect(keys(t)).toEqual([...SEGMENT_IDS]);
    }
    expect(keys(PORK_MK.weatherDeltaHundredths)).toEqual([...WEATHER_TYPES]);
  });

  it('shares that should add up to 100 do', () => {
    for (const [cat, row] of Object.entries(MK.segmentCompositionPct)) {
      expect(row, cat).toHaveLength(SEGMENT_IDS.length);
      expect(row.reduce((a, b) => a + b, 0), cat).toBe(100);
    }
    for (const [seg, rows] of Object.entries(PORK_MK.basketPct)) {
      expect(rows.reduce((a, [, pct]) => a + pct, 0), seg).toBe(100);
    }
    for (const [seg, w] of Object.entries(MK.segmentHourlyWeights)) {
      expect(w, seg).toHaveLength(24);
      expect(w.every((x) => Number.isInteger(x) && x > 0), seg).toBe(true);
    }
  });

  it('Bangkok trial scope matches file 06 §17', () => {
    expect(balanceDoc).toContain(
      `Province \`${MK.bangkok.provinceId}\` has ${MK.bangkok.dailyTraffic.toLocaleString('en-US')} game Traffic units/day`,
    );
  });

  it('Area operating profile matches file 06 §17', () => {
    const rows = tableAfter(balanceDoc, '**Area operating profile**');
    CATEGORY_IDS.forEach((cat, i) => {
      const [elec, water, exposure, hours] = rows.get(CATEGORY_TH[i])!;
      const p = MK.areaProfile[cat];
      expect([num(elec), num(water), Math.round(num(exposure) * 100)], cat).toEqual([
        p.baseElectricityPerOpenHour, p.baseWaterPerOpenHour, p.weatherExposureHundredths,
      ]);
      expect(hours, cat).toBe(`${AR.allowedHours[cat].open}–${AR.allowedHours[cat].close}`);
    });
  });

  it('Segment composition matches file 06 §17', () => {
    const rows = tableAfter(balanceDoc, '**Segment tables.**');
    SEGMENT_IDS.forEach((seg, s) => {
      const row = rows.get(SEGMENT_TH[s])!.map(num);
      expect(row, seg).toEqual(CATEGORY_IDS.map((cat) => MK.segmentCompositionPct[cat][s]));
    });
  });

  it('hourly weights match file 06 §17', () => {
    const rows = tableAfter(balanceDoc, '**Hourly weights**');
    SEGMENT_IDS.forEach((seg, s) => {
      const hours = rows.get(SEGMENT_TH[s])!.flatMap((block) => block.split(',').map(num));
      expect(hours, seg).toEqual(MK.segmentHourlyWeights[seg]);
    });
  });

  it('pork interest rates (trial column) and price elasticity E match file 06 §17', () => {
    const trial = tableAfter(balanceDoc, '| กลุ่มลูกค้า | อัตราสนใจเดิม | อัตราสนใจทดลอง |');
    const control = tableAfter(balanceDoc, '**Base Purchase Propensity and Price Elasticity E.**');
    expect(balanceDoc).toContain('The game uses the **อัตราสนใจทดลอง** column above as the pork-shop Base Purchase Propensity');
    SEGMENT_IDS.forEach((seg, s) => {
      expect(num(trial.get(SEGMENT_TH[s])![1]), seg).toBe(PORK_MK.purchasePropensityPct[seg]);
      expect(num(control.get(SEGMENT_TH[s])![3]), seg).toBe(MK.priceElasticityE[seg]);
    });
  });

  it('pork Integer Basket matches file 06 §17', () => {
    const rows = tableAfter(balanceDoc, '**Integer Basket by Segment and business.**');
    SEGMENT_IDS.forEach((seg, s) => {
      const pork = [...rows.get(SEGMENT_TH[s])![0].matchAll(/(\d+) หน่วย (\d+)%/g)].map((m) => [Number(m[1]), Number(m[2])]);
      expect(pork, seg).toEqual(PORK_MK.basketPct[seg]);
    });
  });

  it('weather effect and seasonal weather chances match file 06 §10', () => {
    const table = tableAfter(balanceDoc, '# 10. Weather V1');
    const weather = table.get('pork_skewer')!.map((c) => Math.round(num(c) * 100));
    expect(weather).toEqual(WEATHER_TYPES.map((w) => PORK_MK.weatherDeltaHundredths[w]));
    for (const [id, b] of Object.entries(BIZ_MK)) {
      const row = table.get(id);
      if (row) expect(row.map((c) => Math.round(num(c) * 100)), id).toEqual(WEATHER_TYPES.map((w) => (b.weatherDeltaHundredths as Record<string, number>)[w]));
    }
    for (const r of EV.weather.regions) {
      const rows = [...tableAfter(balanceDoc, `Weather Chances — ${r.id} (`).values()].map((row) => row.map(num));
      expect(rows, r.id).toEqual(r.months.map((m) => WEATHER_TYPES.map((w) => (m as Record<string, number>)[w])));
      r.months.forEach((m, i) => expect(Object.values(m).reduce((a, b) => a + b, 0), `${r.id} month ${i + 1}`).toBe(100));
    }
  });

  it('neutral attraction, share cap and default menu preference match files 02 and 06', () => {
    expect(worldDoc).toContain(`ค่า Neutral = ${MK.neutralAttractionA}`);
    expect(worldDoc).toContain(`[0,${MK.shareCapWithCompetitors.num}/${MK.shareCapWithCompetitors.den}]`);
    expect(balanceDoc).toContain(`uses only \`pork_skewer_set\`, weight ${MK.defaultProductPreference} for every Segment`);
  });
});

describe('data/market_areas.json', () => {
  it('has schemaVersion 1 and every table is keyed by the game IDs in order', () => {
    expect(AR.schemaVersion).toBe(1);
    for (const t of [AR.categoryShares, AR.tierShares, AR.provinceGroups]) expect(keys(t)).toEqual(keys(GROUP_TH));
    for (const t of [AR.tierWeight, AR.rentDivisor, AR.competitorOdds]) expect(keys(t)).toEqual([...TIER_IDS]);
    expect(keys(AR.allowedHours)).toEqual([...CATEGORY_IDS]);
  });

  it('Category and Tier Shares match file 06 §18 and add up to 100', () => {
    const cats = tableAfter(balanceDoc, '# 18. Province profiles for Market Category Shares');
    const tiers = tableAfter(balanceDoc, '## Nationwide Market Area inputs');
    for (const [group, th] of Object.entries(GROUP_TH)) {
      const c = AR.categoryShares[group as keyof typeof AR.categoryShares];
      const t = AR.tierShares[group as keyof typeof AR.tierShares];
      expect(cats.get(th)!.map(num), group).toEqual(c);
      expect(tiers.get(th)!.map(num), group).toEqual(t);
      expect(c.reduce((a, b) => a + b, 0), group).toBe(100);
      expect(t.reduce((a, b) => a + b, 0), group).toBe(100);
    }
  });

  it('every one of the 77 provinces is in exactly one group, matching file 06 §18', () => {
    const rows = tableAfter(balanceDoc, '| กลุ่มจังหวัด | จำนวน | จังหวัด |');
    const all: string[] = [];
    for (const [group, th] of Object.entries(GROUP_TH)) {
      const list = AR.provinceGroups[group as keyof typeof AR.provinceGroups];
      const [count, names] = rows.get(th)!;
      expect(list, group).toEqual(names.split(',').map((n) => n.trim()));
      expect(list.length, group).toBe(num(count));
      all.push(...list);
    }
    const names = provinceData.provinces.map((p) => p.province);
    expect(new Set(all).size).toBe(all.length);
    expect([...all].sort()).toEqual([...names].sort());
  });

  it('tier weights, rent divisors, competitor odds, deposit and area size match files 02 and 06', () => {
    expect(balanceDoc).toContain(
      `**สูง : กลาง : ต่ำ = ${AR.tierWeight.high} : ${AR.tierWeight.medium} : ${AR.tierWeight.low}**`,
    );
    const rows = tableAfter(balanceDoc, '**ค่าเช่า เงินประกัน และคู่แข่ง**');
    for (const tier of TIER_IDS) {
      const [divisor, range] = rows.get(TIER_TH[tier])!;
      expect(num(divisor), tier).toBe(AR.rentDivisor[tier]);
      const odds = AR.competitorOdds[tier];
      expect(odds.reduce((a, r) => a + r[1], 0), tier).toBe(100);
      expect(range, tier).toBe(odds.map(([n, pct]) => `${n} ร้าน ${pct}%`).join(' / '));
    }
    expect(balanceDoc).toContain(`deposit = ${AR.depositMultiplier} × rentPerDay`);
    expect(worldDoc).toContain(`MaxMarketAreaCount = ProvinceDailyTraffic / ${AR.trafficPerAreaSlot.toLocaleString('en-US')}`);
  });
});

describe('market config', () => {
  it('exports exactly what the game used before the move to JSON', () => {
    // Fingerprint of the economy, market and marketAreas exports captured before the move; updated on purpose for
    // AUM2-CHG-098 (debt status / credit timings shortened, restructuring, forced sale and Game Over numbers) and
    // AUM2-CHG-110 (competitor count odds per tier replace the uniform ranges) and AUM2-CHG-118 (30-day wait between
    // bank credits) and AUM2-CHG-131 (7 weather types; seasonal weather chances replace the forecast patterns) and
    // AUM2-CHG-135 (new-branch conditions: day 31, 100,000 baht) and AUM2-CHG-141 (13 weather types and their pork values) and
    // AUM2-CHG-152 (shop sizes, deposit 30 days, takeaway / dine-in tag; with those taken out the old fingerprint holds) and
    // AUM2-CHG-155 (employee slots per shop size) and AUM2-CHG-156 (business profiles from data/businesses, dine-in share
    // by segment and period, table points and seating electricity per shop size) and AUM2-CHG-160 (premium ceiling per
    // segment and its step table; with those taken out the old fingerprint holds).
    // The shop layout grid, counter limits, and displayed sizes are separate from the economy fingerprint.
    expect(marketAreas.SHOP_SIZES.map((s) => s.counterLimit)).toEqual([2, 3, 5, 8]);
    const marketBalance = {
      ...marketAreas,
      SHOP_SIZES: marketAreas.SHOP_SIZES.map(
        ({ sqm: _displayed, legacySqm, gridColumns: _columns, gridRows: _rows, counterLimit: _counters, ...balance }) => ({
          sqm: legacySqm,
          ...balance,
        }),
      ),
      DEFAULT_SHOP_SIZE_SQM: marketAreas.SHOP_SIZES[0].legacySqm,
      // AUM2-CHG-230: the area deposit is 60 days of rent now; the old fingerprint holds with 30.
      DEPOSIT_MULTIPLIER: 30,
    };
    expect(market.DINE_IN_TAKEAWAY_CONVERT_PCT).toBe(30);
    // AUM2-CHG-207: base preparationWaste = 10%, foodExecutionError = 2.5%, serviceError = 2.5%; with those mapped to legacy 5% the old fingerprint holds.
    expect(economy.BASE_PREPARATION_WASTE_RATE).toBe(0.1);
    expect(economy.BASE_FOOD_EXECUTION_ERROR_RATE).toBe(0.025);
    expect(economy.BASE_SERVICE_ERROR_RATE).toBe(0.025);
    // AUM2-CHG-229 / AUM2-CHG-231: the yearly inflation rate and the tenure raise are new, so they are taken out of the old fingerprint.
    const {
      INFLATION_ANNUAL_RATE_PCT: _inflationRate,
      TENURE_RAISE_ANNUAL_PCT: _tenurePct,
      TENURE_RAISE_MAX_MULTIPLIER: _tenureMax,
      TENURE_RAISE_EVERY_DAYS: _tenureDays,
      ...economyBase
    } = economy;
    const economyLegacy = {
      ...economyBase,
      BASE_PREPARATION_WASTE_RATE: 0.05,
      BASE_FOOD_EXECUTION_ERROR_RATE: 0.05,
      BASE_SERVICE_ERROR_RATE: 0.05,
    };
    const { DINE_IN_TAKEAWAY_CONVERT_PCT: _takeawayConvertPct, ...marketLegacy } = market;
    const text = JSON.stringify({ a: economyLegacy, c: marketLegacy, m: marketBalance });
    const fnv = (seed: number) => {
      let h = seed;
      for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 0x01000193);
      return (h >>> 0).toString(16).padStart(8, '0');
    };
    expect([text.length, fnv(0x811c9dc5), fnv(0x01234567)]).toEqual([9003, '9e2973d0', 'e6121d56']);
  });
});
