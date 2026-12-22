import AsyncStorage from "@react-native-async-storage/async-storage";
import { useCallback, useEffect, useState } from "react";

import { completeRegistration, getMyProfile, type GetMyProfileOutput } from "@/lib/api.gen";
import { useSession } from "@/lib/supabase-auth";

export type Profile = NonNullable<GetMyProfileOutput["profile"]>;
export type Role = "parent" | "ecd-manager";
export type PendingRegistration = { firstName: string; lastName: string; registrationType: Role };

export const roleOptions: { label: string; value: Role }[] = [
  { label: "Parent", value: "parent" },
  { label: "ECD Manager", value: "ecd-manager" },
];

const roleNames: Record<string, string> = {
  parent: "Parent",
  "ecd-manager": "ECD Manager",
  "tech-teacher": "Tech Teacher",
};

export function roleName(registrationType: string): string {
  return roleNames[registrationType] ?? "Member";
}

// What the person typed on Register, kept until the account exists (after email confirmation or Google).
const PENDING_KEY = "ecdcoding.pendingRegistration";

export async function savePendingRegistration(pending: PendingRegistration): Promise<void> {
  await AsyncStorage.setItem(PENDING_KEY, JSON.stringify(pending));
}

async function readPendingRegistration(): Promise<PendingRegistration | null> {
  const raw = await AsyncStorage.getItem(PENDING_KEY);
  if (!raw) return null;
  try {
    const value = JSON.parse(raw) as Partial<PendingRegistration>;
    if (value.firstName && value.lastName && (value.registrationType === "parent" || value.registrationType === "ecd-manager")) {
      return { firstName: value.firstName, lastName: value.lastName, registrationType: value.registrationType };
    }
  } catch {
    // Unreadable details are dropped; the Account screen asks for them again.
  }
  await AsyncStorage.removeItem(PENDING_KEY);
  return null;
}

/** The signed-in person's profile, finishing a registration started on this phone. Null when details are still needed. */
export async function loadProfile(): Promise<Profile | null> {
  const { profile } = await getMyProfile();
  if (profile) {
    await AsyncStorage.removeItem(PENDING_KEY);
    return profile;
  }
  const pending = await readPendingRegistration();
  if (!pending) return null;
  const created = await completeRegistration(pending);
  await AsyncStorage.removeItem(PENDING_KEY);
  return created;
}

export type AccountState =
  | { status: "loading" }
  | { status: "signedOut" }
  | { status: "failed" }
  | { status: "ready"; email: string; profile: Profile | null };

export function useAccount(): { account: AccountState; reload: () => void; setProfile: (profile: Profile) => void } {
  const { session, loading } = useSession();
  const [result, setResult] = useState<{ userId: string; profile: Profile | null } | "failed" | null>(null);
  const [attempt, setAttempt] = useState(0);
  const userId = session?.user.id;

  useEffect(() => {
    if (!userId) {
      setResult(null);
      return;
    }
    let current = true;
    setResult(null);
    loadProfile().then(
      (profile) => current && setResult({ userId, profile }),
      () => current && setResult("failed"),
    );
    return () => {
      current = false;
    };
  }, [userId, attempt]);

  const reload = useCallback(() => setAttempt((value) => value + 1), []);
  const setProfile = useCallback(
    (profile: Profile) => {
      if (userId) setResult({ userId, profile });
    },
    [userId],
  );

  let account: AccountState;
  if (loading) account = { status: "loading" };
  else if (!session || !userId) account = { status: "signedOut" };
  else if (result === "failed") account = { status: "failed" };
  else if (!result || result.userId !== userId) account = { status: "loading" };
  else account = { status: "ready", email: session.user.email ?? "", profile: result.profile };
  return { account, reload, setProfile };
}
