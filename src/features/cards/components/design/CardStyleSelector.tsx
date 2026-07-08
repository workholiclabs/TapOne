import React from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
} from "react-native";

interface Props {
  cardStyle: "rounded" | "square" | "glass";
  onSelect: (style: "rounded" | "square" | "glass") => void;
}

export const CardStyleSelector: React.FC<Props> = ({
  cardStyle,
  onSelect,
}) => {
  const stylesList = ["rounded", "square", "glass"] as const;

  return (
    <>
      <Text style={styles.title}>
        Card Style
      </Text>

      <View style={styles.container}>
        {stylesList.map((style) => (
          <TouchableOpacity
            key={style}
            style={[
              styles.button,
              cardStyle === style && styles.activeButton,
            ]}
            onPress={() => onSelect(style)}
          >
            <Text
              style={[
                styles.buttonText,
                cardStyle === style &&
                  styles.activeButtonText,
              ]}
            >
              {style.charAt(0).toUpperCase() + style.slice(1)}
            </Text>
          </TouchableOpacity>
        ))}
      </View>
    </>
  );
};

const styles = StyleSheet.create({
  title: {
    fontSize: 18,
    fontWeight: "700",
    color: "#111827",
    marginBottom: 16,
  },

  container: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 30,
  },

  button: {
    flex: 1,
    marginHorizontal: 5,
    backgroundColor: "#FFFFFF",
    borderRadius: 14,
    paddingVertical: 14,
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#E5E7EB",
  },

  activeButton: {
    backgroundColor: "#7C3AED",
    borderColor: "#7C3AED",
  },

  buttonText: {
    color: "#6B7280",
    fontWeight: "600",
  },

  activeButtonText: {
    color: "#FFFFFF",
    fontWeight: "700",
  },
});