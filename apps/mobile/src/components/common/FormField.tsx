import type { ReactNode } from "react";
import { View } from "react-native";
import { Label } from "@/components/ui/label";
import { Text } from "@/components/ui/text";

type FormFieldProps = {
  label: string;
  nativeID: string;
  error?: string;
  children: ReactNode;
};

/** Label + control + error message. Pass the same `nativeID` to the input's `aria-labelledby`. */
export function FormField({ label, nativeID, error, children }: FormFieldProps) {
  return (
    <View className="gap-1.5">
      <Label nativeID={nativeID}>{label}</Label>
      {children}
      {error ? <Text className="text-sm text-destructive">{error}</Text> : null}
    </View>
  );
}
