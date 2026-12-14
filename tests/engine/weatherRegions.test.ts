// AUM2-CHG-141: 13 weather types, weather by region and month, flood by region, weather side effects
// (Aum, 2026-12-03: the South has no cold and more rain, the North the worst dust, the Central region floods most).
import { describe, expect, it } from 'vitest';
import { MARKET_VISIT_HOURS, RANDOM_EVENTS, WEATHER_REGIONS, WEATHER_TYPES, type WeatherType } from '../../src/config';
import { PROVINCES, dayWeather, marketVisitHours, weatherChances, weatherRegionOfProvince } from '../../src/engine';
import { eventElectricityPct } from '../../src/engine/events';
import { createNewGameState } from '../../src/state';

const regionOf = (name: string) => PROVINCES.find((p) => p.name === name)!.weatherRegion;

/** Days of each weather type over `years` years of one region (seeded rolls, a different salt per year). */
function count(regionId: string, years = 20): Record<WeatherType, number> {
  const out = Object.fromEntries(WEATHER_TYPES.map((w) => [w, 0])) as Record<WeatherType, number>;
  for (let y = 0; y < years; y++) for (let day = 1; day <= 365; day++) out[dayWeather(7, day, 1000 + y, regionId)]++;
  return out;
}

describe('weather regions (AUM2-CHG-141)', () => {
  it('every province has a region; the Andaman coast is split from the rest of the South', () => {
    for (const p of PROVINCES) expect(WEATHER_REGIONS.map((r) => r.id), p.name).toContain(p.weatherRegion);
    expect(regionOf('กรุงเทพมหานคร')).toBe('central');
    expect(regionOf('พระนครศรีอยุธยา')).toBe('central');
    expect(regionOf('เชียงใหม่')).toBe('north');
    expect(regionOf('ขอนแก่น')).toBe('northeast');
    expect(regionOf('ชลบุรี')).toBe('east');
    expect(regionOf('กาญจนบุรี')).toBe('west');
    expect(regionOf('สงขลา')).toBe('south_gulf');
    for (const n of ['ภูเก็ต', 'กระบี่', 'พังงา', 'ระนอง', 'ตรัง', 'สตูล']) expect(regionOf(n), n).toBe('south_andaman');
    expect(weatherRegionOfProvince('TH-10')).toBe('central');
    expect(weatherRegionOfProvince('no-such-province')).toBe('central');
  });

  it('every month of every region adds up to 100% and lists all 13 types', () => {
    for (const r of WEATHER_REGIONS) {
      for (let m = 1; m <= 12; m++) {
        const t = weatherChances(r.id, m);
        expect(Object.keys(t).sort(), `${r.id} ${m}`).toEqual([...WEATHER_TYPES].sort());
        expect(Object.values(t).reduce((a, b) => a + b, 0), `${r.id} ${m}`).toBe(100);
      }
    }
  });

  it('the South never has cold, fog or dust, and rains more than any other region', () => {
    const rainy = (c: Record<WeatherType, number>) => c.drizzle + c.thunderstorm + c.heavy_rain + c.storm + c.typhoon;
    const counts = Object.fromEntries(WEATHER_REGIONS.map((r) => [r.id, count(r.id)]));
    for (const south of ['south_gulf', 'south_andaman']) {
      for (const w of ['cold', 'fog', 'dust', 'smog'] as const) expect(counts[south][w], `${south} ${w}`).toBe(0);
      for (const other of ['central', 'north', 'northeast', 'east', 'west']) expect(rainy(counts[south])).toBeGreaterThan(rainy(counts[other]));
    }
    const dusty = (c: Record<WeatherType, number>) => c.dust + c.smog;
    for (const other of ['central', 'northeast', 'east', 'west', 'south_gulf', 'south_andaman']) {
      expect(dusty(counts.north), other).toBeGreaterThan(dusty(counts[other]));
      expect(counts.north.cold, other).toBeGreaterThan(counts[other].cold);
    }
  });

  it('flood rolls in each region’s own months and most often in the Central region', () => {
    const flood = RANDOM_EVENTS.find((e) => e.id === 'flood')!;
    expect(Object.keys(flood.regionChance!).sort()).toEqual(WEATHER_REGIONS.map((r) => r.id).sort());
    const pct = Object.values(flood.regionChance!).map((r) => r.pct);
    expect(flood.regionChance!.central.pct).toBe(Math.max(...pct));
    expect(flood.regionChance!.south_gulf.months).toEqual([11, 12, 1]);
    expect(flood.conditions?.startWeatherIn).toEqual(['heavy_rain', 'storm', 'typhoon']);
  });
});

describe('weather side effects (AUM2-CHG-141)', () => {
  const AREA = { marketAreaId: 'TH-10-education-01', marketCategoryId: 'education' as const, dailyTraffic: 20_000, rentPerDay: 800, competitorCount: 4 };
  const base = createNewGameState(5, { provinceId: 'TH-10', marketArea: AREA, allowedHours: { open: 7, close: 21 } });
  const dayWith = (w: WeatherType) => {
    for (let d = 8; d < 800; d++) if (dayWeather(base.gameSeed, d, undefined, 'central') === w) return d;
    throw new Error(`no ${w} day`);
  };

  it('hot weather raises the electricity bill by 20%; other weather leaves it alone', () => {
    expect(eventElectricityPct({ ...base, day: dayWith('hot') })).toBe(20);
    expect(eventElectricityPct({ ...base, day: dayWith('normal') })).toBe(0);
  });

  it('no weather changes the market trip time (the trip takes no game time)', () => {
    expect(marketVisitHours({ ...base, day: dayWith('heavy_rain') })).toBe(MARKET_VISIT_HOURS);
    expect(marketVisitHours({ ...base, day: dayWith('storm') })).toBe(MARKET_VISIT_HOURS);
    expect(marketVisitHours({ ...base, day: dayWith('drizzle') })).toBe(MARKET_VISIT_HOURS);
  });
});
