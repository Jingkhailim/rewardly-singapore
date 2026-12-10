export type CardProduct = {
  id: string;
  name: string;
  bank: string;
  rate: number;
  fee: number | null;
  url: string;
  note: string;
  kind: "cashback" | "stockback" | "miles" | "points";
};
export const cardProducts: CardProduct[] = [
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
    .filter((c) => c.kind === "cashback")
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
