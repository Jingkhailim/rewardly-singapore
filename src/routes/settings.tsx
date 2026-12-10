import { createFileRoute } from "@tanstack/react-router";
import { Optimizer } from "@/components/rewards/optimizer";
export const Route = createFileRoute("/settings")({
  head: () => ({
    meta: [
      { title: "Your Profile — Rewardly" },
      {
        name: "description",
        content: "Manage your private account profile and Singapore miles valuation.",
      },
      { property: "og:title", content: "Your Profile — Rewardly" },
      {
        property: "og:description",
        content: "Manage your private account profile and Singapore miles valuation.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: () => <Optimizer view="settings" />,
});
