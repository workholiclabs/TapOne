import React, { useState } from "react";

import {
  SafeAreaView,
  ScrollView,
  StyleSheet,
  View,
  Text,
  TouchableOpacity,
  TextInput,
  Image,
} from "react-native";

import { Ionicons } from "@expo/vector-icons";

import ProfileImage from "../../../assets/images/profile.png";

interface EditCardScreenProps {
  navigation: any;
}

export const EditCardScreen: React.FC<EditCardScreenProps> = ({
  navigation,
}) => {
const [activeTab, setActiveTab] = useState<
  "info" | "design" | "links" | "social" | "more"
>("design");
  return (

    <SafeAreaView style={styles.container}>

      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
      {/* ================= HEADER ================= */}

<View style={styles.header}>

  <TouchableOpacity
    style={styles.backButton}
    activeOpacity={0.8}
    onPress={() => navigation.goBack()}
  >
    <Ionicons
      name="arrow-back"
      size={22}
      color="#111827"
    />
  </TouchableOpacity>

  <Text style={styles.headerTitle}>
    Edit Card
  </Text>

  <TouchableOpacity
    activeOpacity={0.8}
  >
    <Text style={styles.previewText}>
      Preview
    </Text>
  </TouchableOpacity>

</View>
{/* ================= TABS ================= */}

<View style={styles.tabsContainer}>

  <TouchableOpacity
    style={styles.tabItem}
    onPress={() => setActiveTab("info")}
  >
    <Text
      style={[
        styles.tabText,
        activeTab === "info" && styles.activeTabText,
      ]}
    >
      Info
    </Text>
  </TouchableOpacity>

  <TouchableOpacity
    style={styles.tabItem}
    onPress={() => setActiveTab("design")}
  >
    <Text
      style={[
        styles.tabText,
        activeTab === "design" && styles.activeTabText,
      ]}
    >
      Design
    </Text>
  </TouchableOpacity>

  <TouchableOpacity
    style={styles.tabItem}
    onPress={() => setActiveTab("links")}
  >
    <Text
      style={[
        styles.tabText,
        activeTab === "links" && styles.activeTabText,
      ]}
    >
      Links
    </Text>
  </TouchableOpacity>

  <TouchableOpacity
    style={styles.tabItem}
    onPress={() => setActiveTab("social")}
  >
    <Text
      style={[
        styles.tabText,
        activeTab === "social" && styles.activeTabText,
      ]}
    >
      Social
    </Text>
  </TouchableOpacity>

  <TouchableOpacity
    style={styles.tabItem}
    onPress={() => setActiveTab("more")}
  >
    <Text
      style={[
        styles.tabText,
        activeTab === "more" && styles.activeTabText,
      ]}
    >
      More
    </Text>
  </TouchableOpacity>

</View>

{/* ================= PROFILE ================= */}

<View style={styles.profileSection}>

  <View style={styles.profileWrapper}>

    <Image
      source={ProfileImage}
      style={styles.profileImage}
    />

    <TouchableOpacity
      style={styles.cameraButton}
      activeOpacity={0.8}
    >
      <Ionicons
        name="camera"
        size={16}
        color="#FFFFFF"
      />
    </TouchableOpacity>

  </View>

  <Text style={styles.profileName}>
    Arjun Mehta
  </Text>

  <Text style={styles.profileRole}>
    Product Designer • TapOne
  </Text>

</View>
{/* ================= INFO FORM ================= */}

<View style={styles.formContainer}>

  <View style={styles.inputGroup}>
    <Text style={styles.inputLabel}>Full Name</Text>
    <TextInput
      style={styles.input}
      value="Arjun Mehta"
      placeholder="Enter full name"
      placeholderTextColor="#9CA3AF"
    />
  </View>

  <View style={styles.inputGroup}>
    <Text style={styles.inputLabel}>Designation</Text>
    <TextInput
      style={styles.input}
      value="Product Designer"
      placeholder="Enter designation"
      placeholderTextColor="#9CA3AF"
    />
  </View>

  <View style={styles.inputGroup}>
    <Text style={styles.inputLabel}>Company</Text>
    <TextInput
      style={styles.input}
      value="TapOne Technologies"
      placeholder="Enter company"
      placeholderTextColor="#9CA3AF"
    />
  </View>

  <View style={styles.inputGroup}>
    <Text style={styles.inputLabel}>Phone</Text>
    <TextInput
      style={styles.input}
      value="+91 9876543210"
      keyboardType="phone-pad"
      placeholder="Enter phone number"
      placeholderTextColor="#9CA3AF"
    />
  </View>

  <View style={styles.inputGroup}>
    <Text style={styles.inputLabel}>Email</Text>
    <TextInput
      style={styles.input}
      value="arjun@tapone.app"
      keyboardType="email-address"
      autoCapitalize="none"
      placeholder="Enter email"
      placeholderTextColor="#9CA3AF"
    />
  </View>

</View>
{/* ================= ACTION BUTTONS ================= */}

<View style={styles.actionContainer}>

  <TouchableOpacity
    style={styles.saveButton}
    activeOpacity={0.85}
    onPress={() => {}}
  >
    <Ionicons
      name="checkmark-circle"
      size={20}
      color="#FFFFFF"
    />

    <Text style={styles.saveButtonText}>
      Save Changes
    </Text>

  </TouchableOpacity>

  <TouchableOpacity
    style={styles.deleteButton}
    activeOpacity={0.8}
    onPress={() => {}}
  >
    <Ionicons
      name="trash-outline"
      size={18}
      color="#EF4444"
    />

    <Text style={styles.deleteButtonText}>
      Delete Card
    </Text>

  </TouchableOpacity>

</View>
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

headerTitle: {
  fontSize: 22,
  fontWeight: "700",
  color: "#111827",
},

previewText: {
  fontSize: 15,
  fontWeight: "600",
  color: "#7C3AED",
},
tabsContainer: {
  flexDirection: "row",
  justifyContent: "space-between",
  alignItems: "center",

  marginBottom: 30,

  borderBottomWidth: 1,
  borderBottomColor: "#ECECEC",

  paddingBottom: 12,
},

tabItem: {
  alignItems: "center",
},

tabText: {
  fontSize: 14,
  color: "#9CA3AF",
  fontWeight: "500",
},

activeTabText: {
  color: "#7C3AED",
  fontWeight: "700",
},
profileSection: {
  alignItems: "center",
  marginBottom: 34,
},

profileWrapper: {
  position: "relative",
  marginBottom: 14,
},

profileImage: {
  width: 110,
  height: 110,
  borderRadius: 55,

  borderWidth: 4,
  borderColor: "#FFFFFF",

  backgroundColor: "#F3F4F6",
},

cameraButton: {
  position: "absolute",

  right: 2,
  bottom: 2,

  width: 34,
  height: 34,

  borderRadius: 17,

  backgroundColor: "#7C3AED",

  justifyContent: "center",
  alignItems: "center",

  borderWidth: 3,
  borderColor: "#FFFFFF",

  shadowColor: "#000",
  shadowOpacity: 0.12,
  shadowRadius: 8,
  shadowOffset: {
    width: 0,
    height: 4,
  },

  elevation: 5,
},

profileName: {
  fontSize: 22,
  fontWeight: "700",
  color: "#111827",
},

profileRole: {
  marginTop: 6,
  fontSize: 14,
  color: "#6B7280",
},
formContainer: {
  marginTop: 8,
},

inputGroup: {
  marginBottom: 20,
},

inputLabel: {
  fontSize: 13,
  fontWeight: "600",
  color: "#6B7280",
  marginBottom: 8,
},

input: {
  height: 56,

  backgroundColor: "#FFFFFF",

  borderRadius: 16,

  paddingHorizontal: 18,

  fontSize: 16,

  color: "#111827",

  borderWidth: 1,
  borderColor: "#E5E7EB",

  shadowColor: "#000",
  shadowOpacity: 0.03,
  shadowRadius: 8,
  shadowOffset: {
    width: 0,
    height: 2,
  },

  elevation: 2,
},
actionContainer: {
  marginTop: 18,
  marginBottom: 40,
},

saveButton: {
  height: 56,

  borderRadius: 18,

  backgroundColor: "#7C3AED",

  flexDirection: "row",
  justifyContent: "center",
  alignItems: "center",

  shadowColor: "#7C3AED",
  shadowOpacity: 0.25,
  shadowRadius: 12,
  shadowOffset: {
    width: 0,
    height: 6,
  },

  elevation: 6,
},

saveButtonText: {
  marginLeft: 10,

  color: "#FFFFFF",

  fontSize: 16,
  fontWeight: "700",
},

deleteButton: {
  marginTop: 18,

  height: 52,

  borderRadius: 16,

  backgroundColor: "#FFFFFF",

  borderWidth: 1,
  borderColor: "#F3F4F6",

  flexDirection: "row",
  justifyContent: "center",
  alignItems: "center",
},

deleteButtonText: {
  marginLeft: 8,

  color: "#EF4444",

  fontSize: 15,
  fontWeight: "600",
},
});