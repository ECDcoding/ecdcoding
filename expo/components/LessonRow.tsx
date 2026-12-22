import { Link } from "expo-router";
import { SymbolView } from "expo-symbols";
import { Pressable, View } from "react-native";

import { Text } from "@/components/ui/Text";
import type { Lesson } from "@/lib/lessons";
import { symbolProps } from "@/lib/symbols";
import { useThemeColors } from "@/lib/theme";

/** One lesson in a list: its mark, its name, what is inside. The whole row opens it. */
export function LessonRow({ lesson, last }: { lesson: Lesson; last: boolean }) {
  const colors = useThemeColors();
  return (
    <Link
      href={
        lesson.vtsGrade
          ? { pathname: "/vts/[grade]", params: { grade: lesson.vtsGrade } }
          : { pathname: "/lesson/[id]", params: { id: lesson.id } }
      }
      asChild
    >
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${lesson.title}. ${lesson.inside}`}
        className="min-h-[68px] flex-row items-center gap-item px-margin active:bg-secondary"
      >
        <View className="h-[44px] w-[44px] items-center justify-center rounded-control bg-secondary">
          <SymbolView {...symbolProps(lesson.symbol, { android: lesson.android })} size={22} tintColor={colors.primary} />
        </View>
        <View className={last ? "flex-1 flex-row items-center py-item" : "flex-1 flex-row items-center border-b-hairline border-border py-item"}>
          <View className="flex-1">
            <Text className="font-lexsemi text-[17px] leading-[22px]">{lesson.title}</Text>
            <Text className="text-[15px] leading-[20px] text-muted-foreground">{lesson.inside}</Text>
          </View>
          <SymbolView {...symbolProps("chevron.right")} size={18} tintColor={colors.mutedForeground} />
        </View>
      </Pressable>
    </Link>
  );
}
