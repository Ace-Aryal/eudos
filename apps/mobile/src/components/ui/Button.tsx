import { ActivityIndicator, Pressable, Text, type PressableProps } from "react-native";
import { cn } from "@/lib/cn";

type ButtonProps = PressableProps & {
  title: string;
  variant?: "primary" | "ghost";
  loading?: boolean;
  className?: string;
};

const VARIANTS = {
  primary: { container: "bg-primary", text: "text-primary-foreground" },
  ghost: { container: "bg-transparent", text: "text-primary" },
} as const;

export function Button({
  title,
  variant = "primary",
  loading = false,
  disabled,
  className,
  ...props
}: ButtonProps) {
  const styles = VARIANTS[variant];
  return (
    <Pressable
      accessibilityRole="button"
      disabled={disabled || loading}
      className={cn(
        "h-12 flex-row items-center justify-center rounded-xl px-4 active:opacity-80",
        styles.container,
        (disabled || loading) && "opacity-50",
        className,
      )}
      {...props}
    >
      {loading ? (
        <ActivityIndicator />
      ) : (
        <Text className={cn("font-semibold", styles.text)}>{title}</Text>
      )}
    </Pressable>
  );
}
