import { useState, useEffect, type FormEvent } from "react";
import { Link } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from "recharts";
import {
  ArrowUpRight,
  ArrowRight,
  Plus,
  LayoutDashboard,
  CreditCard,
  ReceiptText,
  Gift,
  Settings2,
  Bell,
  ChevronRight,
  ChevronDown,
  CalendarDays,
  Sparkles,
  Wallet,
  TrendingUp,
  TrendingDown,
  CircleHelp,
  ShieldCheck,
  LogOut,
  Check,
  Globe2,
  MapPin,
  Utensils,
  Plane,
  ShoppingBag,
  Car,
  ShoppingBasket,
  Clock,
  Search,
  Upload,
  ExternalLink,
  RefreshCw,
  Trophy,
} from "lucide-react";
import { LovableMark } from "@lovable.dev/cloud-auth-js/react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { lovable } from "@/integrations/lovable";
import { useAccount } from "./account-provider";
import { CardWallet, CardComparison } from "./card-wallet";
import trustCardAsset from "@/assets/trust-freedom.webp.asset.json";
import {
  reward,
  recommend,
  modeNames,
  modes,
  money,
  daysUntil,
  remainingSpend,
  stockbackUsed,
  demoSpends,
  type Mode,
  type Spend,
} from "@/lib/rewards";
export type View =
  "dashboard" | "transactions" | "cards" | "linkpoints" | "updates" | "settings" | "compare";
const categories = ["Dining", "Travel", "Shopping", "Groceries", "Transport", "Other"];
const titles: Record<View, string> = {
  dashboard: "Overview",
  transactions: "Transactions",
  cards: "My cards",
  linkpoints: "Linkpoints",
  updates: "Rate updates",
  settings: "Settings",
  compare: "Compare cards",
};
const categoryIcon = (category: string) =>
  category === "Dining"
    ? Utensils
    : category === "Travel"
      ? Plane
      : category === "Shopping"
        ? ShoppingBag
        : category === "Groceries"
          ? ShoppingBasket
          : category === "Transport"
            ? Car
            : ReceiptText;
function CardVisual({ mode }: { mode: Mode }) {
  return (
    <div className={`trust-card ${mode}-card`}>
      <div className="flex items-center justify-between">
        <span className="card-brand">{mode === "linkpoints" ? "Link" : "trust"}</span>
        <span className="text-[10px] font-semibold">
          {mode === "linkpoints" ? "REWARDS" : "a little more you"}
        </span>
      </div>
      <div className="chip">
        <i />
        <i />
        <i />
      </div>
      <div className="card-bottom">
        <div>
          <small>{mode === "linkpoints" ? "EVERYDAY REWARDS" : "TRUST REWARD MODE"}</small>
          <strong>{modeNames[mode]}</strong>
        </div>
        <span className="text-lg font-bold italic">{mode === "linkpoints" ? "link" : "VISA"}</span>
      </div>
    </div>
  );
}
export function Optimizer({ view = "dashboard" }: { view?: View }) {
  const { user } = useAccount();
  const queryClient = useQueryClient();
  const [authOpen, setAuthOpen] = useState(false);
  const [signup, setSignup] = useState(false);
  const [busy, setBusy] = useState(false);
  const [logOpen, setLogOpen] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [period, setPeriod] = useState("2026-12");
  const [amount, setAmount] = useState("100");
  const [category, setCategory] = useState("Dining");
  const [merchant, setMerchant] = useState("");
  const [foreign, setForeign] = useState(false);
  const [purchaseDate, setPurchaseDate] = useState("2026-12-10");
  const [picked, setPicked] = useState(false);
  const [mileValue, setMileValue] = useState(0.015);
  const [logAmount, setLogAmount] = useState("");
  const [logMerchant, setLogMerchant] = useState("");
  const [logCategory, setLogCategory] = useState("Dining");
  const [logMode, setLogMode] = useState<Mode>("stockback");
  const [logForeign, setLogForeign] = useState(false);
  const [logDate, setLogDate] = useState("2026-12-10");
  const [receipt, setReceipt] = useState<File | null>(null);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All categories");
  const [profileName, setProfileName] = useState("");
  const [avatarUrl, setAvatarUrl] = useState("");
  const [pointsBalance, setPointsBalance] = useState("");
  const [pointsSpend, setPointsSpend] = useState("");
  const [pointsExpiry, setPointsExpiry] = useState("2027-06-29");
  const { data: transactions = [] } = useQuery({
    queryKey: ["transactions", user?.id],
    enabled: !!user,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("transactions")
        .select("id,amount,category,merchant,is_foreign,card_used,date,receipt_path")
        .order("date", { ascending: false })
        .limit(500);
      if (error) throw error;
      return (data ?? []).map((t) => ({ ...t, card_used: t.card_used as Mode }));
    },
  });
  const { data: profile } = useQuery({
    queryKey: ["profile", user?.id],
    enabled: !!user,
    queryFn: async () => {
      if (!user) return null;
      const { data, error } = await supabase
        .from("profiles")
        .select("display_name,avatar_url,mile_value")
        .eq("id", user.id)
        .maybeSingle();
      if (error) throw error;
      return data;
    },
  });
  const { data: points } = useQuery({
    queryKey: ["points", user?.id],
    enabled: !!user,
    queryFn: async () => {
      if (!user) return null;
      const { data, error } = await supabase
        .from("linkpoints")
        .select("*")
        .eq("user_id", user.id)
        .maybeSingle();
      if (error) throw error;
      return data;
    },
  });
  useEffect(() => {
    if (profile) {
      setProfileName(profile.display_name);
      setAvatarUrl(profile.avatar_url ?? "");
      setMileValue(profile.mile_value);
    }
  }, [profile]);
  useEffect(() => {
    if (points) {
      setPointsBalance(String(points.balance));
      setPointsSpend(String(points.outside_fairprice_spend));
      setPointsExpiry(points.expiry_date);
    }
  }, [points]);
  useEffect(() => {
    if (!user) return;
    const channel = supabase
      .channel(`spends-${user.id}-${Math.random()}`)
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "transactions",
          filter: `user_id=eq.${user.id}`,
        },
        () => {
          void queryClient.invalidateQueries({ queryKey: ["transactions", user.id] });
        },
      )
      .subscribe();
    return () => {
      void supabase.removeChannel(channel);
    };
  }, [user, queryClient]);
  const spends: Spend[] = user ? transactions : demoSpends;
  const selected = spends.filter((t) => period === "2026" || t.date.startsWith(period));
  const total = selected.reduce((sum, t) => sum + t.amount, 0);
  const annual = spends
    .filter((t) => t.date.startsWith("2026"))
    .reduce((sum, t) => sum + t.amount, 0);
  const actual = selected.reduce(
    (sum, t) =>
      sum +
      reward(
        t.amount,
        t.card_used,
        t.is_foreign,
        t.merchant,
        t.date,
        mileValue,
        stockbackUsed(spends, t.date, t.id),
      ).value,
    0,
  );
  const optimal = selected.reduce(
    (sum, t) =>
      sum +
      (recommend(
        t.amount,
        t.is_foreign,
        t.merchant,
        t.date,
        mileValue,
        stockbackUsed(spends, t.date, t.id),
      )[0]?.value ?? 0),
    0,
  );
  const best = recommend(
    Number(amount),
    foreign,
    merchant,
    purchaseDate,
    mileValue,
    stockbackUsed(spends, purchaseDate, "zzzz"),
  );
  const winner = best[0];
  const name = profile?.display_name || user?.user_metadata["full_name"] || "Your account";
  const balance = user ? (points?.balance ?? 0) : 2019;
  const outside = user ? (points?.outside_fairprice_spend ?? 0) : 241.15;
  const expiry = user ? (points?.expiry_date ?? "2027-06-29") : "2027-06-29";
  const today = new Date().toISOString().slice(0, 10);
  const expiryDays = daysUntil(expiry, today);
  const rateDays = daysUntil("2027-01-01", today);
  const chartData = Array.from({ length: 12 }, (_, i) => {
    const prefix = `2026-${String(i + 1).padStart(2, "0")}`;
    const rows = spends.filter((t) => t.date.startsWith(prefix));
    return {
      month: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"][
        i
      ],
      actual: rows.reduce(
        (s, t) =>
          s +
          reward(
            t.amount,
            t.card_used,
            t.is_foreign,
            t.merchant,
            t.date,
            mileValue,
            stockbackUsed(spends, t.date, t.id),
          ).value,
        0,
      ),
      optimal: rows.reduce(
        (s, t) =>
          s +
          (recommend(
            t.amount,
            t.is_foreign,
            t.merchant,
            t.date,
            mileValue,
            stockbackUsed(spends, t.date, t.id),
          )[0]?.value ?? 0),
        0,
      ),
    };
  });
  async function authenticate(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    try {
      const { error } = signup
        ? await supabase.auth.signUp({
            email,
            password,
            options: {
              emailRedirectTo: window.location.origin,
              data: { display_name: displayName },
            },
          })
        : await supabase.auth.signInWithPassword({ email, password });
      if (error) throw error;
      if (signup) toast.success("Check your email to confirm your account.");
      else {
        setAuthOpen(false);
        toast.success("Welcome back. Your spending is private.");
      }
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Unable to sign in.");
    } finally {
      setBusy(false);
    }
  }
  async function social(provider: "google" | "lovable") {
    const result = await lovable.auth.signInWithOAuth(provider, {
      redirect_uri: window.location.origin,
    });
    if (result.error) toast.error(result.error.message);
    else if (!result.redirected) setAuthOpen(false);
  }
  async function signOut() {
    await queryClient.cancelQueries();
    queryClient.clear();
    await supabase.auth.signOut();
    toast.success("Signed out. Showing example data.");
  }
  async function saveSpend(event: FormEvent) {
    event.preventDefault();
    if (!user) {
      setLogOpen(false);
      setAuthOpen(true);
      return;
    }
    setBusy(true);
    let receiptPath: string | null = null;
    try {
      if (receipt) {
        receiptPath = `${user.id}/${crypto.randomUUID()}.${receipt.name.split(".").pop()}`;
        const { error } = await supabase.storage.from("receipts").upload(receiptPath, receipt);
        if (error) throw error;
      }
      const { error } = await supabase.from("transactions").insert({
        user_id: user.id,
        amount: Number(logAmount),
        merchant: logMerchant,
        category: logCategory,
        card_used: logMode,
        is_foreign: logForeign,
        date: logDate,
        receipt_path: receiptPath,
      });
      if (error) throw error;
      await queryClient.invalidateQueries({ queryKey: ["transactions", user.id] });
      setLogOpen(false);
      setLogAmount("");
      setLogMerchant("");
      setReceipt(null);
      toast.success("Transaction saved. Dashboard updated.");
    } catch (error) {
      if (receiptPath) await supabase.storage.from("receipts").remove([receiptPath]);
      toast.error(error instanceof Error ? error.message : "Could not save transaction.");
    } finally {
      setBusy(false);
    }
  }
  async function saveProfile(event: FormEvent) {
    event.preventDefault();
    if (!user) {
      setAuthOpen(true);
      return;
    }
    const { error } = await supabase.from("profiles").upsert({
      id: user.id,
      display_name: profileName,
      avatar_url: avatarUrl || null,
      mile_value: mileValue,
    });
    if (error) toast.error(error.message);
    else {
      await queryClient.invalidateQueries({ queryKey: ["profile", user.id] });
      toast.success("Profile saved.");
    }
  }
  async function savePoints(event: FormEvent) {
    event.preventDefault();
    if (!user) {
      setAuthOpen(true);
      return;
    }
    const { error } = await supabase.from("linkpoints").upsert({
      user_id: user.id,
      balance: Number(pointsBalance),
      outside_fairprice_spend: Number(pointsSpend),
      expiry_date: pointsExpiry,
      tracking_month: "2026-12-01",
    });
    if (error) toast.error(error.message);
    else {
      await queryClient.invalidateQueries({ queryKey: ["points", user.id] });
      toast.success("Linkpoints updated.");
    }
  }
  async function openReceipt(path: string) {
    const { data, error } = await supabase.storage.from("receipts").createSignedUrl(path, 60);
    if (error) toast.error(error.message);
    else window.open(data.signedUrl, "_blank", "noopener,noreferrer");
  }
  const nav = [
    { to: "/" as const, icon: LayoutDashboard, label: "Overview", key: "dashboard" },
    { to: "/transactions" as const, icon: ReceiptText, label: "Transactions", key: "transactions" },
    { to: "/cards" as const, icon: CreditCard, label: "My cards", key: "cards" },
    { to: "/linkpoints" as const, icon: Gift, label: "Linkpoints", key: "linkpoints" },
    { to: "/compare" as const, icon: TrendingUp, label: "Compare cards", key: "compare" },
    { to: "/updates" as const, icon: RefreshCw, label: "Rate updates", key: "updates" },
  ];
  const logButton = (
    <Button onClick={() => (user ? setLogOpen(true) : setAuthOpen(true))}>
      <Plus />
      Log a spend
    </Button>
  );
  const pointsPanel = (
    <div className="panel">
      <div className="panel-head">
        <div>
          <h2>Every point counts.</h2>
          <p>Your Link Rewards balance</p>
        </div>
        <Gift className="size-5 text-warning" />
      </div>
      <div className="panel-body">
        <div className="points-top">
          <div>
            <strong>{balance.toLocaleString()}</strong>
            <small> pts</small>
          </div>
          <div className="text-right">
            <strong className="!text-lg">{money(balance / 100)}</strong>
            <small className="block mt-1">cash value</small>
          </div>
        </div>
        <div className="expiry">
          <Clock className="size-3.5" />
          {expiryDays} days left · Expires{" "}
          {new Date(expiry + "T00:00:00").toLocaleDateString("en-SG", {
            day: "numeric",
            month: "short",
            year: "numeric",
          })}
        </div>
        <div className="points-progress">
          <div className="flex justify-between text-[10px]">
            <span className="font-semibold">December bonus tracker</span>
            <span className="text-muted-foreground">{money(outside)} / $300</span>
          </div>
          <div className="progress-track">
            <progress
              max={300}
              value={Math.min(300, outside)}
              aria-label="Outside FairPrice spending"
            />
          </div>
          <p className="text-[10px] text-muted-foreground leading-relaxed m-0">
            {remainingSpend(outside) > 0 ? (
              <>
                Spend{" "}
                <strong className="text-foreground">{money(remainingSpend(outside))} more</strong>{" "}
                outside FairPrice to unlock the extra 1%.
              </>
            ) : (
              "Spending threshold reached. Extra 1% unlocked."
            )}
          </p>
        </div>
      </div>
    </div>
  );
  const transactionTable = (limit?: number) => (
    <div className="table-wrap">
      <table>
        <thead>
          <tr>
            <th>MERCHANT</th>
            <th>DATE</th>
            <th>AMOUNT</th>
            <th>MODE USED</th>
            <th>RETURN</th>
          </tr>
        </thead>
        <tbody>
          {selected
            .filter(
              (t) =>
                t.merchant.toLowerCase().includes(search.toLowerCase()) &&
                (filter === "All categories" || filter === t.category),
            )
            .slice(0, limit ?? 500)
            .map((t) => {
              const Icon = categoryIcon(t.category);
              const r = reward(
                t.amount,
                t.card_used,
                t.is_foreign,
                t.merchant,
                t.date,
                mileValue,
                stockbackUsed(spends, t.date, t.id),
              );
              return (
                <tr key={t.id}>
                  <td>
                    <div className="merchant-cell">
                      <span className="merchant-icon">
                        <Icon className="size-4" />
                      </span>
                      <div>
                        <strong className="font-semibold">{t.merchant}</strong>
                        <small>
                          {t.category}
                          {t.is_foreign ? " · Foreign" : ""}
                        </small>
                      </div>
                      {t.receipt_path && (
                        <Button
                          variant="ghost"
                          size="icon"
                          aria-label={`View receipt for ${t.merchant}`}
                          onClick={() => void openReceipt(t.receipt_path ?? "")}
                        >
                          <ExternalLink />
                        </Button>
                      )}
                    </div>
                  </td>
                  <td className="text-muted-foreground">
                    {new Date(t.date + "T00:00:00").toLocaleDateString("en-SG", {
                      day: "numeric",
                      month: "short",
                    })}
                  </td>
                  <td className="font-semibold">{money(t.amount)}</td>
                  <td>
                    <span className={`mode-badge ${t.card_used}`}>{modeNames[t.card_used]}</span>
                  </td>
                  <td className="text-positive font-medium">
                    {t.card_used === "miles"
                      ? `${r.units.toLocaleString()} mi`
                      : t.card_used === "linkpoints"
                        ? `${r.units.toLocaleString()} pts`
                        : money(r.value)}
                  </td>
                </tr>
              );
            })}
        </tbody>
      </table>
      {selected.length === 0 && (
        <div className="py-12 text-center text-muted-foreground">
          <ReceiptText className="mx-auto mb-3 size-7" />
          No spending recorded for this period.<div className="mt-4">{logButton}</div>
        </div>
      )}
    </div>
  );
  return (
    <div className="app-shell">
      <aside className="sidebar">
        <Link to="/" className="brand no-underline text-card">
          <span className="brand-icon">
            <CreditCard className="size-20px" />
          </span>
          rewardly<small>SG</small>
        </Link>
        <div className="nav-caption">Your workspace</div>
        <nav>
          {nav.map((n) => (
            <Link key={n.key} to={n.to} className={`nav-link ${view === n.key ? "active" : ""}`}>
              <n.icon />
              {n.label}
              {n.key === "updates" && <span className="soon hidden sm:block">1</span>}
            </Link>
          ))}
        </nav>
        <div className="sidebar-foot">
          <div className="sidebar-note">
            <div className="flex items-center gap-2 text-primary text-xs font-semibold">
              <ShieldCheck className="size-4" />
              Your spend. Your business.
            </div>
            <p>
              Private by default.
              <br />A little smarter with every swipe.
            </p>
          </div>
          <Link to="/settings" className={`nav-link ${view === "settings" ? "active" : ""}`}>
            <Settings2 />
            Settings
          </Link>
          <div className="h-px bg-foreground my-5" />
          <div className="account">
            <div className="avatar">
              {profile?.avatar_url ? (
                <img
                  src={profile.avatar_url}
                  alt="Your avatar"
                  className="size-full rounded-full object-cover"
                  referrerPolicy="no-referrer"
                />
              ) : user ? (
                String(name).slice(0, 2).toUpperCase()
              ) : (
                "JD"
              )}
            </div>
            <div className="min-w-0 flex-1">
              <div className="text-xs font-semibold truncate">{user ? name : "Demo account"}</div>
              <div className="text-[10px] text-ink-muted mt-1">
                {user ? "Personal workspace" : "Explore your rewards"}
              </div>
            </div>
            <Button
              variant="ghost"
              size="icon"
              aria-label={user ? "Sign out" : "Sign in"}
              onClick={() => (user ? void signOut() : setAuthOpen(true))}
            >
              {user ? <LogOut /> : <ChevronRight />}
            </Button>
          </div>
        </div>
      </aside>
      <div className="main-shell">
        <header className="topbar">
          <div className="topbar-path">
            <span className="text-muted-foreground">Workspace</span>
            <ChevronRight className="size-3 text-muted-foreground" />
            <strong className="font-medium">{titles[view]}</strong>
          </div>
          <Link to="/" className="brand mobile-brand no-underline text-foreground">
            <span className="brand-icon">
              <CreditCard className="size-5" />
            </span>
            rewardly
          </Link>
          <div className="topbar-actions">
            {!user ? (
              <>
                <span className="demo-pill">
                  <span className="size-1.5 rounded-full bg-positive" />
                  DEMO DATA
                </span>
                <Button variant="ghost" size="sm" onClick={() => setAuthOpen(true)}>
                  Sign in
                  <ArrowUpRight />
                </Button>
              </>
            ) : (
              <div className="flex items-center gap-2">
                <span className="text-xs font-medium">Hi, {String(name).split(" ")[0]}</span>
                <Button
                  variant="ghost"
                  size="icon"
                  aria-label="Sign out"
                  onClick={() => void signOut()}
                >
                  <LogOut />
                </Button>
              </div>
            )}
            <span className="date-label text-[11px] text-muted-foreground">Singapore · SGD</span>
            <Link
              to="/updates"
              aria-label="Rate change notifications"
              className="relative text-muted-foreground"
            >
              <Bell className="size-18px" />
              <span className="absolute -top-1 right-0 size-1.5 rounded-full bg-warning" />
            </Link>
          </div>
        </header>
        <main className="page reveal">
          <div className="page-heading">
            <div>
              <div className="heading-with-mascot">
                {view === "dashboard" && (
                  <div className="reward-mascot" aria-hidden="true">
                    <span className="mascot-eyes">
                      <i />
                      <i />
                    </span>
                    <span className="mascot-smile" />
                    <Sparkles className="mascot-spark" />
                  </div>
                )}
                <h1>{view === "dashboard" ? "Good swipes. Great rewards." : titles[view]}</h1>
              </div>
              <p>
                {view === "dashboard"
                  ? "Your spending, your rewards. A clearer picture of both."
                  : view === "transactions"
                    ? "A little clarity on where your money goes."
                    : view === "cards"
                      ? "Your cards in one place. Choose what works for you."
                      : view === "linkpoints"
                        ? "Keep your everyday rewards from slipping away."
                        : view === "updates"
                          ? "Stay ahead of changes to your Singapore card rewards."
                          : view === "compare"
                            ? "Find a worthwhile cashback card for your Singapore spending."
                            : "Your account, just the way you like it."}
              </p>
            </div>
            <div className="flex gap-3 items-center">
              {(view === "dashboard" || view === "transactions") && (
                <select
                  aria-label="Spending period"
                  className="period-select"
                  value={period}
                  onChange={(e) => setPeriod(e.target.value)}
                >
                  <option value="2026-12">December 2026</option>
                  <option value="2026-11">November 2026</option>
                  <option value="2026">Year 2026</option>
                </select>
              )}
              {(view === "transactions" || view === "dashboard") && (
                <span className="hidden sm:inline-flex">{logButton}</span>
              )}
            </div>
          </div>
          {view === "dashboard" && (
            <>
              <div className="alert-band">
                <TrendingDown className="size-4" />
                <div>
                  <strong>A change worth knowing.</strong> Stockback moves from 3% to 2% local /
                  0.5% foreign on 1 Jan 2027.
                  <span className="text-warning ml-2 font-medium">
                    {rateDays > 0 ? `In ${rateDays} days` : "Now effective"}
                  </span>
                </div>
                <Link to="/updates" className="alert-action flex items-center gap-2 font-semibold">
                  See what changes
                  <ArrowRight className="size-3" />
                </Link>
              </div>
              <section className="metrics">
                <Metric
                  label="Total spent"
                  value={money(total)}
                  icon={Wallet}
                  sub={
                    <>
                      <span>2026 total: {money(annual)}</span> · SGD
                    </>
                  }
                />
                <Metric
                  label="Rewards earned"
                  value={money(actual)}
                  icon={Gift}
                  sub={
                    <>
                      <span>
                        {total ? ((actual / total) * 100).toFixed(2) : "0.00"}% effective return
                      </span>{" "}
                      this period
                    </>
                  }
                />
                <Metric
                  label="Potential rewards"
                  value={money(optimal)}
                  icon={TrendingUp}
                  sub="With the best mode for every spend"
                />
                <Metric
                  label="Rewards left behind"
                  value={money(Math.max(0, optimal - actual))}
                  icon={Sparkles}
                  highlight
                  sub="A little switch. A little more back."
                />
              </section>
              <div className="dashboard-grid">
                <div className="stack">
                  <section className="panel">
                    <div className="panel-head">
                      <div>
                        <h2>Your rewards, over time</h2>
                        <p>What you earned vs. what you could have earned</p>
                      </div>
                      <div className="chart-legend">
                        <span>
                          <i className="legend-dot" />
                          Potential
                        </span>
                        <span>
                          <i className="legend-dot actual" />
                          Earned
                        </span>
                      </div>
                    </div>
                    <div className="panel-body">
                      <div className="chart">
                        <ResponsiveContainer width="100%" height="100%">
                          <AreaChart
                            data={chartData}
                            margin={{ top: 10, right: 12, left: -25, bottom: 0 }}
                          >
                            <defs>
                              <linearGradient id="rewardFill" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="0%" stopColor="var(--primary)" stopOpacity={0.28} />
                                <stop offset="95%" stopColor="var(--primary)" stopOpacity={0} />
                              </linearGradient>
                            </defs>
                            <CartesianGrid
                              vertical={false}
                              stroke="var(--border)"
                              strokeDasharray="3 5"
                            />
                            <XAxis
                              dataKey="month"
                              axisLine={false}
                              tickLine={false}
                              tick={{ fontSize: 10, fill: "var(--muted-foreground)" }}
                              dy={10}
                            />
                            <YAxis
                              axisLine={false}
                              tickLine={false}
                              tick={{ fontSize: 10, fill: "var(--muted-foreground)" }}
                              tickFormatter={(v) => `$${v}`}
                            />
                            <Tooltip
                              formatter={(value: number) => money(value)}
                              contentStyle={{
                                background: "var(--card)",
                                borderColor: "var(--border)",
                                borderRadius: 6,
                                fontSize: 11,
                              }}
                            />
                            <Area
                              isAnimationActive={false}
                              type="monotone"
                              dataKey="optimal"
                              name="Potential"
                              stroke="var(--primary)"
                              strokeWidth={2.5}
                              fill="url(#rewardFill)"
                            />
                            <Area
                              isAnimationActive={false}
                              type="monotone"
                              dataKey="actual"
                              name="Earned"
                              stroke="var(--foreground)"
                              strokeWidth={2}
                              fill="transparent"
                            />
                          </AreaChart>
                        </ResponsiveContainer>
                      </div>
                      <div className="chart-summary">
                        <span className="text-muted-foreground">
                          A better mode makes a difference.
                        </span>
                        <Link
                          to="/cards"
                          className="flex items-center gap-1 text-positive font-semibold"
                        >
                          Meet your reward modes
                          <ArrowUpRight className="size-3" />
                        </Link>
                      </div>
                    </div>
                  </section>
                  <section className="panel">
                    <div className="panel-head !pb-4">
                      <div>
                        <h2>Recent transactions</h2>
                        <p>The latest from your wallet</p>
                      </div>
                      <Link
                        to="/transactions"
                        className="text-[10px] flex items-center gap-1 text-muted-foreground"
                      >
                        View all
                        <ArrowUpRight className="size-3" />
                      </Link>
                    </div>
                    {transactionTable(5)}
                  </section>
                </div>
                <div className="stack">
                  <section className="panel picker-panel">
                    <div className="panel-head">
                      <div>
                        <h2 className="flex gap-2 items-center">
                          <Sparkles className="size-4 text-positive" />
                          Before you pay
                        </h2>
                        <p>Find the best reward mode for your next spend</p>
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
                        <div className="field-group">
                          <label className="field-label" htmlFor="amount">
                            Amount (SGD)
                          </label>
                          <div className="amount-field">
                            <span>$</span>
                            <input
                              className="field"
                              id="amount"
                              type="number"
                              min="0.01"
                              step="0.01"
                              required
                              value={amount}
                              onChange={(e) => {
                                setAmount(e.target.value);
                                setPicked(false);
                              }}
                            />
                          </div>
                        </div>
                        <div className="field-group">
                          <label className="field-label" htmlFor="category">
                            Category
                          </label>
                          <select
                            className="field"
                            id="category"
                            value={category}
                            onChange={(e) => setCategory(e.target.value)}
                          >
                            {categories.map((c) => (
                              <option key={c}>{c}</option>
                            ))}
                          </select>
                        </div>
                      </div>
                      <div className="field-group">
                        <label className="field-label" htmlFor="merchant">
                          Merchant
                        </label>
                        <input
                          className="field"
                          id="merchant"
                          placeholder="e.g. Din Tai Fung, FairPrice"
                          value={merchant}
                          onChange={(e) => {
                            setMerchant(e.target.value);
                            setPicked(false);
                          }}
                        />
                      </div>
                      <div className="segment mb-4">
                        <Button
                          type="button"
                          variant="ghost"
                          aria-pressed={!foreign}
                          onClick={() => {
                            setForeign(false);
                            setPicked(false);
                          }}
                        >
                          <MapPin />
                          Local spend
                        </Button>
                        <Button
                          type="button"
                          variant="ghost"
                          aria-pressed={foreign}
                          onClick={() => {
                            setForeign(true);
                            setPicked(false);
                          }}
                        >
                          <Globe2 />
                          Foreign spend
                        </Button>
                      </div>
                      <Button className="w-full" type="submit">
                        <Sparkles />
                        {picked ? "Best mode found" : "Find my best mode"}
                        <ArrowRight className="ml-auto" />
                      </Button>
                      {winner && (
                        <div className={`winner ${picked ? "celebrate" : ""}`}>
                          {picked && (
                            <div className="reward-confetti" aria-hidden="true">
                              {Array.from({ length: 12 }, (_, i) => (
                                <i key={i} />
                              ))}
                            </div>
                          )}
                          <div className="winner-head">
                            <span className="flex items-center gap-1">
                              <Trophy className="size-3" />
                              YOUR WINNING PICK
                            </span>
                            <span>{picked ? "Nice choice!" : "ESTIMATE"}</span>
                          </div>
                          <div className="winner-name">
                            <span>Trust {modeNames[winner.mode]}</span>
                            <span>{money(winner.value)}</span>
                          </div>
                          <p>
                            {winner.formula}
                            {winner.mode === "miles" ? ` · ${winner.units} miles` : ""}
                          </p>
                        </div>
                      )}
                      <div className="comparison">
                        {best.slice(1).map((r) => (
                          <div className="comparison-row" key={r.mode}>
                            <span>{modeNames[r.mode]}</span>
                            <strong>
                              {r.mode === "miles"
                                ? `${r.units.toLocaleString()} miles · `
                                : r.mode === "linkpoints"
                                  ? `${r.units.toLocaleString()} pts · `
                                  : ""}
                              {money(r.value)}
                            </strong>
                          </div>
                        ))}
                      </div>
                      <details className="mt-4 text-[10px] text-muted-foreground">
                        <summary className="cursor-pointer">Assumptions & purchase date</summary>
                        <label className="block mt-3">
                          Purchase date
                          <input
                            aria-label="Purchase date"
                            className="field mt-1"
                            type="date"
                            value={purchaseDate}
                            onChange={(e) => setPurchaseDate(e.target.value)}
                          />
                        </label>
                        <p>
                          Trust Miles convert 1:1 to KrisFlyer or Max Miles. Estimated value:{" "}
                          {(mileValue * 100).toFixed(1)}¢ each. SGD-equivalent spend; foreign fees
                          excluded. Stockback is stock value, not cash, capped at $500 per quarter.
                          Mode changes are quarterly, not per purchase; this is a comparison, not an
                          automatic card switch.
                        </p>
                      </details>
                    </form>
                  </section>
                  {pointsPanel}
                  <section className="panel">
                    <div className="panel-head">
                      <h2>In your wallet</h2>
                      <Link
                        to="/cards"
                        className="text-[10px] text-muted-foreground flex gap-1 items-center"
                      >
                        All modes
                        <ArrowUpRight className="size-3" />
                      </Link>
                    </div>
                    <div className="panel-body">
                      <CardVisual mode="stockback" />
                      <div className="card-meta">
                        <span className="flex items-center gap-1 text-positive">
                          <span className="size-1.5 bg-positive rounded-full" />
                          3% Stockback
                        </span>
                        <span className="text-muted-foreground">Until 31 Dec 2026</span>
                      </div>
                    </div>
                  </section>
                </div>
              </div>
            </>
          )}
          {view === "transactions" && (
            <section className="panel">
              <div className="panel-body flex gap-3">
                <div className="relative flex-1">
                  <Search className="absolute left-3 top-3 size-4 text-muted-foreground" />
                  <input
                    aria-label="Search transactions"
                    className="field pl-9"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Search merchants"
                  />
                </div>
                <select
                  aria-label="Filter categories"
                  className="field !w-auto"
                  value={filter}
                  onChange={(e) => setFilter(e.target.value)}
                >
                  <option>All categories</option>
                  {categories.map((c) => (
                    <option key={c}>{c}</option>
                  ))}
                </select>
              </div>
              {transactionTable()}
            </section>
          )}
          {view === "compare" && <CardComparison requestSignIn={() => setAuthOpen(true)} />}
          {view === "cards" && (
            <>
              <CardWallet requestSignIn={() => setAuthOpen(true)} />
              <section className="issuer-product mb-6">
                <img
                  src={trustCardAsset.url}
                  alt="Trust Freedom credit card — official bank product image"
                />
                <div>
                  <h2>Trust Freedom credit card</h2>
                  <p>
                    One card, three reward choices: Stockback, miles or cashback. Choose your reward
                    mode each quarter.
                  </p>
                  <a
                    href="https://trustbank.sg/freedom-credit-card/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-positive text-xs inline-flex items-center gap-2"
                  >
                    View official bank details
                    <ExternalLink className="size-3" />
                  </a>
                </div>
              </section>
            </>
          )}
          {view === "cards" && (
            <div className="wallet-grid">
              {modes.map((mode) => (
                <section className="panel wallet-item" key={mode}>
                  <CardVisual mode={mode} />
                  <h2 className="text-lg font-bold mt-5">
                    {mode === "linkpoints" ? "Link Rewards" : `Trust ${modeNames[mode]}`}
                  </h2>
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    {mode === "stockback"
                      ? "3% on local and foreign spend until 31 December 2026. From 1 January: 2% local and 0.5% foreign."
                      : mode === "miles"
                        ? "1.3 Trust Miles per dollar, awarded in complete $5 blocks. Convert 1:1 to KrisFlyer or Max Miles. A $9.99 purchase earns 6.5 miles."
                        : mode === "cashback"
                          ? "Unlimited 1.5% cashback on local spend and 0.5% on foreign spend."
                          : "0.5 points per dollar at FairPrice, Unity, Cheers and Kopitiam. 100 points are worth $1."}
                  </p>
                  <div className="card-meta border-t border-border pt-4">
                    <span>
                      {mode === "stockback"
                        ? "$500 Stockback cap / quarter"
                        : "No cap on base rewards"}
                    </span>
                    <Link to="/" className="text-positive flex items-center gap-1">
                      Compare modes
                      <ArrowUpRight className="size-3" />
                    </Link>
                  </div>
                </section>
              ))}
            </div>
          )}
          {view === "linkpoints" && (
            <div className="wallet-grid">
              <div className="stack">
                {pointsPanel}
                <div className="panel panel-body">
                  <h2 className="font-bold mb-3">Your everyday partners</h2>
                  <div className="grid grid-cols-2 gap-4">
                    {["FairPrice", "Unity", "Cheers", "Kopitiam"].map((m) => (
                      <div key={m} className="border-b border-border py-3 flex gap-2 items-center">
                        <ShoppingBasket className="size-4 text-positive" />
                        {m}
                      </div>
                    ))}
                  </div>
                  <p className="text-xs text-muted-foreground mt-4">
                    0.5 Linkpoints per $1 spent. Other merchants do not earn Linkpoints under these
                    rules.
                  </p>
                </div>
              </div>
              <section className="panel">
                <div className="panel-head">
                  <div>
                    <h2>Update your points</h2>
                    <p>Keep your balance and December spending current</p>
                  </div>
                </div>
                <form className="panel-body modal-form" onSubmit={savePoints}>
                  <label className="field-label">
                    Points balance
                    <input
                      type="number"
                      min="0"
                      step="0.5"
                      required
                      className="field mt-2"
                      value={pointsBalance}
                      onChange={(e) => setPointsBalance(e.target.value)}
                    />
                  </label>
                  <label className="field-label">
                    December spend outside FairPrice (SGD)
                    <input
                      type="number"
                      min="0"
                      step="0.01"
                      required
                      className="field mt-2"
                      value={pointsSpend}
                      onChange={(e) => setPointsSpend(e.target.value)}
                    />
                  </label>
                  <label className="field-label">
                    Expiry date
                    <input
                      type="date"
                      required
                      className="field mt-2"
                      value={pointsExpiry}
                      onChange={(e) => setPointsExpiry(e.target.value)}
                    />
                  </label>
                  <Button type="submit">
                    {user ? "Save points" : "Sign in to save points"}
                    <ArrowRight />
                  </Button>
                </form>
              </section>
            </div>
          )}
          {view === "updates" && (
            <div className="stack">
              <section className="panel panel-body">
                <div className="flex items-center gap-2 text-warning text-xs font-semibold mb-4">
                  <Bell className="size-4" />1 JANUARY 2027 · TRUST STOCKBACK
                </div>
                <h2 className="text-xl font-bold">A new year. New Stockback rates.</h2>
                <p className="text-muted-foreground text-sm leading-relaxed">
                  Trust’s published Singapore update lowers Stockback from 3% to 2% for local
                  spending and 0.5% for foreign spending.
                </p>
                <div className="metrics mt-6 !grid-cols-2">
                  <Metric
                    label="Local Stockback"
                    value="3% → 2%"
                    icon={MapPin}
                    sub="From 1 January 2027"
                  />
                  <Metric
                    label="Foreign Stockback"
                    value="3% → 0.5%"
                    icon={Globe2}
                    sub="From 1 January 2027"
                  />
                </div>
                <h3 className="font-semibold mb-2">What should you do?</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  At {(mileValue * 100).toFixed(1)}¢ per mile, $1,000 of local spend returns $20 in
                  Stockback, an estimated {money(1300 * mileValue)} in miles, or $15 in cashback
                  from January. Miles can beat foreign Stockback, depending on $5 rounding and how
                  you redeem.
                </p>
                <Link
                  to="/"
                  className="inline-flex items-center gap-2 text-positive mt-4 font-semibold"
                >
                  Compare your next purchase
                  <ArrowRight className="size-4" />
                </Link>
              </section>
              <section className="panel panel-body">
                <h2 className="font-bold mb-3">Rate sources & review</h2>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  Trust’s Singapore pages confirm Stockback, unlimited cashback and miles rates,
                  checked 10 December 2026. Updates are not automatically synced. Linkpoints and
                  December bonus figures are from your supplied brief. Review Trust’s current
                  Singapore terms before changing modes; fees and redemption restrictions can affect
                  the final return.
                </p>
                <a
                  className="text-positive text-sm inline-flex gap-2 items-center mt-3"
                  href="https://trustbank.sg/freedom-credit-card/"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Trust Bank Singapore
                  <ExternalLink className="size-3" />
                </a>
                <p className="text-xs text-muted-foreground mt-5">
                  Stockback is awarded as stock value, subject to market movements and a $500
                  quarterly cap. Dollar cashback is cash; Trust Miles convert instantly 1:1 to
                  KrisFlyer or Max Miles. Bonus-category cashback is a separate tiered option and is
                  not included in this base-rate comparison. Next quarterly review: 1 January 2027.
                </p>
              </section>
            </div>
          )}
          {view === "settings" && (
            <section className="panel max-w-2xl">
              <div className="panel-head">
                <div>
                  <h2>Your profile</h2>
                  <p>Personal details and reward comparison preferences</p>
                </div>
              </div>
              <form onSubmit={saveProfile} className="panel-body modal-form">
                <label className="field-label">
                  Display name
                  <input
                    className="field mt-2"
                    value={profileName}
                    onChange={(e) => setProfileName(e.target.value)}
                    maxLength={80}
                  />
                </label>
                <label className="field-label">
                  Avatar photo URL
                  <input
                    className="field mt-2"
                    type="url"
                    value={avatarUrl}
                    onChange={(e) => setAvatarUrl(e.target.value)}
                    placeholder="https://…"
                  />
                </label>
                <label className="field-label">
                  Value per mile (Singapore cents)
                  <input
                    className="field mt-2"
                    type="number"
                    min="0.1"
                    max="20"
                    step="0.1"
                    value={Number((mileValue * 100).toFixed(2))}
                    onChange={(e) => setMileValue(Number(e.target.value) / 100)}
                  />
                </label>
                <p className="text-xs text-muted-foreground">
                  Miles value is an estimate, not a guaranteed cash redemption rate.
                </p>
                <Button type="submit">
                  {user ? "Save profile" : "Sign in to save your profile"}
                  <Check />
                </Button>
              </form>
            </section>
          )}
          <footer className="page-footer">
            <span className="flex gap-1.5 items-start">
              <ShieldCheck className="size-3 shrink-0" />
              {user
                ? "Your data is private and saved securely."
                : "Example spending · No bank account connected."}
            </span>
            <span>Made for a little more back. · Singapore</span>
          </footer>
        </main>
      </div>
      <Dialog open={authOpen} onOpenChange={setAuthOpen}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle>
              {signup ? "Your smarter wallet starts here." : "Welcome back."}
            </DialogTitle>
            <DialogDescription>
              {signup
                ? "Create an account to keep your spending private."
                : "Sign in to your rewards workspace."}
            </DialogDescription>
          </DialogHeader>
          <form className="modal-form" onSubmit={authenticate}>
            {signup && (
              <label className="field-label">
                Display name
                <input
                  className="field mt-2"
                  required
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                />
              </label>
            )}
            <label className="field-label">
              Email
              <input
                className="field mt-2"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </label>
            <label className="field-label">
              Password
              <input
                className="field mt-2"
                type="password"
                minLength={8}
                required
                autoComplete={signup ? "new-password" : "current-password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </label>
            <Button type="submit" disabled={busy}>
              {busy ? "Please wait…" : signup ? "Create account" : "Sign in"}
              <ArrowRight />
            </Button>
          </form>
          <div className="text-center text-xs text-muted-foreground">or continue with</div>
          <Button variant="outline" onClick={() => void social("google")}>
            <svg aria-hidden="true" viewBox="0 0 24 24">
              <path
                fill="#4285F4"
                d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"
              />
              <path
                fill="#34A853"
                d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z"
              />
              <path
                fill="#FBBC05"
                d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09z"
              />
              <path
                fill="#EA4335"
                d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z"
              />
            </svg>
            Continue with Google
          </Button>
          <Button variant="outline" onClick={() => void social("lovable")}>
            <LovableMark />
            Continue with Lovable
          </Button>
          <Button variant="link" onClick={() => setSignup(!signup)}>
            {signup ? "Already have an account? Sign in" : "New here? Create an account"}
          </Button>
        </DialogContent>
      </Dialog>
      <Dialog open={logOpen} onOpenChange={setLogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Log a spend</DialogTitle>
            <DialogDescription>A clearer picture, one transaction at a time.</DialogDescription>
          </DialogHeader>
          <form className="modal-form" onSubmit={saveSpend}>
            <div className="form-grid">
              <label className="field-label">
                Amount (SGD)
                <input
                  className="field mt-2"
                  type="number"
                  min="0.01"
                  step="0.01"
                  required
                  value={logAmount}
                  onChange={(e) => setLogAmount(e.target.value)}
                />
              </label>
              <label className="field-label">
                Date
                <input
                  className="field mt-2"
                  type="date"
                  required
                  value={logDate}
                  onChange={(e) => setLogDate(e.target.value)}
                />
              </label>
            </div>
            <label className="field-label">
              Merchant
              <input
                className="field mt-2"
                required
                value={logMerchant}
                onChange={(e) => setLogMerchant(e.target.value)}
              />
            </label>
            <div className="form-grid">
              <label className="field-label">
                Category
                <select
                  className="field mt-2"
                  value={logCategory}
                  onChange={(e) => setLogCategory(e.target.value)}
                >
                  {categories.map((c) => (
                    <option key={c}>{c}</option>
                  ))}
                </select>
              </label>
              <label className="field-label">
                Mode used
                <select
                  className="field mt-2"
                  value={logMode}
                  onChange={(e) => setLogMode(e.target.value as Mode)}
                >
                  {modes.map((m) => (
                    <option key={m} value={m}>
                      {modeNames[m]}
                    </option>
                  ))}
                </select>
              </label>
            </div>
            <label className="flex gap-2 items-center text-xs">
              <input
                type="checkbox"
                checked={logForeign}
                onChange={(e) => setLogForeign(e.target.checked)}
              />
              Foreign spend
            </label>
            <label className="field-label flex items-center gap-2">
              <Upload className="size-4" />
              Receipt (optional)
              <input
                aria-label="Receipt"
                type="file"
                accept="image/*,application/pdf"
                className="text-[10px] max-w-[230px]"
                onChange={(e) => setReceipt(e.target.files?.[0] ?? null)}
              />
            </label>
            <Button type="submit" disabled={busy}>
              {busy ? "Saving…" : "Save transaction"}
              <Check />
            </Button>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
function Metric({
  label,
  value,
  icon: Icon,
  sub,
  highlight = false,
}: {
  label: string;
  value: string;
  icon: typeof Wallet;
  sub: React.ReactNode;
  highlight?: boolean;
}) {
  return (
    <div className={`metric ${highlight ? "highlight" : ""}`}>
      <div className="metric-label">
        <span>{label}</span>
        <Icon />
      </div>
      <div className="metric-value">{value}</div>
      <div className="metric-sub">{sub}</div>
    </div>
  );
}
