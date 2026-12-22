import { router, Stack, useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";
import { KeyboardAvoidingView, Linking, Platform, Pressable, ScrollView, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Field } from "@/components/Field";
import { GoogleButton } from "@/components/GoogleButton";
import { SegmentedControl, Toggle } from "@/components/native";
import { Button } from "@/components/ui/Button";
import { Text } from "@/components/ui/Text";
import { useToast } from "@/components/ui/Toast";
import { lovable, NativeSignInError } from "@/integrations/lovable";
import { supabase } from "@/integrations/supabase/client";
import { type Role, roleOptions, savePendingRegistration } from "@/lib/account";
import { getAppLinks, type GetAppLinksOutput } from "@/lib/api.gen";
import { readable } from "@/lib/layout";
import { signIn, signUp, useSession } from "@/lib/supabase-auth";
import { space } from "@/lib/theme";

type Mode = "signin" | "register";
const modeOptions: { label: string; value: Mode }[] = [
  { label: "Sign in", value: "signin" },
  { label: "Register", value: "register" },
];

const emailPattern = /^\S+@\S+\.\S+$/;

function plainMessage(error: unknown, fallback: string): string {
  const message = error instanceof Error ? error.message : "";
  if (/invalid login credentials/i.test(message)) return "That email and password do not match an ECDcoding account.";
  if (/email not confirmed/i.test(message)) return "Confirm your email first: open the link we sent you, then sign in.";
  if (/already registered|already been registered/i.test(message)) return "That email already has an ECDcoding account. Sign in instead.";
  if (/rate limit|too many/i.test(message)) return "Too many tries. Wait a minute, then try again.";
  return fallback;
}

export default function SignInScreen() {
  const insets = useSafeAreaInsets();
  const toast = useToast();
  const params = useLocalSearchParams<{ mode?: string }>();
  const { session } = useSession();
  const [mode, setMode] = useState<Mode>(params.mode === "register" ? "register" : "signin");
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [role, setRole] = useState<Role>("parent");
  const [agreed, setAgreed] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState<"email" | "google" | "reset" | null>(null);
  const [problem, setProblem] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [links, setLinks] = useState<GetAppLinksOutput | null>(null);

  useEffect(() => {
    getAppLinks().then(setLinks, () => undefined);
  }, []);

  // Signed in (here, or by Google): this screen has done its job.
  const signedIn = Boolean(session);
  useEffect(() => {
    if (!signedIn) return;
    if (router.canGoBack()) router.back();
    else router.replace("/");
  }, [signedIn]);

  const registering = mode === "register";

  /** Checks and saves the Register details; returns false after saying what is missing. */
  async function keepRegistrationDetails(): Promise<boolean> {
    if (!registering) return true;
    if (!firstName.trim() || !lastName.trim()) {
      setProblem("Enter your name and surname to continue.");
      return false;
    }
    if (!agreed) {
      setProblem("Agree to the Privacy Policy to continue.");
      return false;
    }
    await savePendingRegistration({ firstName: firstName.trim(), lastName: lastName.trim(), registrationType: role });
    return true;
  }

  async function submitEmail() {
    setProblem(null);
    setNotice(null);
    if (!(await keepRegistrationDetails())) return;
    const address = email.trim();
    if (!emailPattern.test(address)) {
      setProblem("Enter a valid email address.");
      return;
    }
    if (password.length < 6) {
      setProblem(registering ? "Choose a password of at least 6 characters." : "Enter your password.");
      return;
    }
    setBusy("email");
    try {
      if (registering) {
        await signUp(address, password);
        const { data } = await supabase.auth.getSession();
        if (!data.session) {
          setMode("signin");
          setPassword("");
          setNotice("Check your email and open the link to confirm your account. Then sign in here.");
        }
      } else {
        await signIn(address, password);
        toast.show({ message: "Signed in" });
      }
    } catch (error) {
      setProblem(plainMessage(error, registering ? "Registering did not work. Try again." : "Signing in did not work. Try again."));
    } finally {
      setBusy(null);
    }
  }

  async function continueWithGoogle() {
    setProblem(null);
    setNotice(null);
    if (!(await keepRegistrationDetails())) return;
    setBusy("google");
    const result = await lovable.auth.signInWithOAuth("google");
    setBusy(null);
    if (!result.error) return;
    // Closing the browser is a choice, not a failure.
    if (result.error instanceof NativeSignInError && result.error.code === "cancelled") return;
    setProblem("Google sign-in did not work. Try again.");
  }

  async function sendReset() {
    setProblem(null);
    setNotice(null);
    const address = email.trim();
    if (!emailPattern.test(address)) {
      setProblem("Enter your email address above, then tap Forgot password.");
      return;
    }
    setBusy("reset");
    const { error } = await supabase.auth.resetPasswordForEmail(
      address,
      links ? { redirectTo: links.resetPasswordUrl } : undefined,
    );
    setBusy(null);
    if (error) setProblem(plainMessage(error, "The reset email could not be sent. Try again."));
    else setNotice("If that email has an ECDcoding account, a link to set a new password is on its way.");
  }

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : "height"}>
      <Stack.Screen options={{ title: registering ? "Register" : "Sign in" }} />
      <ScrollView
        className="flex-1 bg-background"
        keyboardShouldPersistTaps="handled"
        contentInsetAdjustmentBehavior="automatic"
        contentContainerStyle={{
          ...readable,
          paddingHorizontal: space.margin,
          paddingTop: space.inset,
          paddingBottom: insets.bottom + space.pause,
          gap: space.inset,
        }}
      >
        <SegmentedControl
          options={modeOptions}
          value={mode}
          onChange={(next) => {
            setMode(next);
            setProblem(null);
          }}
        />

        <Text className="text-[15px] leading-[20px] text-muted-foreground">
          {registering
            ? "Parents and ECD Managers register on behalf of their kids."
            : "Use the same account as on the ECDcoding website."}
        </Text>

        {registering ? (
          <>
            <Field label="Name" value={firstName} onChangeText={setFirstName} textContentType="givenName" autoComplete="given-name" autoCapitalize="words" />
            <Field label="Surname" value={lastName} onChangeText={setLastName} textContentType="familyName" autoComplete="family-name" autoCapitalize="words" />
            <View className="gap-stack">
              <Text className="font-lexsemi text-[15px] leading-[20px]">I am a</Text>
              <SegmentedControl options={roleOptions} value={role} onChange={setRole} />
            </View>
            <View>
              <Toggle label="I agree to the Privacy Policy" value={agreed} onChange={setAgreed} />
              {links ? (
                <Pressable
                  accessibilityRole="link"
                  onPress={() => void Linking.openURL(links.privacyUrl)}
                  className="min-h-[44px] justify-center active:opacity-60"
                >
                  <Text className="text-[15px] leading-[20px] text-primary">Read the Privacy Policy</Text>
                </Pressable>
              ) : null}
            </View>
          </>
        ) : null}

        <Field
          label="Email"
          value={email}
          onChangeText={setEmail}
          keyboardType="email-address"
          textContentType="emailAddress"
          autoComplete="email"
          autoCapitalize="none"
          autoCorrect={false}
          placeholder="example@gmail.com"
        />
        <Field
          label={registering ? "Create password" : "Password"}
          value={password}
          onChangeText={setPassword}
          secureTextEntry
          textContentType={registering ? "newPassword" : "password"}
          autoComplete={registering ? "new-password" : "current-password"}
          autoCapitalize="none"
          placeholder={registering ? "At least 6 characters" : undefined}
          onSubmitEditing={() => void submitEmail()}
          returnKeyType="go"
        />

        {problem ? (
          <Text accessibilityLiveRegion="polite" className="text-[15px] leading-[20px] text-destructive">
            {problem}
          </Text>
        ) : null}
        {notice ? (
          <Text accessibilityLiveRegion="polite" className="text-[15px] leading-[20px] text-primary">
            {notice}
          </Text>
        ) : null}

        <Button onPress={() => void submitEmail()} disabled={busy !== null} className="min-h-[48px]">
          {busy === "email" ? (registering ? "Creating account…" : "Signing in…") : registering ? "Register" : "Sign in"}
        </Button>

        {registering ? null : (
          <Button variant="ghost" onPress={() => void sendReset()} disabled={busy !== null}>
            {busy === "reset" ? "Sending…" : "Forgot password?"}
          </Button>
        )}

        <GoogleButton onPress={() => void continueWithGoogle()} disabled={busy !== null} />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
