import { MainHeader } from "@/components/layout/main-header";
import { ScrollableScreen } from "@/components/layout/screens/scrollable";
import { Button } from "@/components/ui/button";
import { Text } from "@/components/ui/text";
import { Title } from "@/components/ui/title";
import { View } from "@/components/ui/view";
import { useAuth } from "@/hooks/use-auth";
import { AppScreenProps } from "@/routes/types";
import {
  Bell,
  ChevronRight,
  Lock,
  LogOut,
  Palette,
  TriangleAlert,
} from "lucide-react-native";
import { Container } from "./components/container";
import { ProfileCard } from "./components/profile-card";
import { ThemeSelector } from "./components/theme-selector";
import { ToggleNotification } from "./components/toggle-notification";

export function Settings({ navigation }: AppScreenProps<"Settings">) {
  const { auth, logout } = useAuth();

  if (!auth) return null;

  return (
    <ScrollableScreen
      header={
        <MainHeader
          title="Minha conta"
          description="Gerencie seu perfil e suas preferências."
        />
      }
    >
      <View className="flex-1 gap-6 bg-background">
        <ProfileCard
          name={auth.user.name}
          email={auth.user.email}
          role={auth.user.role}
          avatarUrl={auth.user.avatarUrl}
        />

        <View className="gap-3">
          <Title className="font-semibold">Preferências</Title>
          <View className="overflow-hidden rounded-2xl border border-border bg-surface">
            <Container>
              <View className="h-10 w-10 items-center justify-center rounded-xl bg-warning/10">
                <Bell className="h-5 w-5 text-warning" />
              </View>
              <View className="flex-1 gap-0.5">
                <Text className="font-semibold text-foreground">
                  Notificações
                </Text>
                <Text className="text-sm font-normal text-description">
                  Receba novidades e atualizações
                </Text>
              </View>
              <ToggleNotification />
            </Container>

            <View className="ml-[68px] h-px bg-border" />

            <Container>
              <View className="h-10 w-10 items-center justify-center rounded-xl bg-primary-light">
                <Palette className="h-5 w-5 text-primary" />
              </View>
              <View className="flex-1 gap-0.5">
                <Text className="font-semibold text-foreground">Tema</Text>
                <Text className="text-sm font-normal text-description">
                  Escolha a aparência do aplicativo
                </Text>
              </View>
              <ThemeSelector />
            </Container>
          </View>
        </View>

        <View className="gap-3">
          <Title className="font-semibold">Ajuda e privacidade</Title>
          <View className="overflow-hidden rounded-2xl border border-border bg-surface">
            <Container onPress={() => navigation.navigate("ReportProblems")}>
              <View className="h-10 w-10 items-center justify-center rounded-xl bg-warning/10">
                <TriangleAlert className="h-5 w-5 text-warning" />
              </View>
              <View className="flex-1 gap-0.5">
                <Text className="font-semibold text-foreground">
                  Informar um problema
                </Text>
                <Text className="text-sm font-normal text-description">
                  Envie uma dúvida, sugestão ou relato
                </Text>
              </View>
              <ChevronRight className="h-5 w-5 text-description" />
            </Container>

            <View className="ml-[68px] h-px bg-border" />

            <Container onPress={() => navigation.navigate("PrivacyPolicy")}>
              <View className="h-10 w-10 items-center justify-center rounded-xl bg-success/10">
                <Lock className="h-5 w-5 text-success" />
              </View>
              <View className="flex-1 gap-0.5">
                <Text className="font-semibold text-foreground">
                  Política de privacidade
                </Text>
                <Text className="text-sm font-normal text-description">
                  Saiba como seus dados são tratados
                </Text>
              </View>
              <ChevronRight className="h-5 w-5 text-description" />
            </Container>
          </View>
        </View>

        <Button
          variant="outline"
          className="border-destructive/30"
          accessibilityLabel="Sair da conta"
          onPress={() => void logout()}
        >
          <LogOut className="h-5 w-5 text-destructive" />
          <Text className="font-semibold text-destructive">Sair da conta</Text>
        </Button>
      </View>
    </ScrollableScreen>
  );
}
