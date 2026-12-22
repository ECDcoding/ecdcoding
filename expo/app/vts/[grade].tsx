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
import { gradesIn, vtsLetters, vtsSets, words } from "@/lib/lessons";
import { radius, space, useThemeColors } from "@/lib/theme";

type Category = "numeracy" | "literacy";
type Mode = "on" | "all";
type Letters = "vowels" | "alphabet";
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

  const [category, setCategory] = useState<Category>("numeracy");
  const [letters, setLetters] = useState<Letters>("vowels");
  const [mode, setMode] = useState<Mode>("on");
  const [rangeKey, setRangeKey] = useState(sets.on[0]!.key);
  const [index, setIndex] = useState(0);
  const list = useRef<FlatList<string>>(null);

  const current = mode === "all" ? sets.all : (sets.on.find((set) => set.key === rangeKey) ?? sets.on[0]!);
  const literacy = category === "literacy";
  const first = current.numbers[0]!;
  const last = current.numbers[current.numbers.length - 1]!;
  // One card per thing to say: a number, or a letter with its small form beside it.
  const numbers = useMemo(
    () => (literacy ? vtsLetters[letters] : current.numbers.map(String)),
    [literacy, letters, current],
  );

  // The card leaves the next one showing at the edge, so the row reads as a carousel.
  const page = Math.min(window.width, READABLE_WIDTH);
  const card = page - space.margin * 2 - 40;
  const step = card + GAP;
  const side = (window.width - card) / 2;
  const height = Math.max(180, Math.min(card, window.height * 0.28));
  // A letter card holds the capital, a clear space, then the smaller small letter.
  const digits = literacy ? 2.6 : String(last).length;
  const size = Math.min(height * 0.62, (card - space.inset * 2) / (digits * 0.62));

  // With one Counting On range, each choice has its own range right under it, so no range sits under the wrong word.
  const oneRange = sets.on.length === 1;
  const modeOptions = useMemo(
    () => [
      { label: t.insideCounting, value: "on" as const },
      { label: t.countAll, value: "all" as const },
    ],
    [t],
  );
  const categoryOptions = useMemo(
    () => [
      { label: t.numeracy, value: "numeracy" as const },
      { label: t.literacy, value: "literacy" as const },
    ],
    [t],
  );
  const letterOptions = useMemo(
    () => [
      { label: t.vowels, value: "vowels" as const },
      { label: t.alphabet, value: "alphabet" as const },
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
  const chooseCategory = useCallback(
    (next: Category) => {
      setCategory(next);
      restart();
    },
    [restart],
  );
  const chooseLetters = useCallback(
    (next: Letters) => {
      setLetters(next);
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
    ({ item }: { item: string }) => (
      <View
        accessible
        accessibilityLabel={item}
        style={{ width: card, height, borderRadius: radius.card }}
        className="items-center justify-center border-hairline border-foreground/15 bg-card"
      >
        {literacy && item === item.toLowerCase() ? (
          <RNText style={{ fontFamily: "Lexend_700Bold", fontSize: size, lineHeight: size * 1.2, color: colors.foreground }}>
            {item}
          </RNText>
        ) : literacy ? (
          <View style={{ flexDirection: "row", alignItems: "baseline", gap: size * 0.45 }}>
            <RNText style={{ fontFamily: "Lexend_700Bold", fontSize: size, lineHeight: size * 1.2, color: colors.foreground }}>
              {item}
            </RNText>
            <RNText
              style={{ fontFamily: "Lexend_700Bold", fontSize: size * 0.6, lineHeight: size * 1.2, color: colors.primary }}
            >
              {item.toLowerCase()}
            </RNText>
          </View>
        ) : (
          <RNText
            style={{
              fontFamily: "Lexend_700Bold",
              fontSize: size,
              lineHeight: size * 1.2,
              letterSpacing: -2,
              color: Number(item) % 10 === 0 ? colors.primary : colors.foreground,
              fontVariant: ["tabular-nums"],
            }}
          >
            {item}
          </RNText>
        )}
      </View>
    ),
    [card, height, size, literacy, colors.primary, colors.foreground],
  );

  return (
    <View className="flex-1 bg-background" style={{ paddingBottom: insets.bottom + space.inset }}>
      <Stack.Screen options={{ title: t.vts }} />
      <View style={{ width: "100%", maxWidth: READABLE_WIDTH, alignSelf: "center" }} className="gap-item px-margin pt-inset">
        <Text className="font-lexsemi text-[15px] text-primary">{grade.name}</Text>
        <SegmentedControl options={categoryOptions} value={category} onChange={chooseCategory} />
        {literacy ? (
          <SegmentedControl options={letterOptions} value={letters} onChange={chooseLetters} />
        ) : (
          <View>
            <SegmentedControl options={modeOptions} value={mode} onChange={chooseMode} />
            {oneRange ? (
              <View className="flex-row pt-stack">
                {[
                  { key: "on" as const, label: sets.on[0]!.label },
                  { key: "all" as const, label: sets.all.label },
                ].map((entry) => (
                  <Text
                    key={entry.key}
                    className={
                      mode === entry.key
                        ? "flex-1 text-center font-lexsemi text-[15px] text-primary"
                        : "flex-1 text-center text-[15px] text-muted-foreground"
                    }
                    style={{ fontVariant: ["tabular-nums"] }}
                  >
                    {entry.label}
                  </Text>
                ))}
              </View>
            ) : null}
          </View>
        )}
        {!literacy && mode === "on" && !oneRange ? (
          <SegmentedControl options={rangeOptions} value={current.key} onChange={chooseRange} />
        ) : null}
        <Text className="pt-stack text-[17px] leading-[24px]">
          {literacy
            ? letters === "vowels"
              ? t.sayVowels
              : t.sayAlphabet
            : mode === "on"
              ? t.startAt(first)
              : t.countEvery(first, last)}
        </Text>
      </View>

      <View className="flex-1 justify-center">
        <FlatList
          ref={list}
          key={literacy ? `letters-${letters}` : `${grade.id}-${mode}-${current.key}`}
          horizontal
          data={numbers}
          keyExtractor={(item) => item}
          renderItem={renderItem}
          showsHorizontalScrollIndicator={false}
          snapToInterval={step}
          decelerationRate="fast"
          onScroll={onScroll}
          scrollEventThrottle={16}
          initialNumToRender={3}
          windowSize={5}
          getItemLayout={(_, at) => ({ length: step, offset: step * at, index: at })}
          accessibilityLabel={literacy ? t.lettersLabel : t.numbersLabel(first, last)}
          style={{ flexGrow: 0 }}
          contentContainerStyle={{ paddingHorizontal: side, gap: GAP }}
        />
        <Text className="px-margin pt-inset text-center text-[15px] leading-[20px] text-muted-foreground">
          {literacy ? t.sayLetter : t.sayAloud}
        </Text>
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
