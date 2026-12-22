import { describe, expect, it } from "vitest";

import { RegistrationInput, usernameFrom } from "@/lib/api-schemas/profile";

describe("mobile registration", () => {
  it("only lets people register themselves as Parent or ECD Manager", () => {
    const base = { firstName: "Thabo", lastName: "Mokoena" };
    expect(RegistrationInput.safeParse({ ...base, registrationType: "parent" }).success).toBe(true);
    expect(RegistrationInput.safeParse({ ...base, registrationType: "ecd-manager" }).success).toBe(true);
    expect(RegistrationInput.safeParse({ ...base, registrationType: "tech-teacher" }).success).toBe(false);
    expect(RegistrationInput.safeParse({ ...base, registrationType: "admin" }).success).toBe(false);
  });

  it("requires a name and a surname", () => {
    expect(RegistrationInput.safeParse({ firstName: "  ", lastName: "Mokoena", registrationType: "parent" }).success).toBe(false);
  });

  it("derives the same username as the website", () => {
    expect(usernameFrom(" Thabo ", "Mokoena-Dlamini", "abc-123")).toBe("thabomokoenadlamini");
    expect(usernameFrom("!!", "??", "abc-123")).toBe("abc");
  });
});
