import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod/v4";

import { apiGet, apiHandlers } from "@/lib/api-route";

export const Route = createFileRoute("/api/public/links")({
  server: {
    handlers: apiHandlers(
      apiGet({
        name: "getAppLinks",
        summary: "Website pages the app opens in a browser.",
        public: true,
        output: z.object({ privacyUrl: z.string(), resetPasswordUrl: z.string() }),
        handler: ({ request }) => {
          const site = (process.env["LOVABLE_SITE_URL"] || new URL(request.url).origin).replace(/\/+$/, "");
          return { privacyUrl: `${site}/privacy-policy`, resetPasswordUrl: `${site}/reset-password` };
        },
      }),
    ),
  },
});
