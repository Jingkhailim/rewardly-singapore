import { createFileRoute } from "@tanstack/react-router";
import trustCardAsset from "@/assets/trust-freedom.webp.asset.json";
import { Optimizer } from "@/components/rewards/optimizer";
export const Route = createFileRoute("/cards")({
  head: () => ({
    meta: [
      { property: "og:image", content: trustCardAsset.url },
      { name: "twitter:image", content: trustCardAsset.url },
      { title: "Trust Reward Modes — Rewardly" },
      {
        name: "description",
        content: "Compare Stockback, miles, dollar cashback, and Link Rewards.",
      },
      { property: "og:title", content: "Trust Reward Modes — Rewardly" },
      {
        property: "og:description",
        content: "Compare Stockback, miles, dollar cashback, and Link Rewards.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: () => <Optimizer view="cards" />,
});
