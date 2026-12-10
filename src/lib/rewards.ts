export type Mode = "stockback" | "miles" | "cashback" | "linkpoints";
export type Spend = {
  id: string;
  amount: number;
  category: string;
  merchant: string;
  is_foreign: boolean;
  card_used: Mode;
  date: string;
  receipt_path?: string | null;
};
export const modes: Mode[] = ["stockback", "miles", "cashback", "linkpoints"];
export const modeNames: Record<Mode, string> = {
  stockback: "Stockback",
  miles: "Miles",
  cashback: "Cashback",
  linkpoints: "Linkpoints",
};
export const money = (value: number) =>
  new Intl.NumberFormat("en-SG", {
    style: "currency",
    currency: "SGD",
    maximumFractionDigits: 2,
  }).format(value);
export function reward(
  amount: number,
  mode: Mode,
  foreign: boolean,
  merchant: string,
  date: string,
  mileValue = 0.015,
  stockbackUsed = 0,
) {
  const safe = Math.max(0, Number.isFinite(amount) ? amount : 0);
  const changed = date >= "2027-01-01";
  if (mode === "stockback") {
    const rate = changed ? (foreign ? 0.005 : 0.02) : 0.03;
    const value = Math.min(safe * rate, Math.max(0, 500 - stockbackUsed));
    return { units: value, value, formula: `${money(safe)} × ${rate * 100}%`, unit: "stockback" };
  }
  if (mode === "cashback") {
    const rate = foreign ? 0.005 : 0.015;
    const value = Math.min(safe * rate, Math.max(0, 500 - stockbackUsed));
    return { units: value, value, formula: `${money(safe)} × ${rate * 100}%`, unit: "cashback" };
  }
  if (mode === "miles") {
    const units = Math.floor(safe / 5) * 5 * 1.3;
    return {
      units,
      value: units * mileValue,
      formula: `${Math.floor(safe / 5)} × $5 × 1.3 miles`,
      unit: "miles",
    };
  }
  const eligible = /^(fairprice|ntuc fairprice|unity|cheers|kopitiam)(\b|$)/i.test(merchant.trim());
  const units = eligible ? safe * 0.5 : 0;
  return {
    units,
    value: units / 100,
    formula: eligible ? `${money(safe)} × 0.5 pts ÷ 100` : "Not a Link Rewards merchant",
    unit: "points",
  };
}
export function recommend(
  amount: number,
  foreign: boolean,
  merchant: string,
  date: string,
  mileValue = 0.015,
  stockbackUsed = 0,
) {
  return modes
    .map((mode) => ({
      mode,
      ...reward(amount, mode, foreign, merchant, date, mileValue, stockbackUsed),
    }))
    .sort((a, b) => b.value - a.value);
}
export const remainingSpend = (spent: number) => Math.max(0, Math.round((300 - spent) * 100) / 100);
export const daysUntil = (expiry: string, today: string) =>
  Math.max(
    0,
    Math.ceil((Date.parse(expiry + "T00:00:00Z") - Date.parse(today + "T00:00:00Z")) / 86400000),
  );
export const monthTotals = [820, 920, 1080, 860, 1030, 950, 1240, 1080, 990, 1100, 871.5, 1248.5];
export const demoSpends: Spend[] = [
  {
    id: "d1",
    merchant: "Din Tai Fung",
    category: "Dining",
    amount: 86.4,
    is_foreign: false,
    card_used: "stockback",
    date: "2026-12-09",
  },
  {
    id: "d2",
    merchant: "Singapore Airlines",
    category: "Travel",
    amount: 680,
    is_foreign: false,
    card_used: "miles",
    date: "2026-12-08",
  },
  {
    id: "d3",
    merchant: "Uniqlo",
    category: "Shopping",
    amount: 129.9,
    is_foreign: false,
    card_used: "cashback",
    date: "2026-12-07",
  },
  {
    id: "d4",
    merchant: "FairPrice",
    category: "Groceries",
    amount: 72.2,
    is_foreign: false,
    card_used: "linkpoints",
    date: "2026-12-06",
  },
  {
    id: "d5",
    merchant: "Grab",
    category: "Transport",
    amount: 28,
    is_foreign: false,
    card_used: "cashback",
    date: "2026-12-05",
  },
  {
    id: "d6",
    merchant: "Other December spending",
    category: "Other",
    amount: 252,
    is_foreign: false,
    card_used: "stockback",
    date: "2026-12-01",
  },
  ...monthTotals
    .slice(0, 11)
    .map((amount, index) => ({
      id: `month-${index}`,
      merchant: "Monthly example spending",
      category: index % 3 === 0 ? "Dining" : index % 3 === 1 ? "Travel" : "Shopping",
      amount,
      is_foreign: false,
      card_used: "cashback" as Mode,
      date: `2026-${String(index + 1).padStart(2, "0")}-15`,
    })),
];

export function stockbackUsed(spends: Spend[], date: string, excludedId = "") {
  const quarter = Math.floor((Number(date.slice(5, 7)) - 1) / 3);
  return Math.min(
    500,
    spends
      .filter(
        (t) =>
          t.card_used === "stockback" &&
          t.id !== excludedId &&
          t.date.slice(0, 4) === date.slice(0, 4) &&
          Math.floor((Number(t.date.slice(5, 7)) - 1) / 3) === quarter &&
          (t.date < date || (t.date === date && t.id < excludedId)),
      )
      .reduce(
        (sum, t) => sum + reward(t.amount, "stockback", t.is_foreign, t.merchant, t.date).value,
        0,
      ),
  );
}
