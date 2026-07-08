import React from "react";
import { View, Text, Image, StyleSheet } from "react-native";
import { LinearGradient } from "expo-linear-gradient";

import ProfileImage from "../../../../../assets/images/profile.png";

interface Props {
  name: string;
  designation: string;
  company: string;
}

export const PreviewHeader = ({
  name,
  designation,
  company,
}: Props) => {
  return (
    <LinearGradient
      colors={["#7C3AED", "#5B21B6"]}
      style={styles.container}
    >
      <Image
        source={ProfileImage}
        style={styles.image}
      />

      <Text style={styles.name}>{name}</Text>

      <Text style={styles.role}>
        {designation}
      </Text>

      <Text style={styles.company}>
        {company}
      </Text>
    </LinearGradient>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: "center",
    paddingVertical: 28,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
  },

  image: {
    width: 82,
    height: 82,
    borderRadius: 41,
    borderWidth: 3,
    borderColor: "#FFF",
  },

  name: {
    marginTop: 14,
    color: "#FFF",
    fontSize: 22,
    fontWeight: "700",
  },

  role: {
    marginTop: 4,
    color: "#E9D5FF",
    fontSize: 14,
  },

  company: {
    marginTop: 2,
    color: "#DDD6FE",
    fontSize: 13,
  },
});