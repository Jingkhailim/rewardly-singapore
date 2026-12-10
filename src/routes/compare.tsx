import { createFileRoute } from "@tanstack/react-router";
import { Optimizer } from "@/components/rewards/optimizer";
export const Route = createFileRoute("/compare")({
  head: () => ({
    meta: [
      { title: "Compare Singapore Card Rewards — Rewardly" },
      {
        name: "description",
        content:
          "Compare purchases across Trust, DBS and competitors by cashback, Stockback and estimated miles value, with official bank details.",
      },
      { property: "og:title", content: "Compare Singapore Card Rewards — Rewardly" },
      {
        property: "og:description",
        content:
          "Compare purchase rewards in Singapore dollars, miles value, and annual fees across banks.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: () => <Optimizer view="compare" />,
});
