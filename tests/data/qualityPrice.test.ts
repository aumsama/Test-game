// Data check for data/quality_price_bands.json (runs with every npm test).
import { describe, expect, it } from 'vitest';
import bandData from '../../data/quality_price_bands.json';
import balanceDoc from '../../docs/06_BALANCE_CONFIG_V1.md?raw';
import * as qualityPrice from '../../src/config/qualityPrice';
import { marketReferencePriceFromScore } from '../../src/config/qualityPrice';

const SECTION = '### Global Quality-Price Band — AUM2-CHG-047';

/** Rows of the file 06 §15 table: score range | step per 2 points | example prices. */
function bandRows(): string[][] {
  const start = balanceDoc.indexOf(SECTION);
  expect(start, 'file 06 §15 table').toBeGreaterThan(-1);
  const lines = balanceDoc.slice(start).split('\n');
  const first = lines.findIndex((l) => l.startsWith('| คะแนนรวม'));
  const rows: string[][] = [];
  for (const line of lines.slice(first + 2)) {
    if (!line.startsWith('|')) break;
    rows.push(line.split('|').slice(1, -1).map((c) => c.trim()));
  }
  return rows;
}

describe('data/quality_price_bands.json', () => {
  it('has schemaVersion 1 and score ranges that follow on from each other with no gap', () => {
    expect(bandData.schemaVersion).toBe(1);
    expect(bandData.pointsPerBand).toBe(2);
    let next = bandData.pointsPerBand + 1;
    bandData.steps.forEach((s, i) => {
      expect(s.fromScore, `step ${i}`).toBe(next);
      expect(s.stepThb).toBeGreaterThan(0);
      if (i < bandData.steps.length - 1) {
        expect(s.toScore, `step ${i}`).not.toBeNull();
        expect((s.toScore! - s.fromScore + 1) % bandData.pointsPerBand, `step ${i} whole bands`).toBe(0);
        next = s.toScore! + 1;
      } else expect(s.toScore, 'last step has no upper end').toBeNull();
    });
  });

  it('start price, score ranges and steps match the file 06 §15 table', () => {
    const rows = bandRows();
    expect(rows).toHaveLength(bandData.steps.length + 1);
    expect(rows[0].slice(0, 2)).toEqual([`1–${bandData.pointsPerBand}`, 'ราคาเริ่มต้น']);
    expect(rows[0][2]).toBe(`1–${bandData.pointsPerBand} = ${bandData.startPriceThb} บาท`);
    bandData.steps.forEach((s, i) => {
      const [range, step] = rows[i + 1];
      expect(range).toBe(s.toScore === null ? `${s.fromScore} ขึ้นไป` : `${s.fromScore}–${s.toScore}`);
      expect(step).toBe(`+${s.stepThb} บาท`);
    });
  });

  it('every example price in the file 06 §15 table comes out the same', () => {
    let examples = 0;
    for (const row of bandRows()) {
      for (const m of row[2].matchAll(/(\d+)–(\d+) = (\d+) บาท/g)) {
        for (const score of [Number(m[1]), Number(m[2])]) {
          expect(marketReferencePriceFromScore(score), `score ${score}`).toBe(Number(m[3]));
        }
        examples++;
      }
    }
    expect(examples).toBe(7);
  });

  it('prices match the file 06 §15 band formula for every score 1–1000', () => {
    // band 1: 20 · bands 2–25: 20 + 3 × (band − 1) · bands 26–50: 92 + 5 × (band − 25)
    // bands 51–100: 217 + 10 × (band − 50) · bands 101+: 717 + 15 × (band − 100)
    const lines = [...balanceDoc.slice(balanceDoc.indexOf(SECTION)).matchAll(/bands (\d+)(?:–(\d+))?\+?:\s+(\d+)\s+\+ (\d+)\s+× \(band − (\d+)\)/g)];
    expect(lines).toHaveLength(4);
    for (let score = 1; score <= 1000; score++) {
      const band = Math.ceil(score / 2);
      const line = lines.find((l) => band >= Number(l[1]) && (l[2] === undefined || band <= Number(l[2])));
      const expected = line ? Number(line[3]) + Number(line[4]) * (band - Number(line[5])) : 20;
      expect(marketReferencePriceFromScore(score), `score ${score}`).toBe(expected);
    }
  });

  it('rejects scores below 1 and non-numbers', () => {
    for (const bad of [0, 0.5, -3, Number.NaN, Number.POSITIVE_INFINITY]) {
      expect(() => marketReferencePriceFromScore(bad)).toThrow('FinalFoodQualityScore must be >= 1');
    }
  });

  it('gives exactly the prices the game used before the move to JSON', () => {
    // Fingerprint of the export plus prices for scores 1–1000 and four fractional scores, captured before the move.
    const prices = Array.from({ length: 1000 }, (_, i) => marketReferencePriceFromScore(i + 1));
    const frac = [1.5, 2.5, 49.9, 100.01].map(marketReferencePriceFromScore);
    const text = JSON.stringify({ q: qualityPrice, prices, frac });
    const fnv = (seed: number) => {
      let h = seed;
      for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 0x01000193);
      return (h >>> 0).toString(16).padStart(8, '0');
    };
    expect([text.length, fnv(0x811c9dc5), fnv(0x01234567)]).toEqual([4786, '3729497e', 'cdd14adc']);
  });
});
