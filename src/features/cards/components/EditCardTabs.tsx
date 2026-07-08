import React from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
} from "react-native";

interface Props {
  activeTab: string;
  setActiveTab: (tab: any) => void;
}

export const EditCardTabs: React.FC<Props> = ({
  activeTab,
  setActiveTab,
}) => {
  const tabs = [
    "info",
    "design",
    "links",
    "social",
    "more",
  ];

  return (
    <View style={styles.container}>
      {tabs.map((tab) => (
        <TouchableOpacity
          key={tab}
          onPress={() => setActiveTab(tab)}
        >
          <Text
            style={[
              styles.text,
              activeTab === tab && styles.active,
            ]}
          >
            {tab.charAt(0).toUpperCase() + tab.slice(1)}
          </Text>
        </TouchableOpacity>
      ))}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    justifyContent: "space-between",

    borderBottomWidth: 1,
    borderBottomColor: "#ECECEC",

    paddingBottom: 12,
    marginBottom: 30,
  },

  text: {
    color: "#9CA3AF",
    fontSize: 14,
    fontWeight: "500",
  },

  active: {
    color: "#7C3AED",
    fontWeight: "700",
  },
});