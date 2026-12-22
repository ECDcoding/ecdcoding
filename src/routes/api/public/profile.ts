import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod/v4";

import { apiGet, apiHandlers, apiPost } from "@/lib/api-route";
import { Profile, RegistrationInput, usernameFrom } from "@/lib/api-schemas/profile";

const toProfile = (row: { first_name: string; last_name: string; registration_type: string }) => ({
  firstName: row.first_name,
  lastName: row.last_name,
  registrationType: row.registration_type,
});

export const Route = createFileRoute("/api/public/profile")({
  server: {
    handlers: apiHandlers(
      apiGet({
        name: "getMyProfile",
        summary: "The signed-in person's ECDcoding profile, or null while registration is unfinished.",
        output: z.object({ profile: Profile.nullable() }),
        handler: async ({ supabase, userId }) => {
          const { data, error } = await supabase
            .from("profiles")
            .select("first_name, last_name, registration_type")
            .eq("user_id", userId)
            .maybeSingle();
          if (error) throw error;
          return { profile: data ? toProfile(data) : null };
        },
      }),
      apiPost({
        name: "completeRegistration",
        summary: "Creates the signed-in person's profile; keeps an existing one unchanged.",
        input: RegistrationInput,
        output: Profile,
        handler: async ({ input, supabase, userId }) => {
          const existing = await supabase
            .from("profiles")
            .select("first_name, last_name, registration_type")
            .eq("user_id", userId)
            .maybeSingle();
          if (existing.error) throw existing.error;
          if (existing.data) return toProfile(existing.data);

          const { data, error } = await supabase
            .from("profiles")
            .insert({
              user_id: userId,
              first_name: input.firstName,
              last_name: input.lastName,
              username: usernameFrom(input.firstName, input.lastName, userId),
              state: "",
              country: "",
              registration_type: input.registrationType,
            })
            .select("first_name, last_name, registration_type")
            .single();
          if (error) throw error;
          return toProfile(data);
        },
      }),
    ),
  },
});
