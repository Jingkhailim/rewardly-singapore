import { createFileRoute } from "@tanstack/react-router";
import { Optimizer } from "@/components/rewards/optimizer";
export const Route = createFileRoute("/transactions")({
  head: () => ({
    meta: [
      { title: "Your Spending — Rewardly" },
      {
        name: "description",
        content: "Track private card transactions, receipts, and rewards in Singapore.",
      },
      { property: "og:title", content: "Your Spending — Rewardly" },
      {
        property: "og:description",
        content: "Track private card transactions, receipts, and rewards in Singapore.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: () => <Optimizer view="transactions" />,
});
