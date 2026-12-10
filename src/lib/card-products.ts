import { reward } from "./rewards";
export type CardProduct = {
  id: string;
  name: string;
  bank: string;
  rate: number;
  foreignRate?: number;
  spendBlock?: number;
  applicationsClosed?: boolean;
  fee: number | null;
  url: string;
  note: string;
  kind: "cashback" | "stockback" | "miles" | "points";
};
export const cardProducts: CardProduct[] = [
  {
    id: "dbs-altitude",
    name: "DBS Altitude",
    bank: "DBS",
    rate: 1.3,
    foreignRate: 2.2,
    spendBlock: 5,
    fee: 196.2,
    kind: "miles",
    url: "https://www.dbs.com.sg/personal/cards/credit-cards/dbs-altitude-cards",
    note: "Up to 1.3 local / 2.2 overseas miles per S$1, awarded as DBS Points per S$5 transaction. Estimated miles; issuer point rounding and transfer fees may reduce value.",
  },
  {
    id: "dbs-livefresh",
    name: "DBS Live Fresh",
    bank: "DBS",
    rate: 0.003,
    foreignRate: 0.003,
    fee: null,
    kind: "cashback",
    applicationsClosed: true,
    url: "https://www.dbs.com.sg/personal/cards/credit-cards/live-fresh-dbs-visa-paywave-platinum-card",
    note: "0.3% unlimited base cashback. Conditional shopping/transport bonuses excluded. Closed to new applications from 7 Sep 2026; compare for existing holders only.",
  },
  {
    id: "citi-miles",
    name: "Citi PremierMiles",
    bank: "Citibank",
    rate: 1.2,
    foreignRate: 2.2,
    spendBlock: 1,
    fee: null,
    kind: "miles",
    url: "https://www.citibank.com.sg/credit-cards/travel/premiermiles-card",
    note: "1.2 local / 2.2 foreign Citi Miles per S$1. Estimated miles before issuer rounding and transfer fees. Promotional travel booking rates excluded.",
  },
  {
    id: "trust-cashback",
    name: "Trust Freedom Cashback",
    bank: "Trust",
    rate: 0.015,
    fee: 0,
    url: "https://trustbank.sg/freedom-credit-card/cashback/",
    note: "1.5% local / 0.5% foreign. No annual fee. Unlimited base cashback.",
    kind: "cashback",
  },
  {
    id: "citi-plus",
    name: "Citi Cash Back+",
    bank: "Citibank",
    rate: 0.016,
    fee: 196.2,
    url: "https://www.citibank.com.sg/credit-cards/cashback/cashback-plus-card/index.html",
    note: "1.6% on eligible spend. No minimum spend or cashback cap. Fee waivers subject to bank approval.",
    kind: "cashback",
  },
  {
    id: "sc-simply",
    name: "SC Simply Cash",
    bank: "Standard Chartered",
    rate: 0.015,
    fee: null,
    url: "https://www.sc.com/sg/credit-cards/simply-cash-credit-card/",
    note: "1.5% on eligible spend. Annual fee and waiver: confirm with issuer.",
    kind: "cashback",
  },
  {
    id: "uob-absolute",
    name: "UOB Absolute Cashback",
    bank: "UOB",
    rate: 0.017,
    fee: null,
    url: "https://www.uob.com.sg/personal/cards/cashback/absolute-cashback-card.page",
    note: "Up to 1.7% on qualifying spend. Amex acceptance applies. Promotional contactless bonuses excluded; confirm fee with issuer.",
    kind: "cashback",
  },
  {
    id: "trust-stockback",
    name: "Trust Freedom Stockback",
    bank: "Trust",
    rate: 0.03,
    fee: 0,
    url: "https://trustbank.sg/freedom-credit-card/",
    note: "Stock value, not cash. $500 quarterly cap. 2% local / 0.5% foreign from 1 Jan 2027.",
    kind: "stockback",
  },
  {
    id: "trust-miles",
    name: "Trust Freedom Miles",
    bank: "Trust",
    rate: 1.3,
    fee: 0,
    url: "https://trustbank.sg/freedom-credit-card/miles/",
    note: "1.3 miles per dollar in $5 blocks. Convert 1:1 to KrisFlyer / Max Miles.",
    kind: "miles",
  },
  {
    id: "trust-link",
    name: "Trust Link Rewards",
    bank: "Trust",
    rate: 0.005,
    fee: 0,
    url: "https://trustbank.sg/credit-card/",
    note: "FairPrice, Unity, Cheers and Kopitiam Linkpoints. Supplied base rules.",
    kind: "points",
  },
];
export function compareCashback(monthlySpend: number, feeWaived: boolean) {
  const spend = Math.max(0, monthlySpend);
  return cardProducts
    .filter((c) => c.kind === "cashback" && !c.applicationsClosed)
    .map((c) => ({
      ...c,
      monthly: spend * c.rate,
      grossAnnual: spend * c.rate * 12,
      netAnnual:
        c.fee === null && !feeWaived ? null : spend * c.rate * 12 - (feeWaived ? 0 : (c.fee ?? 0)),
    }))
    .sort(
      (a, b) =>
        (b.netAnnual ?? -Infinity) - (a.netAnnual ?? -Infinity) || b.grossAnnual - a.grossAnnual,
    );
}

export type PurchaseInput = {
  amount: number;
  foreign: boolean;
  merchant: string;
  date: string;
  mileValue: number;
  stockbackUsed?: number;
  selectedIds?: string[];
  preference?: "all" | "cashback" | "stockback" | "miles";
};
export function comparePurchase(input: PurchaseInput) {
  const amount = Number.isFinite(input.amount) ? Math.max(0, input.amount) : 0;
  return cardProducts
    .filter(
      (c) =>
        (!input.selectedIds || input.selectedIds.includes(c.id)) &&
        (input.preference === undefined ||
          input.preference === "all" ||
          c.kind === input.preference),
    )
    .map((c) => {
      const trustMode =
        c.id === "trust-stockback"
          ? "stockback"
          : c.id === "trust-miles"
            ? "miles"
            : c.id === "trust-cashback"
              ? "cashback"
              : c.id === "trust-link"
                ? "linkpoints"
                : null;
      if (trustMode) {
        const r = reward(
          amount,
          trustMode,
          input.foreign,
          input.merchant,
          input.date,
          input.mileValue,
          input.stockbackUsed ?? 0,
        );
        return { ...c, ...r, estimated: c.kind === "miles" || c.kind === "stockback" };
      }
      const rate = input.foreign ? (c.foreignRate ?? c.rate) : c.rate;
      const block = c.spendBlock ?? 1;
      const units = c.kind === "miles" ? Math.floor(amount / block) * block * rate : amount * rate;
      return {
        ...c,
        units,
        value: c.kind === "miles" ? units * input.mileValue : units,
        unit: c.kind === "miles" ? "miles" : "cashback",
        formula:
          c.kind === "miles"
            ? `${Math.floor(amount / block)} × S$${block} × ${rate} miles × S$${input.mileValue}`
            : `S$${amount.toFixed(2)} × ${(rate * 100).toFixed(1)}%`,
        estimated: c.kind === "miles",
      };
    })
    .sort((a, b) => b.value - a.value || a.name.localeCompare(b.name));
}
