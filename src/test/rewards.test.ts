import { describe, expect, it } from "vitest";
import { reward, remainingSpend, daysUntil, demoSpends } from "@/lib/rewards";
describe("Supplied reward rules", () => {
  it("does not cap unlimited cashback", () =>
    expect(reward(40000, "cashback", false, "", "2026-12-10", 0.015, 500).value).toBe(600));
  it("caps Stockback at $500 per quarter", () =>
    expect(reward(20000, "stockback", false, "", "2026-12-10").value).toBe(500));
  it("respects Stockback already earned in the quarter", () =>
    expect(reward(1000, "stockback", false, "", "2026-12-10", 0.015, 490).value).toBe(10));
  it("earns 3% stockback before January", () =>
    expect(reward(1000, "stockback", false, "", "2026-12-31").value).toBe(30));
  it("earns 2% local stockback from January", () =>
    expect(reward(1000, "stockback", false, "", "2027-01-01").value).toBe(20));
  it("earns 0.5% foreign stockback from January", () =>
    expect(reward(1000, "stockback", true, "", "2027-01-01").value).toBe(5));
  it("rounds miles down to complete $5 blocks", () =>
    expect(reward(9.99, "miles", false, "", "2026-12-10").units).toBe(6.5));
  it("earns 1300 miles on $1000", () =>
    expect(reward(1000, "miles", false, "", "2026-12-10").units).toBe(1300));
  it("earns 1.5% local cashback", () =>
    expect(reward(1000, "cashback", false, "", "2026-12-10").value).toBe(15));
  it("earns 0.5% foreign cashback", () =>
    expect(reward(1000, "cashback", true, "", "2026-12-10").value).toBe(5));
  it.each(["FairPrice", "Unity", "Cheers", "Kopitiam"])("earns Linkpoints at %s", (merchant) =>
    expect(reward(100, "linkpoints", false, merchant, "2026-12-10").units).toBe(50),
  );
  it("excludes other merchants", () =>
    expect(reward(100, "linkpoints", false, "Uniqlo", "2026-12-10").units).toBe(0));
  it("values 100 Linkpoints at $1", () =>
    expect(reward(200, "linkpoints", false, "FairPrice", "2026-12-10").value).toBe(1));
  it("needs $58.85 to unlock the December threshold", () =>
    expect(remainingSpend(241.15)).toBe(58.85));
  it("has the supplied $12190 annual example", () =>
    expect(demoSpends.reduce((sum, t) => sum + t.amount, 0)).toBeCloseTo(12190, 2));
  it("counts down to 29 June 2027", () => expect(daysUntil("2027-06-29", "2027-06-28")).toBe(1));
});
