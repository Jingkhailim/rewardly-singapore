import { createFileRoute } from "@tanstack/react-router";
import { Optimizer } from "@/components/rewards/optimizer";
export const Route = createFileRoute("/compare")({
  head: () => ({
    meta: [
      { title: "Compare Singapore Cashback Cards — Rewardly" },
      {
        name: "description",
        content:
          "Compare estimated cashback and annual fees across Singapore credit cards, save cards to your wallet, and apply through official banks.",
      },
      { property: "og:title", content: "Compare Singapore Cashback Cards — Rewardly" },
      {
        property: "og:description",
        content: "Compare cashback returns, annual fees, and official bank application links.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: () => <Optimizer view="compare" />,
});
