import { Stack, useLocalSearchParams } from "expo-router";
import { useCallback, useMemo, useRef, useState } from "react";
import {
  FlatList,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
  Text as RNText,
  useWindowDimensions,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { SegmentedControl } from "@/components/native";
import { VoiceRecorder } from "@/components/VoiceRecorder";
import { Button } from "@/components/ui/Button";
import { Text } from "@/components/ui/Text";
import { tick } from "@/lib/haptics";
import { useLanguage } from "@/lib/language";
import { READABLE_WIDTH } from "@/lib/layout";
import { gradesIn, vtsSets, words } from "@/lib/lessons";
import { radius, space, useThemeColors } from "@/lib/theme";

type Mode = "on" | "all";
const GAP = space.item;

export default function VerbalTestingSpace() {
  const { grade: gradeId } = useLocalSearchParams<{ grade: string }>();
  const insets = useSafeAreaInsets();
  const colors = useThemeColors();
  const lang = useLanguage();
  const t = words(lang);
  const window = useWindowDimensions();
  const grade = useMemo(() => gradesIn(lang).find((entry) => entry.id === gradeId) ?? gradesIn(lang)[0]!, [lang, gradeId]);
  const sets = useMemo(() => vtsSets(grade), [grade]);

  const [mode, setMode] = useState<Mode>("on");
  const [rangeKey, setRangeKey] = useState(sets.on[0]!.key);
  const [index, setIndex] = useState(0);
  const list = useRef<FlatList<number>>(null);

  const current = mode === "all" ? sets.all : (sets.on.find((set) => set.key === rangeKey) ?? sets.on[0]!);
  const numbers = current.numbers;
  const first = numbers[0]!;
  const last = numbers[numbers.length - 1]!;

  // The card leaves the next one showing at the edge, so the row reads as a carousel.
  const page = Math.min(window.width, READABLE_WIDTH);
  const card = page - space.margin * 2 - 40;
  const step = card + GAP;
  const side = (window.width - card) / 2;
  const height = Math.max(180, Math.min(card, window.height * 0.28));
  const digits = String(last).length;
  const size = Math.min(height * 0.62, (card - space.inset * 2) / (digits * 0.62));

  const modeOptions = useMemo(
    () => [
      { label: t.insideCounting, value: "on" as const },
      { label: t.countAll, value: "all" as const },
    ],
    [t],
  );
  const rangeOptions = useMemo(() => sets.on.map((set) => ({ label: set.label, value: set.key })), [sets]);

  const restart = useCallback(() => {
    setIndex(0);
    list.current?.scrollToOffset({ offset: 0, animated: false });
  }, []);
  const chooseMode = useCallback(
    (next: Mode) => {
      setMode(next);
      restart();
    },
    [restart],
  );
  const chooseRange = useCallback(
    (next: string) => {
      setRangeKey(next);
      restart();
    },
    [restart],
  );

  const onScroll = useCallback(
    (event: NativeSyntheticEvent<NativeScrollEvent>) => {
      const at = Math.max(0, Math.min(numbers.length - 1, Math.round(event.nativeEvent.contentOffset.x / step)));
      setIndex((was) => {
        if (was !== at) tick();
        return at;
      });
    },
    [numbers.length, step],
  );
  const go = useCallback(
    (to: number) => {
      list.current?.scrollToOffset({ offset: to * step, animated: true });
    },
    [step],
  );

  const renderItem = useCallback(
    ({ item }: { item: number }) => (
      <View
        accessible
        accessibilityLabel={String(item)}
        style={{ width: card, height, borderRadius: radius.card }}
        className="items-center justify-center border-hairline border-foreground/15 bg-card"
      >
        <RNText
          style={{
            fontFamily: "Lexend_700Bold",
            fontSize: size,
            lineHeight: size * 1.2,
            letterSpacing: -2,
            color: item % 10 === 0 ? colors.primary : colors.foreground,
            fontVariant: ["tabular-nums"],
          }}
        >
          {item}
        </RNText>
      </View>
    ),
    [card, height, size, colors.primary, colors.foreground],
  );

  return (
    <View className="flex-1 bg-background" style={{ paddingBottom: insets.bottom + space.inset }}>
      <Stack.Screen options={{ title: t.vts }} />
      <View style={{ width: "100%", maxWidth: READABLE_WIDTH, alignSelf: "center" }} className="gap-item px-margin pt-inset">
        <Text className="font-lexsemi text-[15px] text-primary">{grade.name}</Text>
        <SegmentedControl options={modeOptions} value={mode} onChange={chooseMode} />
        {mode === "on" ? <SegmentedControl options={rangeOptions} value={current.key} onChange={chooseRange} /> : null}
        <Text className="pt-stack text-[17px] leading-[24px]">
          {mode === "on" ? t.startAt(first) : t.countEvery(first, last)}
        </Text>
      </View>

      <View className="flex-1 justify-center">
        <FlatList
          ref={list}
          key={`${grade.id}-${mode}-${current.key}`}
          horizontal
          data={numbers}
          keyExtractor={(item) => String(item)}
          renderItem={renderItem}
          showsHorizontalScrollIndicator={false}
          snapToInterval={step}
          decelerationRate="fast"
          onScroll={onScroll}
          scrollEventThrottle={16}
          initialNumToRender={3}
          windowSize={5}
          getItemLayout={(_, at) => ({ length: step, offset: step * at, index: at })}
          accessibilityLabel={t.numbersLabel(first, last)}
          style={{ flexGrow: 0 }}
          contentContainerStyle={{ paddingHorizontal: side, gap: GAP }}
        />
        <Text className="px-margin pt-inset text-center text-[15px] leading-[20px] text-muted-foreground">{t.sayAloud}</Text>
      </View>

      <View style={{ width: "100%", maxWidth: READABLE_WIDTH, alignSelf: "center" }} className="px-margin pb-inset">
        <VoiceRecorder />
      </View>

      <View
        style={{ width: "100%", maxWidth: READABLE_WIDTH, alignSelf: "center" }}
        className="flex-row items-center gap-item px-margin"
      >
        <Button
          variant="tinted"
          className={index === 0 ? "flex-1 opacity-40" : "flex-1"}
          disabled={index === 0}
          onPress={() => go(index - 1)}
        >
          {t.previous}
        </Button>
        <Text className="min-w-[72px] text-center text-[15px] text-muted-foreground" style={{ fontVariant: ["tabular-nums"] }}>
          {t.position(index + 1, numbers.length)}
        </Text>
        <Button
          className={index === numbers.length - 1 ? "flex-1 opacity-40" : "flex-1"}
          disabled={index === numbers.length - 1}
          onPress={() => go(index + 1)}
        >
          {t.next}
        </Button>
      </View>
    </View>
  );
}
