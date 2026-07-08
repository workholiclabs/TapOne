import React, { useState } from "react";
import {
  SafeAreaView,
  ScrollView,
  StyleSheet,
} from "react-native";

import { EditCardHeader } from "../components/EditCardHeader";
import { EditCardTabs } from "../components/EditCardTabs";

import { InfoTab } from "../components/tabs/InfoTab";
import { DesignTab } from "../components/tabs/DesignTab";
import { LinksTab } from "../components/tabs/LinksTab";
import { SocialTab } from "../components/tabs/SocialTab";
import { MoreTab } from "../components/tabs/MoreTab";

interface EditCardScreenProps {
  navigation: any;
}

export const EditCardScreen: React.FC<EditCardScreenProps> = ({
  navigation,
}) => {
  const [activeTab, setActiveTab] = useState<
    "info" | "design" | "links" | "social" | "more"
  >("info");

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <EditCardHeader navigation={navigation} />

        <EditCardTabs
          activeTab={activeTab}
          setActiveTab={setActiveTab}
        />

        {activeTab === "info" && <InfoTab />}

        {activeTab === "design" && <DesignTab />}

        {activeTab === "links" && <LinksTab />}

        {activeTab === "social" && <SocialTab />}

        {activeTab === "more" && <MoreTab />}
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F8FAFC",
  },

  content: {
    paddingHorizontal: 20,
    paddingTop: 18,
    paddingBottom: 40,
  },
});