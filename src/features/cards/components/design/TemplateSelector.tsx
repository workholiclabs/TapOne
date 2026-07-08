import React from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
} from "react-native";

interface Props {
  selectedTemplate: string;
  onSelect: (template: string) => void;
}

export const TemplateSelector: React.FC<Props> = ({
  selectedTemplate,
  onSelect,
}) => {
  const templates = [
    "Premium",
    "Minimal",
    "Glass",
    "Dark",
  ];

  return (
    <>
      <Text style={styles.title}>
        Templates
      </Text>

      <View style={styles.container}>
        {templates.map((item) => (
          <TouchableOpacity
            key={item}
            style={[
              styles.card,
              selectedTemplate === item &&
                styles.activeCard,
            ]}
            onPress={() => onSelect(item)}
          >
            <View
              style={[
                styles.preview,
                item === "Premium" && {
                  backgroundColor: "#7C3AED",
                },
                item === "Minimal" && {
                  backgroundColor: "#F3F4F6",
                },
                item === "Glass" && {
                  backgroundColor: "#D1FAE5",
                },
                item === "Dark" && {
                  backgroundColor: "#111827",
                },
              ]}
            />

            <Text
              style={[
                styles.text,
                selectedTemplate === item &&
                  styles.activeText,
              ]}
            >
              {item}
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

  card: {
    width: "23%",
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    paddingVertical: 12,
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#E5E7EB",
  },

  activeCard: {
    borderColor: "#7C3AED",
    backgroundColor: "#F5F3FF",
  },

  preview: {
    width: 42,
    height: 28,
    borderRadius: 8,
    marginBottom: 10,
  },

  text: {
    fontSize: 12,
    color: "#6B7280",
  },

  activeText: {
    color: "#7C3AED",
    fontWeight: "700",
  },
});