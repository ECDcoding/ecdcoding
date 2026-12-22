import AsyncStorage from "@react-native-async-storage/async-storage";
import { router } from "expo-router";
import { useCallback, useEffect, useMemo, useState } from "react";
import { FlatList, ScrollView, Text as RNText, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { LessonRow } from "@/components/LessonRow";
import { HeaderActions, SegmentedControl } from "@/components/native";
import { Text } from "@/components/ui/Text";
import { readable } from "@/lib/layout";
import { fluencyLessons, type Grade, type GradeId, gradeLessons, grades } from "@/lib/lessons";
import { braceOrange, radius, space, useThemeColors } from "@/lib/theme";

const GRADE_KEY = "ecdcoding.grade";
const TILE = 56;
const gradeOptions = grades.map((grade) => ({ label: grade.name, value: grade.id }));
// The longest range still sits whole on one line of a narrow phone.
const rangeSize: Record<GradeId, number> = { r: 64, "1": 56, "2": 52, "3": 42 };

function NumberRow({ grade }: { grade: Grade }) {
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
      accessibilityLabel={`Numbers ${grade.from} to ${grade.to} to count along`}
      getItemLayout={(_, index) => ({ length: TILE + space.stack, offset: (TILE + space.stack) * index, index })}
      contentContainerStyle={{ paddingHorizontal: space.margin, gap: space.stack }}
    />
  );
}

export default function LessonsScreen() {
  const insets = useSafeAreaInsets();
  const colors = useThemeColors();
  const [gradeId, setGradeId] = useState<GradeId>("r");

  useEffect(() => {
    void AsyncStorage.getItem(GRADE_KEY).then((saved) => {
      if (grades.some((grade) => grade.id === saved)) setGradeId(saved as GradeId);
    });
  }, []);

  const chooseGrade = useCallback((next: GradeId) => {
    setGradeId(next);
    void AsyncStorage.setItem(GRADE_KEY, next);
  }, []);

  const grade = grades.find((entry) => entry.id === gradeId) ?? grades[0]!;
  const lessons = gradeLessons(grade);
  const size = rangeSize[grade.id];

  return (
    <ScrollView
      className="flex-1 bg-background"
      contentInsetAdjustmentBehavior="automatic"
      contentContainerStyle={{ ...readable, paddingTop: space.stack, paddingBottom: insets.bottom + space.pause }}
    >
      <HeaderActions actions={[{ icon: "person.circle", label: "Account", onPress: () => router.push("/account") }]} tint={colors.primary} />
      <View className="px-margin">
        <SegmentedControl options={gradeOptions} value={gradeId} onChange={chooseGrade} />
      </View>

      <View className="px-margin pt-group">
        <Text className="font-lexsemi text-[15px] text-primary">{grade.name} {grade.counts}</Text>
        <RNText
          accessibilityLabel={`${grade.range.replace("–", "to")}`}
          style={{ fontFamily: "Lexend_700Bold", fontSize: size, lineHeight: size * 1.2, color: colors.foreground, letterSpacing: -1 }}
        >
          <RNText style={{ color: braceOrange }}>{"{ "}</RNText>
          {grade.range}
          <RNText style={{ color: braceOrange }}>{" }"}</RNText>
        </RNText>
        <Text className="text-[15px] leading-[20px] text-muted-foreground">{grade.explores}</Text>
      </View>

      <View className="pt-inset">
        <NumberRow grade={grade} />
      </View>

      <Text accessibilityRole="header" className="px-margin pb-stack pt-pause font-lexsemi text-[22px] leading-[28px]">
        Learning the Basics
      </Text>
      {lessons.map((lesson, index) => (
        <LessonRow key={lesson.id} lesson={lesson} last={index === lessons.length - 1} />
      ))}

      <Text accessibilityRole="header" className="px-margin pb-stack pt-group font-lexsemi text-[22px] leading-[28px]">
        Procedural Fluency
      </Text>
      {fluencyLessons.map((lesson, index) => (
        <LessonRow key={lesson.id} lesson={lesson} last={index === fluencyLessons.length - 1} />
      ))}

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
