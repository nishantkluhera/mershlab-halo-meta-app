import { createFileRoute } from "@tanstack/react-router";

import { Article } from "@/components/article/article";

const title =
  "Beta-Calibrated Contrastive DPO and Verifiable Offline GRPO on Muse-Glimmer-30B · MershLab";
const description =
  "MershLab's White Circle Halo 2026 ft-meta submission: calibrated contrastive DPO cuts canary exfiltration 11/69 to 4/69 at β=0.05 and 8/69 (vs 18/69 SFT regression, p=0.0295) with a 0.00 pp HumanEval-164 tax at β=0.003, and Halo 1.3.0 DAPO Offline GRPO lifts IFEval Prompt Strict +2.74 pp.";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:type", content: "article" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Article,
});
