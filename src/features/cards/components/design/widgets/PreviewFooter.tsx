import React from "react";
import {
  View,
  Text,
  StyleSheet,
} from "react-native";

import QRCode from "react-native-qrcode-svg";

interface Props {
  value: string;
}

export const PreviewFooter = ({
  value,
}: Props) => {
  return (
    <View style={styles.container}>

      <QRCode
        value={value}
        size={72}
      />

      <View style={styles.right}>

        <Text style={styles.title}>
          TapOne
        </Text>

        <Text style={styles.subtitle}>
          NFC Ready
        </Text>

      </View>

    </View>
  );
};

const styles = StyleSheet.create({

  container: {
    borderTopWidth: 1,
    borderTopColor: "#F3F4F6",

    flexDirection: "row",

    alignItems: "center",

    justifyContent: "space-between",

    padding: 22,
  },

  right: {
    alignItems: "flex-end",
  },

  title: {
    fontSize: 18,
    fontWeight: "700",
    color: "#111827",
  },

  subtitle: {
    marginTop: 6,
    fontSize: 13,
    color: "#6B7280",
  },

});