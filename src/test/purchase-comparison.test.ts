import { describe, it, expect } from "vitest";
import { comparePurchase } from "@/lib/card-products";
const input = {
  amount: 100,
  foreign: false,
  merchant: "Din Tai Fung",
  date: "2026-12-10",
  mileValue: 0.015,
};
describe("Cross-bank purchase rewards", () => {
  it("compares Trust and DBS on the same local $100 purchase", () => {
    const results = comparePurchase({ ...input, selectedIds: ["trust-stockback", "dbs-altitude"] });
    expect(results[0]?.id).toBe("trust-stockback");
    expect(results[0]?.value).toBe(3);
    expect(results.find((c) => c.id === "dbs-altitude")?.value).toBe(1.95);
  });
  it("values DBS overseas 2.2 miles per dollar in SGD", () => {
    const r = comparePurchase({ ...input, foreign: true, selectedIds: ["dbs-altitude"] })[0];
    expect(r?.units).toBeCloseTo(220);
    expect(r?.value).toBeCloseTo(3.3);
  });
  it("applies the user miles valuation equally across banks", () =>
    expect(
      comparePurchase({ ...input, mileValue: 0.02, selectedIds: ["dbs-altitude"] })[0]?.value,
    ).toBe(2.6));
  it("can rank only dollar cashback", () => {
    const r = comparePurchase({ ...input, preference: "cashback" });
    expect(r.every((c) => c.kind === "cashback")).toBe(true);
    expect(r[0]?.id).toBe("uob-absolute");
  });
  it("excludes cards not selected", () =>
    expect(comparePurchase({ ...input, selectedIds: ["dbs-altitude"] }).map((c) => c.id)).toEqual([
      "dbs-altitude",
    ]));
  it("honours DBS $5 spend blocks", () =>
    expect(
      comparePurchase({ ...input, amount: 9.99, selectedIds: ["dbs-altitude"] })[0]?.units,
    ).toBe(6.5));
  it("includes DBS Live Fresh base 0.3% for existing holders", () =>
    expect(comparePurchase({ ...input, selectedIds: ["dbs-livefresh"] })[0]?.value).toBe(0.3));
  it("uses foreign Trust cashback 0.5% rather than local rate", () =>
    expect(
      comparePurchase({ ...input, foreign: true, selectedIds: ["trust-cashback"] })[0]?.value,
    ).toBe(0.5));
  it("uses Citi PremierMiles 1.2 miles locally", () =>
    expect(comparePurchase({ ...input, selectedIds: ["citi-miles"] })[0]?.units).toBe(120));
  it("applies the January Stockback change", () =>
    expect(
      comparePurchase({ ...input, date: "2027-01-01", selectedIds: ["trust-stockback"] })[0]?.value,
    ).toBe(2));
  it("honours remaining Stockback quarterly cap", () =>
    expect(
      comparePurchase({ ...input, stockbackUsed: 499, selectedIds: ["trust-stockback"] })[0]?.value,
    ).toBe(1));
  it("returns no winner without selected cards", () =>
    expect(comparePurchase({ ...input, selectedIds: [] }).length).toBe(0));
});
