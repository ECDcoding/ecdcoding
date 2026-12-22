import { z } from "zod/v4";

// The two roles people can pick when they register themselves; Tech Teachers register on the website with payment.
export const RegistrationRole = z.enum(["parent", "ecd-manager"]);

export const Profile = z.object({
  firstName: z.string(),
  lastName: z.string(),
  // A plain string: the website also stores roles the phone never offers (such as tech-teacher).
  registrationType: z.string(),
});

export const RegistrationInput = z.object({
  firstName: z.string().trim().min(1).max(80),
  lastName: z.string().trim().min(1).max(80),
  registrationType: RegistrationRole,
});

/** The same username the website derives at registration: name and surname, lowercased, letters and digits only. */
export function usernameFrom(firstName: string, lastName: string, userId: string): string {
  const joined = `${firstName.trim()}${lastName.trim()}`.toLowerCase().replace(/[^a-z0-9]/g, "");
  return joined || (userId.split("-")[0] ?? userId);
}
