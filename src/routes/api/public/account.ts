import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod/v4";

import { apiDelete, apiError, apiHandlers } from "@/lib/api-route";

export const Route = createFileRoute("/api/public/account")({
  server: {
    handlers: apiHandlers(
      apiDelete({
        name: "deleteAccount",
        summary: "Permanently deletes the signed-in person's account and their data.",
        output: z.object({ deleted: z.boolean() }),
        handler: async ({ supabase, userId }) => {
          // The caller is already verified; the user ID never comes from the request.
          const roles = await supabase.from("user_roles").select("role").eq("user_id", userId);
          if (roles.error) throw roles.error;
          if (roles.data.some((row) => row.role === "admin")) {
            throw apiError(409, "Admin accounts cannot be deleted from the app");
          }

          const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
          // Rows that are not removed with the account itself. Payment records stay, as the privacy policy states.
          const reactions = await supabaseAdmin.from("feedback_reactions").delete().eq("user_id", userId);
          if (reactions.error) throw reactions.error;
          const comments = await supabaseAdmin.from("feedback_comments").delete().eq("user_id", userId);
          if (comments.error) throw comments.error;
          const feedback = await supabaseAdmin.from("user_feedback").delete().eq("user_id", userId);
          if (feedback.error) throw feedback.error;
          const responses = await supabaseAdmin.from("assignment_responses").delete().eq("user_id", userId);
          if (responses.error) throw responses.error;
          const baskets = await supabaseAdmin.from("lesson_baskets").delete().eq("user_id", userId);
          if (baskets.error) throw baskets.error;

          const { error } = await supabaseAdmin.auth.admin.deleteUser(userId);
          if (error) throw error;
          return { deleted: true };
        },
      }),
    ),
  },
});
