import { createFileRoute } from "@tanstack/react-router";
import { Optimizer } from "@/components/rewards/optimizer";
export const Route = createFileRoute("/updates")({
  head: () => ({
    meta: [
      { title: "Singapore Card Rate Updates — Rewardly" },
      {
        name: "description",
        content: "Review Trust Stockback rate changes and compare your next reward mode.",
      },
      { property: "og:title", content: "Singapore Card Rate Updates — Rewardly" },
      {
        property: "og:description",
        content: "Review Trust Stockback rate changes and compare your next reward mode.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: () => <Optimizer view="updates" />,
});
