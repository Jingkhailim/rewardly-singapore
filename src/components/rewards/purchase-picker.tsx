import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  Sparkles,
  ArrowRight,
  Trophy,
  MapPin,
  Globe2,
  ExternalLink,
  ChevronDown,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { cardProducts, comparePurchase, type PurchaseInput } from "@/lib/card-products";
import { money } from "@/lib/rewards";
import { useAccount } from "./account-provider";
import { supabase } from "@/integrations/supabase/client";
type Props = { mileValue: number; stockbackUsed: number };
export function PurchasePicker({ mileValue, stockbackUsed }: Props) {
  const { recordsUser: user } = useAccount();
  const [amount, setAmount] = useState("100");
  const [merchant, setMerchant] = useState("");
  const [foreign, setForeign] = useState(false);
  const [date, setDate] = useState("2026-12-10");
  const [preference, setPreference] = useState<PurchaseInput["preference"]>("all");
  const [current, setCurrent] = useState("trust-stockback");
  const [selected, setSelected] = useState(cardProducts.map((c) => c.id));
  const [valuePerMile, setValuePerMile] = useState(mileValue * 100);
  const [picked, setPicked] = useState(false);
  const [category, setCategory] = useState("Dining");
  const [showAll, setShowAll] = useState(false);
  const [used, setUsed] = useState(String(Number(stockbackUsed.toFixed(2))));
  const { data: wallet = [] } = useQuery({
    queryKey: ["wallet", user?.id],
    enabled: !!user,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("user_cards")
        .select("id,product_id,nickname")
        .order("created_at", { ascending: false })
        .limit(100);
      if (error) throw error;
      return data ?? [];
    },
  });
  const input = {
    amount: Number(amount),
    foreign,
    merchant,
    date,
    mileValue: valuePerMile / 100,
    stockbackUsed: Number(used),
  };
  const results = comparePurchase({
    ...input,
    selectedIds: selected,
    preference: preference ?? "all",
  });
  const winner = results[0];
  const currentResult = comparePurchase({ ...input, selectedIds: [current] })[0];
  const gain = winner && currentResult ? Math.max(0, winner.value - currentResult.value) : 0;
  const bestOf = (kind: string) =>
    comparePurchase({ ...input, selectedIds: selected }).find((c) => c.kind === kind);
  function change() {
    setPicked(false);
  }
  return (
    <section className="panel picker-panel">
      <div className="panel-head">
        <div>
          <h2 className="flex gap-2 items-center">
            <Sparkles className="size-4 text-positive" />
            Before you pay
          </h2>
          <p>Trust, DBS & competitors · compare this purchase</p>
        </div>
      </div>
      <form
        className="panel-body"
        onSubmit={(e) => {
          e.preventDefault();
          setPicked(true);
        }}
      >
        <div className="form-grid">
          <label className="field-label">
            Amount (SGD)
            <input
              className="field mt-2"
              type="number"
              min="0.01"
              step="0.01"
              required
              value={amount}
              onChange={(e) => {
                setAmount(e.target.value);
                change();
              }}
            />
          </label>
          <label className="field-label">
            Category
            <select
              className="field mt-2"
              value={category}
              onChange={(e) => {
                setCategory(e.target.value);
                change();
              }}
            >
              {["Dining", "Travel", "Shopping", "Groceries", "Transport", "Other"].map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
          </label>
        </div>
        <label className="field-label mt-4">
          Merchant
          <input
            className="field mt-2"
            placeholder="e.g. FairPrice, Din Tai Fung"
            value={merchant}
            onChange={(e) => {
              setMerchant(e.target.value);
              change();
            }}
          />
        </label>
        <div className="segment my-4">
          <Button
            variant="ghost"
            type="button"
            aria-pressed={!foreign}
            onClick={() => {
              setForeign(false);
              change();
            }}
          >
            <MapPin />
            Local spend
          </Button>
          <Button
            variant="ghost"
            type="button"
            aria-pressed={foreign}
            onClick={() => {
              setForeign(true);
              change();
            }}
          >
            <Globe2 />
            Foreign spend
          </Button>
        </div>
        <label className="field-label">
          Card I’m using
          <select
            className="field mt-2"
            value={current}
            onChange={(e) => {
              setCurrent(e.target.value);
              change();
            }}
          >
            {cardProducts.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </label>
        <label className="field-label mt-4">
          Reward preference
          <select
            className="field mt-2"
            value={preference}
            onChange={(e) => {
              setPreference(e.target.value as PurchaseInput["preference"]);
              change();
            }}
          >
            <option value="all">Most value in SGD</option>
            <option value="cashback">Best dollar cashback</option>
            <option value="stockback">Best Stockback</option>
            <option value="miles">Most miles (estimated cash value)</option>
          </select>
        </label>
        <details className="purchase-options mt-4">
          <summary>Cards to compare · {selected.length} selected</summary>
          {wallet.length > 0 && (
            <Button
              variant="outline"
              type="button"
              size="sm"
              className="my-3"
              onClick={() => {
                setSelected([...new Set(wallet.map((c) => c.product_id))]);
                change();
              }}
            >
              Use my saved cards
            </Button>
          )}
          <div className="purchase-card-options">
            {cardProducts.map((c) => (
              <label key={c.id}>
                <input
                  type="checkbox"
                  checked={selected.includes(c.id)}
                  onChange={(e) => {
                    setSelected(
                      e.target.checked ? [...selected, c.id] : selected.filter((id) => id !== c.id),
                    );
                    change();
                  }}
                />
                <span>
                  {c.name}
                  <small>
                    {c.bank} · {c.kind}
                    {c.applicationsClosed ? " · existing holders only" : ""}
                  </small>
                </span>
              </label>
            ))}
          </div>
        </details>
        <Button className="w-full mt-4" type="submit" disabled={!selected.length}>
          <Sparkles />
          {picked ? "Best card found" : "Find my best card"}
          <ArrowRight className="ml-auto" />
        </Button>
        {winner ? (
          <>
            <div className={`winner ${picked ? "celebrate" : ""}`}>
              <div className="winner-head">
                <span className="flex items-center gap-1">
                  <Trophy className="size-3" />
                  YOUR WINNING CARD
                </span>
                <span>
                  {results.filter((r) => Math.abs(r.value - winner.value) < 0.000001).length > 1
                    ? "JOINT BEST"
                    : winner.estimated
                      ? "ESTIMATED VALUE"
                      : "CASHBACK"}
                </span>
              </div>
              <div className="winner-name">
                <span>{winner.name}</span>
                <span>{money(winner.value)}</span>
              </div>
              <p>
                {winner.kind === "miles"
                  ? `${winner.units.toLocaleString()} miles × ${valuePerMile}¢ = ${money(winner.value)} estimated value`
                  : winner.kind === "stockback"
                    ? "Stock value at award, not cash"
                    : winner.kind === "points"
                      ? `${winner.units} Linkpoints`
                      : winner.formula}
              </p>
              <p className="mt-2">
                {gain > 0
                  ? `${money(gain)} more reward value than ${currentResult?.name}.`
                  : `${currentResult?.name ?? "Your selected card"} returns ${money(currentResult?.value ?? 0)}.`}
              </p>
            </div>
            <div className="purchase-best-grid">
              {["cashback", "stockback", "miles"].map((kind) => {
                const result = bestOf(kind);
                return (
                  <div key={kind}>
                    <small>
                      {kind === "miles"
                        ? "Best miles value"
                        : kind === "stockback"
                          ? "Best Stockback"
                          : "Best cashback"}
                    </small>
                    <strong>{result ? money(result.value) : "Not selected"}</strong>
                    <span>{result?.name ?? "—"}</span>
                  </div>
                );
              })}
            </div>
            <div className="comparison">
              {(showAll ? results : results.slice(0, 4)).map((r, i) => (
                <div className="purchase-result" key={r.id}>
                  <div>
                    <span className="text-muted-foreground mr-1">{i + 1}.</span>
                    <strong>{r.name}</strong>
                    <small>
                      {r.kind === "miles"
                        ? `${r.units.toLocaleString()} miles · estimated`
                        : r.kind === "stockback"
                          ? "Stock value"
                          : r.kind === "points"
                            ? `${r.units} Linkpoints`
                            : "Dollar cashback"}
                    </small>
                  </div>
                  <div className="text-right">
                    <strong>{money(r.value)}</strong>
                    <a
                      href={r.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`Official details for ${r.name}`}
                    >
                      <ExternalLink className="size-3" />
                    </a>
                  </div>
                </div>
              ))}
            </div>
            {results.length > 4 && (
              <Button
                variant="ghost"
                size="sm"
                className="w-full mt-2"
                type="button"
                onClick={() => setShowAll(!showAll)}
              >
                {showAll ? "Show fewer cards" : `Show all ${results.length} cards`}
                <ChevronDown />
              </Button>
            )}
          </>
        ) : (
          <p className="text-xs text-muted-foreground my-4">Select at least one card to compare.</p>
        )}
        <details className="purchase-options mt-4">
          <summary>Rates, miles value & assumptions</summary>
          <label className="field-label mt-3">
            Purchase date
            <input
              className="field mt-2"
              type="date"
              required
              value={date}
              onChange={(e) => {
                setDate(e.target.value);
                change();
              }}
            />
          </label>
          <label className="field-label mt-3">
            Estimated value per mile (Singapore cents)
            <input
              className="field mt-2"
              type="number"
              min="0.1"
              max="20"
              step="0.1"
              required
              value={valuePerMile}
              onChange={(e) => {
                setValuePerMile(Number(e.target.value));
                change();
              }}
            />
          </label>
          <label className="field-label mt-3">
            Stockback already earned this quarter (SGD)
            <input
              className="field mt-2"
              type="number"
              min="0"
              max="500"
              step="0.01"
              value={used}
              onChange={(e) => {
                setUsed(e.target.value);
                change();
              }}
            />
          </label>
          <p>
            Base eligible-spend rates, checked 10 Dec 2026. Category bonuses, minimum-spend tiers,
            promotions, annual fees, FX charges, transfer fees and issuer rounding beyond the stated
            blocks are excluded. Category does not change these base rates; merchant determines
            Linkpoints eligibility. UOB Absolute requires Amex acceptance.
          </p>
          <p>
            Miles are estimated redemption value, not cash paid out. Stockback can change with stock
            prices. Trust reward mode switches are quarterly; select only your available mode for a
            purchase today. DBS Live Fresh is existing-card comparison only.
          </p>
          <p>{winner?.note}</p>
        </details>
      </form>
    </section>
  );
}
