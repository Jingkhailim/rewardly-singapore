import { createFileRoute } from "@tanstack/react-router";
import { Optimizer } from "@/components/rewards/optimizer";
export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Rewardly — Card Rewards Optimizer" },
      {
        name: "description",
        content:
          "Compare Trust Stockback, cashback, miles and Linkpoints against your Singapore spending.",
      },
      { property: "og:title", content: "Rewardly — Card Rewards Optimizer" },
      {
        property: "og:description",
        content:
          "Compare Trust Stockback, cashback, miles and Linkpoints against your Singapore spending.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: () => <Optimizer view="dashboard" />,
});
