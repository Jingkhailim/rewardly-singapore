import { useState, type FormEvent } from "react";
import { Link } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { CreditCard, Plus, Trash2, ArrowUpRight, Check, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { supabase } from "@/integrations/supabase/client";
import { useAccount } from "./account-provider";
import { cardProducts, compareCashback } from "@/lib/card-products";
import { money } from "@/lib/rewards";
import { toast } from "sonner";
import { privateSavingNotice } from "@/lib/account-access";
export function CardWallet({ requestSignIn }: { requestSignIn: () => void }) {
  const { recordsUser: user, user: authUser } = useAccount();
  const qc = useQueryClient();
  const [open, setOpen] = useState(false);
  const [product, setProduct] = useState(cardProducts[0]?.id ?? "trust-cashback");
  const [nickname, setNickname] = useState("");

  const [busy, setBusy] = useState(false);
  const { data: cards = [] } = useQuery({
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
  async function save(e: FormEvent) {
    e.preventDefault();
    if (!user) return;
    setBusy(true);
    const selected = cardProducts.find((c) => c.id === product);
    const { error } = await supabase.from("user_cards").insert({
      user_id: user.id,
      product_id: product,
      nickname: nickname.trim() || selected?.name || "My card",
    });
    setBusy(false);
    if (error) toast.error(error.message);
    else {
      await qc.invalidateQueries({ queryKey: ["wallet", user.id] });
      setOpen(false);
      setNickname("");

      toast.success("Card added to your wallet.");
    }
  }
  async function remove(id: string) {
    const { error } = await supabase.from("user_cards").delete().eq("id", id);
    if (error) toast.error(error.message);
    else {
      await qc.invalidateQueries({ queryKey: ["wallet", user?.id] });
      toast.success("Card removed.");
    }
  }
  return (
    <section className="panel mb-6">
      <div className="panel-head">
        <div>
          <h2>Your saved cards</h2>
          <p>
            {user
              ? `${cards.length} cards in your private wallet`
              : "Sign in to keep your own cards together"}
          </p>
        </div>
        <Button onClick={() => (user ? setOpen(true) : authUser ? toast.info(privateSavingNotice) : requestSignIn())}>
          <Plus />
          Add a card
        </Button>
      </div>
      <div className="panel-body">
        {cards.length ? (
          <div className="wallet-grid">
            {cards.map((c) => (
              <div key={c.id} className="flex items-center gap-3 border-b border-border pb-4">
                <div className="merchant-icon">
                  <CreditCard className="size-5" />
                </div>
                <div className="flex-1 min-w-0">
                  <strong className="block truncate text-sm">{c.nickname}</strong>
                  <small className="text-muted-foreground">
                    {cardProducts.find((p) => p.id === c.product_id)?.bank}
                  </small>
                </div>
                <Button
                  variant="ghost"
                  size="icon"
                  aria-label={`Remove ${c.nickname}`}
                  onClick={() => void remove(c.id)}
                >
                  <Trash2 />
                </Button>
              </div>
            ))}
          </div>
        ) : (
          <div className="flex items-center gap-3 text-muted-foreground text-xs py-3">
            <ShieldCheck className="size-5" />
            Bank product details only. No card numbers or security codes.
          </div>
        )}
        <Link
          to="/compare"
          className="mt-5 inline-flex items-center gap-2 text-positive text-xs font-semibold"
        >
          Considering a new card? Compare cashback
          <ArrowUpRight className="size-3" />
        </Link>
      </div>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add a card to your wallet</DialogTitle>
            <DialogDescription>Your card details stay private.</DialogDescription>
          </DialogHeader>
          <form className="modal-form" onSubmit={save}>
            <label className="field-label">
              Card product
              <select
                className="field mt-2"
                value={product}
                onChange={(e) => setProduct(e.target.value)}
              >
                {cardProducts.map((c) => (
                  <option value={c.id} key={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </label>
            <label className="field-label">
              Nickname (optional)
              <input
                className="field mt-2"
                value={nickname}
                onChange={(e) => setNickname(e.target.value)}
                placeholder="e.g. Everyday card"
                maxLength={80}
              />
            </label>
            <Button type="submit" disabled={busy}>
              {busy ? "Saving…" : "Save card"}
              <Check />
            </Button>
          </form>
        </DialogContent>
      </Dialog>
    </section>
  );
}
export function CardComparison({ requestSignIn }: { requestSignIn: () => void }) {
  const { recordsUser: user, user: authUser } = useAccount();
  const qc = useQueryClient();
  const [spend, setSpend] = useState("1000");
  const [waived, setWaived] = useState(false);
  const rows = compareCashback(Number(spend), waived);
  async function add(product: string, name: string) {
    if (!user) {
      if (authUser) toast.info(privateSavingNotice);
      else requestSignIn();
      return;
    }
    const { error } = await supabase
      .from("user_cards")
      .insert({ user_id: user.id, product_id: product, nickname: name });
    if (error) toast.error(error.message);
    else {
      await qc.invalidateQueries({ queryKey: ["wallet", user.id] });
      toast.success("Added to your wallet.");
    }
  }
  return (
    <div className="stack">
      <section className="panel panel-body">
        <div className="form-grid">
          <label className="field-label">
            Eligible local spend per month (SGD)
            <input
              className="field mt-2"
              type="number"
              min="0"
              step="100"
              value={spend}
              onChange={(e) => setSpend(e.target.value)}
            />
          </label>
          <label className="flex items-center gap-2 text-xs">
            <input type="checkbox" checked={waived} onChange={(e) => setWaived(e.target.checked)} />
            Assume annual fees are waived
          </label>
        </div>
        <p className="text-xs text-muted-foreground leading-relaxed mt-4">
          Base cashback only, checked against Singapore issuer pages on 10 Dec 2026. Excludes
          welcome gifts, bonus tiers, ineligible spend, FX fees and interest. Unknown fees are not
          ranked as a net-return winner. Pay your bill in full; approval and fee waivers are decided
          by the bank.
        </p>
      </section>
      <div className="wallet-grid">
        {rows.map((c, i) => (
          <section className="panel panel-body" key={c.id}>
            <div className="flex justify-between gap-3">
              <span className="text-xs text-muted-foreground">{c.bank}</span>
              {i === 0 && c.netAnnual !== null && (
                <span className="mode-badge">Best known net return</span>
              )}
            </div>
            <h2 className="text-lg font-bold mt-3">{c.name}</h2>
            <div className="flex items-baseline gap-2 mt-5">
              <strong className="text-3xl text-positive">{money(c.monthly)}</strong>
              <span className="text-xs text-muted-foreground">
                / month · {(c.rate * 100).toFixed(1)}%
              </span>
            </div>
            <div className="border-y border-border py-4 my-5 flex justify-between gap-3 text-xs">
              <div>
                Annual cashback
                <strong className="block mt-2 text-base">{money(c.grossAnnual)}</strong>
              </div>
              <div>
                Annual fee
                <strong className="block mt-2 text-base">
                  {waived
                    ? "Waived (assumed)"
                    : c.fee === null
                      ? "Confirm with bank"
                      : money(c.fee)}
                </strong>
              </div>
              <div>
                After annual fee
                <strong className="block mt-2 text-base">
                  {c.netAnnual === null ? "Not ranked" : money(c.netAnnual)}
                </strong>
              </div>
            </div>
            <p className="text-xs text-muted-foreground leading-relaxed min-h-14">{c.note}</p>
            <div className="flex gap-3 mt-5">
              <Button asChild className="flex-1">
                <a href={c.url} target="_blank" rel="noopener noreferrer">
                  Apply with bank
                  <ArrowUpRight />
                </a>
              </Button>
              <Button variant="outline" onClick={() => void add(c.id, c.name)}>
                <Plus />
                Add to wallet
              </Button>
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}
