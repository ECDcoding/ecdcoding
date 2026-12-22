import { router } from "expo-router";
import { useState } from "react";
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Field } from "@/components/Field";
import { SegmentedControl } from "@/components/native";
import { Button } from "@/components/ui/Button";
import { Text } from "@/components/ui/Text";
import { useToast } from "@/components/ui/Toast";
import { type Profile, type Role, roleName, roleOptions, useAccount } from "@/lib/account";
import { ApiError, completeRegistration, deleteAccount } from "@/lib/api.gen";
import { readable } from "@/lib/layout";
import { signOut } from "@/lib/supabase-auth";
import { space } from "@/lib/theme";

function Detail({ label, value, last }: { label: string; value: string; last?: boolean }) {
  return (
    <View className={last ? "min-h-[52px] justify-center py-stack" : "min-h-[52px] justify-center border-b-hairline border-border py-stack"}>
      <Text className="text-[13px] leading-[18px] text-muted-foreground">{label}</Text>
      <Text className="text-[17px] leading-[22px]">{value}</Text>
    </View>
  );
}

function FinishRegistration({ onDone }: { onDone: (profile: Profile) => void }) {
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [role, setRole] = useState<Role>("parent");
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);

  async function save() {
    if (!firstName.trim() || !lastName.trim()) {
      setProblem("Enter your name and surname to continue.");
      return;
    }
    setProblem(null);
    setBusy(true);
    try {
      onDone(await completeRegistration({ firstName: firstName.trim(), lastName: lastName.trim(), registrationType: role }));
    } catch {
      setProblem("Your details could not be saved. Try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <View className="gap-inset">
      <Text className="text-[17px] leading-[26px]">One more step: tell us who you are to finish registering.</Text>
      <Field label="Name" value={firstName} onChangeText={setFirstName} textContentType="givenName" autoCapitalize="words" />
      <Field label="Surname" value={lastName} onChangeText={setLastName} textContentType="familyName" autoCapitalize="words" />
      <View className="gap-stack">
        <Text className="font-lexsemi text-[15px] leading-[20px]">I am a</Text>
        <SegmentedControl options={roleOptions} value={role} onChange={setRole} />
      </View>
      {problem ? <Text className="text-[15px] leading-[20px] text-destructive">{problem}</Text> : null}
      <Button onPress={() => void save()} disabled={busy} className="min-h-[48px]">
        {busy ? "Saving…" : "Finish registering"}
      </Button>
    </View>
  );
}

export default function AccountScreen() {
  const insets = useSafeAreaInsets();
  const toast = useToast();
  const { account, reload, setProfile } = useAccount();
  const [confirming, setConfirming] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);

  async function leave() {
    await signOut();
    toast.show({ message: "Signed out" });
    router.replace("/");
  }

  async function removeAccount() {
    setProblem(null);
    setDeleting(true);
    try {
      await deleteAccount();
      await signOut();
      toast.show({ message: "Account deleted" });
      router.replace("/");
    } catch (error) {
      setProblem(
        error instanceof ApiError && error.status === 409
          ? "Admin accounts cannot be deleted from the app."
          : "Your account could not be deleted. Try again.",
      );
      setDeleting(false);
    }
  }

  let body;
  if (account.status === "loading") {
    body = (
      <View accessibilityLabel="Loading your account" className="gap-item">
        <View className="h-[52px] rounded-control bg-muted" />
        <View className="h-[52px] rounded-control bg-muted" />
        <View className="h-[52px] rounded-control bg-muted" />
      </View>
    );
  } else if (account.status === "signedOut") {
    body = (
      <View className="gap-inset">
        <Text className="text-[17px] leading-[26px]">
          Sign in with your ECDcoding account, or register if you are new. Lessons stay open without an account.
        </Text>
        <Button onPress={() => router.push("/sign-in")} className="min-h-[48px]">Sign in</Button>
        <Button variant="tinted" onPress={() => router.push({ pathname: "/sign-in", params: { mode: "register" } })} className="min-h-[48px]">
          Register
        </Button>
      </View>
    );
  } else if (account.status === "failed") {
    body = (
      <View className="gap-inset">
        <Text className="text-[17px] leading-[26px]">Your account details could not be loaded.</Text>
        <Button onPress={reload} className="min-h-[48px]">Try again</Button>
        <Button variant="ghost" onPress={() => void leave()}>Sign out</Button>
      </View>
    );
  } else if (!account.profile) {
    body = (
      <View className="gap-group">
        <FinishRegistration onDone={setProfile} />
        <Button variant="ghost" onPress={() => void leave()}>Sign out</Button>
      </View>
    );
  } else {
    body = (
      <View>
        <Detail label="Name" value={`${account.profile.firstName} ${account.profile.lastName}`} />
        <Detail label="Email" value={account.email} />
        <Detail label="Registered as" value={roleName(account.profile.registrationType)} last />

        <View className="pt-group">
          <Button variant="tinted" onPress={() => void leave()} className="min-h-[48px]">Sign out</Button>
        </View>

        <View className="gap-item pt-pause">
          {confirming ? (
            <>
              <Text className="text-[15px] leading-[20px]">
                This permanently deletes your ECDcoding account on the app and the website, with your profile, assignments and
                reviews. It cannot be undone.
              </Text>
              {problem ? <Text className="text-[15px] leading-[20px] text-destructive">{problem}</Text> : null}
              <Pressable
                accessibilityRole="button"
                disabled={deleting}
                onPress={() => void removeAccount()}
                className="min-h-[48px] items-center justify-center rounded-control bg-destructive px-4 active:opacity-80"
              >
                <Text className="font-lexsemi text-destructive-foreground">
                  {deleting ? "Deleting…" : "Delete my account permanently"}
                </Text>
              </Pressable>
              <Button variant="ghost" disabled={deleting} onPress={() => setConfirming(false)}>Keep my account</Button>
            </>
          ) : (
            <Pressable
              accessibilityRole="button"
              onPress={() => setConfirming(true)}
              className="min-h-[44px] items-center justify-center rounded-control active:bg-secondary"
            >
              <Text className="text-destructive">Delete account</Text>
            </Pressable>
          )}
        </View>
      </View>
    );
  }

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : "height"}>
      <ScrollView
        className="flex-1 bg-background"
        keyboardShouldPersistTaps="handled"
        contentInsetAdjustmentBehavior="automatic"
        contentContainerStyle={{
          ...readable,
          paddingHorizontal: space.margin,
          paddingTop: space.inset,
          paddingBottom: insets.bottom + space.pause,
        }}
      >
        {body}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
