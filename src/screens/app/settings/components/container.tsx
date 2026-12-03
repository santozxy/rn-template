import React from "react";
import { Pressable } from "react-native";

interface ContainerProps {
  children: React.ReactNode;
  onPress?: () => void;
}

export function Container({ children, onPress }: ContainerProps) {
  return (
    <Pressable
      accessibilityRole={onPress ? "button" : undefined}
      className="min-h-16 flex-row items-center gap-3 px-4 py-3 active:bg-surface-muted"
      onPress={onPress}
    >
      {children}
    </Pressable>
  );
}
