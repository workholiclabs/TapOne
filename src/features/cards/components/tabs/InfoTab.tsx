import React from "react";
import {
  View,
  Text,
  StyleSheet,
  Image,
  TouchableOpacity,
  TextInput,
} from "react-native";

import { Ionicons } from "@expo/vector-icons";
import { useCardEditorStore } from "../../../../store/cardEditorStore";
import { AppInput } from "../../../../components/ui";
import { useCardBuilder } from "../../hooks/useCardBuilder";
import ProfileImage from "../../../../assets/images/profile.png";
export const InfoTab = () => {
   

const {
  name,
  designation,
  company,
  phone,
  email,

  setName,
  setDesignation,
  setCompany,
  setPhone,
  setEmail,

  reset,
  isValid,

} = useCardBuilder();

  return (
    <>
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

  <AppInput
  label="Full Name"
  value={name}
  onChangeText={setName}
  placeholder="Enter full name"
/>

  <View style={styles.inputGroup}>
    <Text style={styles.inputLabel}>Designation</Text>

    <TextInput
      style={styles.input}
      value={designation}
onChangeText={setDesignation}
      placeholder="Enter designation"
      placeholderTextColor="#9CA3AF"
    />
  </View>

  <View style={styles.inputGroup}>
    <Text style={styles.inputLabel}>Company</Text>

    <TextInput
      style={styles.input}
      value={company}
onChangeText={setCompany}
      placeholder="Enter company"
      placeholderTextColor="#9CA3AF"
    />
  </View>

  <View style={styles.inputGroup}>
    <Text style={styles.inputLabel}>Phone</Text>

    <TextInput
      style={styles.input}
     value={phone}
onChangeText={setPhone}
      keyboardType="phone-pad"
      placeholder="Enter phone"
      placeholderTextColor="#9CA3AF"
    />
  </View>

  <View style={styles.inputGroup}>
    <Text style={styles.inputLabel}>Email</Text>

    <TextInput
      style={styles.input}
      value={email}
      onChangeText={setEmail}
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
    </>
  );
};

const styles = StyleSheet.create({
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