import { describe, it, expect } from "vitest";
import { compareCashback } from "@/lib/card-products";
describe("Singapore base cashback comparison", () => {
  it("estimates Citi 1.6% cashback on $1000 monthly spend", () =>
    expect(compareCashback(1000, false).find((c) => c.id === "citi-plus")?.monthly).toBe(16));
  it("deducts Citi annual fee of $196.20", () =>
    expect(compareCashback(1000, false).find((c) => c.id === "citi-plus")?.netAnnual).toBeCloseTo(
      -4.2,
      2,
    ));
  it("does not claim a net return with an unknown fee", () =>
    expect(
      compareCashback(1000, false).find((c) => c.id === "uob-absolute")?.netAnnual,
    ).toBeNull());
  it("ranks 1.7% first only when all fees are assumed waived", () =>
    expect(compareCashback(1000, true)[0]?.id).toBe("uob-absolute"));
});
