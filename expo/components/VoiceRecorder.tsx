import type * as AudioModule from "expo-audio";
import { SymbolView } from "expo-symbols";
import { useCallback, useState } from "react";
import { Pressable, View } from "react-native";

import { Button } from "@/components/ui/Button";
import { Text } from "@/components/ui/Text";
import { impact } from "@/lib/haptics";
import { useLanguage } from "@/lib/language";
import { words } from "@/lib/lessons";
import { Recording } from "@/lib/recording";
import { symbolProps } from "@/lib/symbols";
import { useThemeColors } from "@/lib/theme";

const clock = (ms: number) => {
  const seconds = Math.floor(ms / 1000);
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;
};

function Recorder({ audio }: { audio: typeof AudioModule }) {
  const colors = useThemeColors();
  const t = words(useLanguage());
  const recorder = audio.useAudioRecorder(audio.RecordingPresets.HIGH_QUALITY);
  const state = audio.useAudioRecorderState(recorder, 250);
  const [uri, setUri] = useState<string | null>(null);
  const player = audio.useAudioPlayer(uri);
  const [notice, setNotice] = useState<"why" | "off" | null>(null);

  const begin = useCallback(async () => {
    const permission = await audio.requestRecordingPermissionsAsync();
    if (!permission.granted) {
      setNotice("off");
      return;
    }
    setNotice(null);
    setUri(null);
    await audio.setAudioModeAsync({ allowsRecording: true, playsInSilentMode: true });
    await recorder.prepareToRecordAsync();
    recorder.record();
    impact();
  }, [audio, recorder]);

  const press = useCallback(async () => {
    try {
      if (state.isRecording) {
        await recorder.stop();
        await audio.setAudioModeAsync({ allowsRecording: false, playsInSilentMode: true });
        setUri(recorder.uri);
        impact();
        return;
      }
      const permission = await audio.getRecordingPermissionsAsync();
      // The reason comes first; the phone's own question follows Continue.
      if (!permission.granted && permission.canAskAgain) setNotice("why");
      else await begin();
    } catch {
      setNotice("off");
    }
  }, [audio, begin, recorder, state.isRecording]);

  const listen = useCallback(() => {
    void player.seekTo(0).then(() => player.play());
  }, [player]);

  return (
    <View className="gap-item">
      {notice === "why" ? (
        <View className="gap-item rounded-card bg-card p-inset">
          <Text className="text-[15px] leading-[20px]">{t.micWhy}</Text>
          <Button onPress={() => void begin().catch(() => setNotice("off"))}>{t.goOn}</Button>
        </View>
      ) : undefined}
      {notice === "off" ? <Text className="text-center text-[15px] leading-[20px] text-muted-foreground">{t.micOff}</Text> : undefined}
      <View className="flex-row items-center justify-center gap-inset">
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={state.isRecording ? t.stop : t.record}
          onPress={() => void press()}
          className={
            state.isRecording
              ? "h-[64px] w-[64px] items-center justify-center rounded-full bg-destructive active:opacity-80"
              : "h-[64px] w-[64px] items-center justify-center rounded-full bg-primary active:opacity-80"
          }
        >
          <SymbolView
            {...symbolProps(state.isRecording ? "stop.fill" : "mic.fill", { android: state.isRecording ? "stop" : "mic" })}
            size={28}
            tintColor={state.isRecording ? colors.destructiveForeground : colors.primaryForeground}
          />
        </Pressable>
        {state.isRecording ? (
          <Text className="min-w-[120px] text-[17px]" style={{ fontVariant: ["tabular-nums"] }}>
            {t.recording} {clock(state.durationMillis)}
          </Text>
        ) : uri ? (
          <Button variant="tinted" onPress={listen}>
            {t.listen}
          </Button>
        ) : (
          <Text className="text-[17px]">{t.record}</Text>
        )}
      </View>
    </View>
  );
}

/** Records the learner counting aloud and plays it back. The recording stays on the phone. */
export function VoiceRecorder() {
  const t = words(useLanguage());
  if (!Recording) {
    return <Text className="text-center text-[15px] leading-[20px] text-muted-foreground">{t.noRecording}</Text>;
  }
  return <Recorder audio={Recording} />;
}
