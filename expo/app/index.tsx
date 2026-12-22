import AsyncStorage from "@react-native-async-storage/async-storage";
import { router, Stack } from "expo-router";
import { useCallback, useEffect, useMemo, useState } from "react";
import { FlatList, ScrollView, Text as RNText, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { LessonRow } from "@/components/LessonRow";
import { HeaderActions, SegmentedControl } from "@/components/native";
import { Text } from "@/components/ui/Text";
import { readable } from "@/lib/layout";
import { setLanguage, useLanguage } from "@/lib/language";
import { type Grade, type GradeId, gradeIds, gradeLessons, gradesIn, languages, words } from "@/lib/lessons";
import { braceOrange, radius, space, useThemeColors } from "@/lib/theme";

const GRADE_KEY = "ecdcoding.grade";
const TILE = 56;
// The longest range still sits whole on one line of a narrow phone.
const rangeSize: Record<GradeId, number> = { r: 64, "1": 56, "2": 52, "3": 42 };

function NumberRow({ grade, label }: { grade: Grade; label: string }) {
  const numbers = useMemo(
    () => Array.from({ length: grade.to - grade.from + 1 }, (_, index) => grade.from + index),
    [grade],
  );
  const renderItem = useCallback(
    ({ item }: { item: number }) => {
      const next = item > grade.countsTo;
      return (
        <View
          style={{ width: TILE, height: TILE, borderRadius: radius.control }}
          className={
            next
              ? "items-center justify-center bg-secondary/60"
              : "items-center justify-center border-hairline border-foreground/15 bg-card"
          }
        >
          {/* Round numbers are the place-value landmarks, so they take the lime. */}
          <Text
            className={
              next
                ? "font-lexsemi text-[17px] text-muted-foreground"
                : item % 10 === 0
                  ? "font-lexbold text-[20px] text-primary"
                  : "font-lexsemi text-[20px]"
            }
          >
            {item}
          </Text>
        </View>
      );
    },
    [grade.countsTo],
  );
  return (
    <FlatList
      key={grade.id}
      horizontal
      data={numbers}
      keyExtractor={(item) => String(item)}
      renderItem={renderItem}
      showsHorizontalScrollIndicator={false}
      accessibilityLabel={label}
      getItemLayout={(_, index) => ({ length: TILE + space.stack, offset: (TILE + space.stack) * index, index })}
      contentContainerStyle={{ paddingHorizontal: space.margin, gap: space.stack }}
    />
  );
}

export default function LessonsScreen() {
  const insets = useSafeAreaInsets();
  const colors = useThemeColors();
  const lang = useLanguage();
  const t = words(lang);
  const grades = useMemo(() => gradesIn(lang), [lang]);
  const gradeOptions = useMemo(() => grades.map((entry) => ({ label: entry.name, value: entry.id })), [grades]);
  const [gradeId, setGradeId] = useState<GradeId>("r");

  useEffect(() => {
    void AsyncStorage.getItem(GRADE_KEY).then((saved) => {
      if (gradeIds.some((id) => id === saved)) setGradeId(saved as GradeId);
    });
  }, []);

  const chooseGrade = useCallback((next: GradeId) => {
    setGradeId(next);
    void AsyncStorage.setItem(GRADE_KEY, next);
  }, []);

  const grade = grades.find((entry) => entry.id === gradeId) ?? grades[0]!;
  const lessons = gradeLessons(grade, lang);
  const size = rangeSize[grade.id];

  return (
    <ScrollView
      className="flex-1 bg-background"
      contentInsetAdjustmentBehavior="automatic"
      contentContainerStyle={{ ...readable, paddingTop: space.stack, paddingBottom: insets.bottom + space.pause }}
    >
      <Stack.Screen options={{ title: t.lessons }} />
      <HeaderActions actions={[{ icon: "person.circle", label: t.account, onPress: () => router.push("/account") }]} tint={colors.primary} />
      <View className="px-margin">
        <SegmentedControl options={gradeOptions} value={gradeId} onChange={chooseGrade} />
      </View>

      <View className="px-margin pt-group">
        <Text className="font-lexsemi text-[15px] text-primary">{grade.name} {grade.counts}</Text>
        <RNText
          accessibilityLabel={`${grade.range.replace("–", t.rangeWord)}`}
          style={{ fontFamily: "Lexend_700Bold", fontSize: size, lineHeight: size * 1.2, color: colors.foreground, letterSpacing: -1 }}
        >
          <RNText style={{ color: braceOrange }}>{"{ "}</RNText>
          {grade.range}
          <RNText style={{ color: braceOrange }}>{" }"}</RNText>
        </RNText>
        <Text className="text-[15px] leading-[20px] text-muted-foreground">{grade.explores}</Text>
      </View>

      <View className="pt-inset">
        <NumberRow grade={grade} label={t.numbersLabel(grade.from, grade.to)} />
      </View>

      <Text accessibilityRole="header" className="px-margin pb-stack pt-pause font-lexsemi text-[22px] leading-[28px]">
        {t.basics}
      </Text>
      {lessons.map((lesson, index) => (
        <LessonRow key={lesson.id} lesson={lesson} last={index === lessons.length - 1} />
      ))}

      <View className="px-margin pt-pause">
        <Text accessibilityRole="header" className="pb-stack font-lexsemi text-[15px] text-muted-foreground">
          {t.language}
        </Text>
        <SegmentedControl options={languages} value={lang} onChange={setLanguage} />
      </View>

      <View className="items-center px-margin pt-pause">
        <RNText style={{ fontFamily: "Lexend_700Bold", fontSize: 22, lineHeight: 28, color: colors.foreground, letterSpacing: -0.4 }}>
          <RNText style={{ color: braceOrange }}>{"{ "}</RNText>
          ECDcoding
          <RNText style={{ color: braceOrange }}>{" }"}</RNText>
        </RNText>
      </View>
    </ScrollView>
  );
}
