import { createFileRoute } from "@tanstack/react-router";
import { Optimizer } from "@/components/rewards/optimizer";
export const Route = createFileRoute("/linkpoints")({
  head: () => ({
    meta: [
      { title: "Linkpoints Tracker — Rewardly" },
      {
        name: "description",
        content: "Track your Linkpoints balance, expiry date, and FairPrice bonus threshold.",
      },
      { property: "og:title", content: "Linkpoints Tracker — Rewardly" },
      {
        property: "og:description",
        content: "Track your Linkpoints balance, expiry date, and FairPrice bonus threshold.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: () => <Optimizer view="linkpoints" />,
});
