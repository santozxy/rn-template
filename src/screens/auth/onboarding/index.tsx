import { images } from "@/assets";
import { ScrollableScreen } from "@/components/layout/screens/scrollable";
import { Button } from "@/components/ui/button";
import { Image } from "@/components/ui/image";
import { Text } from "@/components/ui/text";
import { View } from "@/components/ui/view";
import { AuthScreenProps } from "@/routes/types";
import { useState } from "react";

const slides = [
  {
    title: "Bem-vindo(a) ao RN Template",
    description:
      "Entre com sua conta para explorar o aplicativo. Cada usuário tem seu próprio espaço de dados neste aparelho.",
    image: images.onboardingWelcome,
  },
  {
    title: "O que vem no template",
    description:
      "Explore o cadastro de usuários, os formulários com validação e a tela de perfil. Nos ajustes, experimente os temas claro e escuro.",
    image: images.onboardingFeatures,
  },
];

export function Onboarding({ navigation }: AuthScreenProps<"Onboarding">) {
  const [currentSlide, setCurrentSlide] = useState(0);
  const slide = slides[currentSlide];
  const isLastSlide = currentSlide === slides.length - 1;

  return (
    <ScrollableScreen contentSize="form">
      <Text className="text-sm text-secondary">
        Etapa {currentSlide + 1} de {slides.length}
      </Text>
      <Image
        source={slide.image}
        className="aspect-square w-full rounded-3xl bg-primary-light"
        contentFit="contain"
      />
      <View className="gap-2">
        {(["title", "description"] as const).map((field) => (
          <View key={field} className="overflow-hidden">
            {/* Each row takes the height of its tallest slide at the current font size. */}
            <View
              className="w-full flex-row"
              style={{ left: `${currentSlide * -100}%` }}
            >
              {slides.map((page, index) => (
                <Text
                  key={page.title}
                  aria-hidden={index !== currentSlide}
                  accessibilityRole={field === "title" ? "header" : undefined}
                  className={`w-full shrink-0 ${field === "title" ? "font-bold text-2xl text-foreground" : "text-base text-secondary"}`}
                >
                  {page[field]}
                </Text>
              ))}
            </View>
          </View>
        ))}
      </View>
      <View className="mt-6 flex-row items-center justify-center gap-2">
        {slides.map((_, index) => (
          <View
            key={index}
            className={`h-2 w-6 rounded-full ${
              currentSlide === index ? "bg-primary" : "bg-border"
            }`}
          />
        ))}
      </View>

      <View className="mt-6 flex-row gap-3">
        <Button
          className="flex-1"
          variant="outline"
          onPress={() => {
            if (currentSlide === 0) navigation.navigate("Login");
            else setCurrentSlide(currentSlide - 1);
          }}
        >
          {currentSlide === 0 ? "Pular" : "Voltar"}
        </Button>
        <Button
          className="flex-1"
          onPress={() => {
            if (!isLastSlide) {
              setCurrentSlide(currentSlide + 1);
            } else {
              navigation.navigate("Login");
            }
          }}
        >
          {isLastSlide ? "Começar" : "Próximo"}
        </Button>
      </View>
    </ScrollableScreen>
  );
}
