import { Text, TextInput, View, type TextInputProps } from "react-native";
import { cn } from "@/lib/cn";

type TextFieldProps = TextInputProps & {
  label: string;
  error?: string;
};

export function TextField({ label, error, className, ...props }: TextFieldProps) {
  return (
    <View className="gap-1">
      <Text className="text-sm font-medium text-foreground">{label}</Text>
      <TextInput
        className={cn(
          "h-12 rounded-xl border bg-surface px-3 text-foreground",
          error ? "border-danger" : "border-border",
          className,
        )}
        placeholderTextColor="#94A3B8"
        {...props}
      />
      {error ? <Text className="text-xs text-danger">{error}</Text> : null}
    </View>
  );
}
