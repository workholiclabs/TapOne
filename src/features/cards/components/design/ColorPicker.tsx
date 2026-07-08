import React from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
} from "react-native";

interface Props {
  selectedColor: string;
  onSelect: (color: string) => void;
}

export const ColorPicker: React.FC<Props> = ({
  selectedColor,
  onSelect,
}) => {

  const colors = [
    "#7C3AED",
    "#2563EB",
    "#16A34A",
    "#F59E0B",
    "#EF4444",
    "#111827",
  ];

  return (
    <>
      <Text style={styles.title}>
        Theme Colors
      </Text>

      <View style={styles.container}>
        {colors.map((color) => (
          <TouchableOpacity
            key={color}
            activeOpacity={0.8}
            onPress={() => onSelect(color)}
            style={[
              styles.circle,
              {
                backgroundColor: color,
              },
              selectedColor === color &&
                styles.activeCircle,
            ]}
          />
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
    marginBottom: 32,
  },

  circle: {
    width: 42,
    height: 42,
    borderRadius: 21,
  },

  activeCircle: {
    borderWidth: 3,
    borderColor: "#FFFFFF",

    shadowColor: "#000",
    shadowOpacity: 0.15,
    shadowRadius: 8,
    shadowOffset: {
      width: 0,
      height: 4,
    },

    elevation: 6,
  },
});