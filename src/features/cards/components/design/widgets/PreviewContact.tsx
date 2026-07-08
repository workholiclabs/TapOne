import React from "react";
import {
  View,
  Text,
  StyleSheet,
} from "react-native";

import { Ionicons } from "@expo/vector-icons";

interface Props {
  phone: string;
  email: string;
}

export const PreviewContact = ({
  phone,
  email,
}: Props) => {
  return (
    <View style={styles.container}>

      <View style={styles.row}>
        <Ionicons
          name="call-outline"
          size={18}
          color="#7C3AED"
        />

        <Text style={styles.text}>
          {phone}
        </Text>
      </View>

      <View style={styles.row}>
        <Ionicons
          name="mail-outline"
          size={18}
          color="#7C3AED"
        />

        <Text style={styles.text}>
          {email}
        </Text>
      </View>

    </View>
  );
};

const styles = StyleSheet.create({

  container: {
    paddingHorizontal: 24,
    paddingVertical: 22,
  },

  row: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 14,
  },

  text: {
    marginLeft: 14,
    color: "#374151",
    fontSize: 15,
    fontWeight: "500",
  },

});