import type { TextInputProps } from "react-native";
import { View } from "react-native";

import { Input } from "@/components/ui/Input";
import { Text } from "@/components/ui/Text";
import { useThemeColors } from "@/lib/theme";

/** A labelled text field; the label is also what VoiceOver reads. */
export function Field({ label, ...props }: TextInputProps & { label: string }) {
  const colors = useThemeColors();
  return (
    <View className="gap-stack">
      <Text className="font-lexsemi text-[15px] leading-[20px]">{label}</Text>
      <Input
        accessibilityLabel={label}
        placeholderTextColor={colors.mutedForeground}
        className="min-h-[48px] font-lex text-[17px]"
        {...props}
      />
    </View>
  );
}
