import React from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import type { RootStackNavProp } from '../../../core/navigation/types';

interface Props {
  navigation: RootStackNavProp<'EditCard'>;
}

export const EditCardHeader: React.FC<Props> = ({ navigation }) => {
  return (
    <View style={styles.header}>
      <TouchableOpacity
        style={styles.backButton}
        onPress={() => navigation.goBack()}
      >
        <Ionicons
          name="arrow-back"
          size={22}
          color="#111827"
        />
      </TouchableOpacity>

      <Text style={styles.title}>
        Edit Card
      </Text>

      <TouchableOpacity>
        <Text style={styles.preview}>
          Preview
        </Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 28,
  },

  backButton: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: "#FFFFFF",

    justifyContent: "center",
    alignItems: "center",

    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowRadius: 10,
    shadowOffset: {
      width: 0,
      height: 4,
    },

    elevation: 3,
  },

  title: {
    fontSize: 22,
    fontWeight: "700",
    color: "#111827",
  },

  preview: {
    fontSize: 15,
    fontWeight: "600",
    color: "#7C3AED",
  },
});