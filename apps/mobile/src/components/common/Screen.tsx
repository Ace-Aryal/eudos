import type { ReactNode } from "react";
import { SafeAreaView } from "react-native-safe-area-context";
import { cn } from "@/lib/utils";

export function Screen({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <SafeAreaView edges={["top"]} className={cn("flex-1 bg-background px-4", className)}>
      {children}
    </SafeAreaView>
  );
}
