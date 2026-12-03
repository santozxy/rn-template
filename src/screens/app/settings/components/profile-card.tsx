import { images } from "@/assets";
import { Badge } from "@/components/ui/badge";
import { Image } from "@/components/ui/image";
import { Text } from "@/components/ui/text";
import { View } from "@/components/ui/view";
import type { UserRole } from "@/domains/auth/types";
import { useTheme } from "@/hooks/use-theme";
import { LinearGradient } from "expo-linear-gradient";
import { useState } from "react";

interface ProfileCardProps {
  name: string;
  email: string;
  role: UserRole;
  avatarUrl?: string | null;
}

export function ProfileCard({
  name,
  email,
  role,
  avatarUrl,
}: ProfileCardProps) {
  const { colors } = useTheme();
  const [failedAvatarUrl, setFailedAvatarUrl] = useState<string | null>(null);
  const profilePhotoUrl =
    avatarUrl && avatarUrl !== failedAvatarUrl ? avatarUrl : null;

  return (
    <View className="overflow-hidden rounded-3xl border border-border bg-surface">
      <LinearGradient
        colors={[colors.primaryLight, colors.surface]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={{ padding: 20 }}
      >
        <View className="flex-row items-center gap-4 bg-transparent">
          <View className="h-[76px] w-[76px] overflow-hidden rounded-full border-4 border-white/80 bg-black">
            <Image
              source={profilePhotoUrl ? { uri: profilePhotoUrl } : images.logo}
              className="h-full w-full"
              contentFit="cover"
              accessibilityLabel={
                profilePhotoUrl ? `Foto de perfil de ${name}` : "Logo do app"
              }
              onError={() => {
                if (avatarUrl) setFailedAvatarUrl(avatarUrl);
              }}
            />
          </View>

          <View className="min-w-0 flex-1 gap-1 bg-transparent">
            <Text
              className="font-bold text-xl text-foreground"
              numberOfLines={2}
              selectable
            >
              {name}
            </Text>
            <Text
              className="text-sm font-normal text-description"
              numberOfLines={1}
              selectable
            >
              {email}
            </Text>
            <View className="mt-1 flex-row bg-transparent">
              <Badge
                text={role === "admin" ? "Administrador" : "Membro"}
                variant={role === "admin" ? "info" : "outline"}
              />
            </View>
          </View>
        </View>
      </LinearGradient>
    </View>
  );
}
