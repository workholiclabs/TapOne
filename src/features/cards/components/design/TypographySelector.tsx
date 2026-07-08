import React from "react";
import {
  View,
 Text,
  TouchableOpacity,
  StyleSheet,
} from "react-native";

interface Props {
  selectedFont: string;
  onSelect: (font: string) => void;
}

export const TypographySelector: React.FC<Props> = ({
  selectedFont,
  onSelect,
}) => {

  const fonts = [
    "Inter",
    "Poppins",
    "Montserrat",
  ];

  return (
    <>
      <Text style={styles.title}>
        Typography
      </Text>

      <View style={styles.container}>
        {fonts.map((font) => (

          <TouchableOpacity
            key={font}
            style={[
              styles.button,
              selectedFont === font &&
                styles.activeButton,
            ]}
            onPress={() => onSelect(font)}
          >

            <Text
              style={[
                styles.buttonText,
                selectedFont === font &&
                  styles.activeButtonText,
              ]}
            >
              {font}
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
    marginBottom: 32,
  },

  button: {
    height: 54,

    backgroundColor: "#FFFFFF",

    borderRadius: 16,

    justifyContent: "center",

    paddingHorizontal: 18,

    marginBottom: 12,

    borderWidth: 1,
    borderColor: "#E5E7EB",
  },

  activeButton: {
    backgroundColor: "#F5F3FF",
    borderColor: "#7C3AED",
  },

  buttonText: {
    fontSize: 15,
    color: "#6B7280",
    fontWeight: "600",
  },

  activeButtonText: {
    color: "#7C3AED",
    fontWeight: "700",
  },

});