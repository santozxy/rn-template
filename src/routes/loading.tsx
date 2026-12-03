import { animations } from "@/assets";
import { Animation } from "@/components/ui/animation";
import { View } from "@/components/ui/view";
import type { LottieViewProps } from "lottie-react-native";
import { useEffect } from "react";
import { useReducedMotion } from "react-native-reanimated";

type LoadingScreenProps = Pick<LottieViewProps, "onAnimationFinish">;

export function LoadingScreen({ onAnimationFinish }: LoadingScreenProps = {}) {
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    if (reducedMotion) onAnimationFinish?.(false);
  }, [onAnimationFinish, reducedMotion]);

  return (
    <View className="flex-1 items-center justify-center bg-background">
      <Animation
        source={animations.init}
        style={{
          width: "100%",
          maxWidth: 360,
          aspectRatio: 1,
        }}
        autoPlay={!reducedMotion}
        progress={reducedMotion ? 1 : undefined}
        loop={false}
        resizeMode="contain"
        onAnimationFinish={onAnimationFinish}
        onAnimationFailure={(error) => console.error("Animation error:", error)}
      />
    </View>
  );
}
