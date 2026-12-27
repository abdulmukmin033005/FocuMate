
import { memo } from "react";
import { Pressable, Text, View } from "react-native";
import { styles } from "../../styles/styles";

export type Feature = {
  id: number;
  title: string;
  description: string;
  route: string | null;
  badge?: string;
};

type Props = {
  item: Feature;
  onPress: (route: string) => void;
};

function FeatureCard({ item, onPress }: Props) {
  const isInteractive = item.route !== null;

  return (
    <Pressable
      onPress={() => {
        if (item.route) {
          onPress(item.route);
        }
      }}
      disabled={!isInteractive}
      style={({ pressed }) => [
        styles.featureCard,
        isInteractive && styles.featureCardPressable,
        pressed && isInteractive && styles.featureCardPressed,
      ]}
      android_ripple={{ color: "rgba(56, 189, 248, 0.15)" }}
    >
      <View style={styles.cardHeaderRow}>
        <Text style={styles.featureTitle}>
          {item.title}
        </Text>

        {item.badge && (
          <View
            style={[
              styles.badgeContainer,
              !isInteractive && styles.badgeInactive,
            ]}
          >
            <Text
              style={[
                styles.badgeText,
                !isInteractive && styles.badgeTextInactive,
              ]}
            >
              {item.badge}
            </Text>
          </View>
        )}
      </View>

      <Text style={styles.featureText}>
        {item.description}
      </Text>
    </Pressable>
  );
}

export default memo(FeatureCard);
