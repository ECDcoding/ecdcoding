import { Stack, useLocalSearchParams } from "expo-router";
import { ScrollView, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Text } from "@/components/ui/Text";
import { readable } from "@/lib/layout";
import { useLanguage } from "@/lib/language";
import { findLesson, type LessonPart, words } from "@/lib/lessons";
import { space } from "@/lib/theme";

function Part({ part, first }: { part: LessonPart; first: boolean }) {
  return (
    <View className={first ? "" : "pt-group"}>
      {part.title ? (
        <Text accessibilityRole="header" className="font-lexsemi text-[22px] leading-[28px]">
          {part.title}
        </Text>
      ) : undefined}
      <Text className={part.title ? "pt-stack text-[17px] leading-[26px]" : "text-[17px] leading-[26px]"}>{part.body}</Text>
      {part.parts?.map((inner) => (
        <View key={inner.title} className="mt-inset rounded-card bg-card p-inset">
          <Text className="font-lexsemi text-[15px] leading-[20px] text-primary">{inner.title}</Text>
          <Text className="pt-stack text-[17px] leading-[26px]">{inner.body}</Text>
        </View>
      ))}
    </View>
  );
}

export default function LessonScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const insets = useSafeAreaInsets();
  const lang = useLanguage();
  const lesson = findLesson(id, lang);

  if (!lesson) {
    return (
      <View className="flex-1 bg-background px-margin pt-group">
        <Stack.Screen options={{ title: words(lang).lesson }} />
        <Text className="text-[17px] leading-[26px]">{words(lang).missing}</Text>
      </View>
    );
  }

  return (
    <ScrollView
      className="flex-1 bg-background"
      contentInsetAdjustmentBehavior="automatic"
      contentContainerStyle={{
        ...readable,
        paddingHorizontal: space.margin,
        paddingTop: space.inset,
        paddingBottom: insets.bottom + space.pause,
      }}
    >
      <Stack.Screen options={{ title: lesson.title }} />
      <Text className="pb-group font-lexsemi text-[15px] text-primary">{lesson.group}</Text>
      {lesson.parts.map((part, index) => (
        <Part key={part.title || index} part={part} first={index === 0} />
      ))}
    </ScrollView>
  );
}
