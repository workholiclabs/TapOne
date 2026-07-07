import React from "react";

import {
  SafeAreaView,
  ScrollView,
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  ImageBackground,
} from "react-native";
import TapOneLogo from "../../../assets/images/tapone_logo.png";
import ProfileImage from "../../../assets/images/profile.png";
import CardBackground from "../../../assets/images/card_bg.png";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";

export const HomeScreen = ({ navigation }: any) => {
  return (
    <SafeAreaView style={styles.container}>
    <ScrollView
  contentContainerStyle={styles.content}
  showsVerticalScrollIndicator={false}
>

  <View style={styles.header}>

    <TouchableOpacity
  style={styles.circleButton}
  activeOpacity={0.8}
>
  <Ionicons
    name="menu-outline"
    size={22}
    color="#111827"
  />
</TouchableOpacity>

<Image
  source={TapOneLogo}
  style={styles.logoImage}
  resizeMode="contain"
/>

<TouchableOpacity style={styles.circleButton} activeOpacity={0.8}>
  <Ionicons
    name="notifications-outline"
    size={22}
    color="#111827"
  />
</TouchableOpacity>

  </View>
{/* Greeting */}

<View style={styles.greetingSection}>

  <Text style={styles.greeting}>
    Good Morning 👋
  </Text>

  <Text style={styles.userName}>
    Arjun Mehta
  </Text>

  <View style={styles.proBadge}>

    <Ionicons
      name="diamond-outline"
      size={14}
      color="#7C3AED"
    />

    <Text style={styles.proText}>
      Pro Plan
    </Text>

  </View>

</View>
{/* Business Card */}

<ImageBackground
  source={CardBackground}
  style={styles.businessCard}
  imageStyle={{
    borderRadius: 24,
  }}
>

  <View style={styles.cardHeader}>

  <Image
  source={ProfileImage}
  style={styles.avatarImage}
/>

    <View style={styles.cardInfo}>

      <Text style={styles.cardName}>
        Arjun Mehta
      </Text>

      <Text style={styles.cardRole}>
        Product Designer
      </Text>

      <Text style={styles.cardCompany}>
        Tapin Technologies
      </Text>

    </View>

    <View style={styles.activeBadge}>

      <Text style={styles.activeText}>
        Active
      </Text>

    </View>

  </View>

  {/* Contact Icons */}

  <View style={styles.contactRow}>

    <TouchableOpacity style={styles.contactButton}>
      <Ionicons
        name="call"
        size={20}
        color="#7C3AED"
      />
    </TouchableOpacity>

    <TouchableOpacity style={styles.contactButton}>
      <Ionicons
        name="mail"
        size={20}
        color="#7C3AED"
      />
    </TouchableOpacity>

    <TouchableOpacity style={styles.contactButton}>
      <Ionicons
        name="globe-outline"
        size={20}
        color="#7C3AED"
      />
    </TouchableOpacity>

    <TouchableOpacity style={styles.contactButton}>
      <Ionicons
        name="location"
        size={20}
        color="#7C3AED"
      />
    </TouchableOpacity>

  </View>

  {/* Action Buttons */}

  <View style={styles.actionRow}>

    <TouchableOpacity
      style={styles.shareButton}
      onPress={() => navigation.navigate("ShareCard")}
    >

      <Ionicons
        name="share-social"
        size={18}
        color="#FFFFFF"
      />

      <Text style={styles.shareText}>
        Share Card
      </Text>

    </TouchableOpacity>

    <TouchableOpacity
      style={styles.editButton}
      onPress={() => navigation.navigate("EditCard")}
    >

      <Ionicons
        name="create-outline"
        size={18}
        color="#111827"
      />

      <Text style={styles.editText}>
        Edit Card
      </Text>

    </TouchableOpacity>

  </View>

</ImageBackground>

{/* Quick Actions */}

<View style={styles.quickHeader}>

  <Text style={styles.sectionTitle}>
    Quick Actions
  </Text>

  <TouchableOpacity>
    <Text style={styles.manageText}>
      Manage
    </Text>
  </TouchableOpacity>

</View>

<View style={styles.quickGrid}>

  <TouchableOpacity style={styles.quickCard}>
    <View style={styles.quickIcon}>
      <Ionicons
        name="qr-code-outline"
        size={24}
        color="#7C3AED"
      />
    </View>

    <Text style={styles.quickLabel}>
      Share via QR
    </Text>
  </TouchableOpacity>

  <TouchableOpacity style={styles.quickCard}>
    <View style={styles.quickIcon}>
      <Ionicons
        name="radio-outline"
        size={24}
        color="#7C3AED"
      />
    </View>

    <Text style={styles.quickLabel}>
      NFC Card
    </Text>
  </TouchableOpacity>

  <TouchableOpacity style={styles.quickCard}>
    <View style={styles.quickIcon}>
      <Ionicons
        name="card-outline"
        size={24}
        color="#7C3AED"
      />
    </View>

    <Text style={styles.quickLabel}>
      My Cards
    </Text>
  </TouchableOpacity>

  <TouchableOpacity style={styles.quickCard}>
    <View style={styles.quickIcon}>
      <Ionicons
        name="bar-chart-outline"
        size={24}
        color="#7C3AED"
      />
    </View>

    <Text style={styles.quickLabel}>
      Analytics
    </Text>
  </TouchableOpacity>

</View>
{/* Upgrade Card */}

<TouchableOpacity
  style={styles.upgradeCard}
  activeOpacity={0.9}
>

  <View style={styles.upgradeLeft}>

    <View style={styles.upgradeIcon}>

      <Ionicons
        name="diamond"
        size={22}
        color="#FFFFFF"
      />

    </View>

    <View style={{ flex: 1 }}>

      <Text style={styles.upgradeTitle}>
        Upgrade to Pro
      </Text>

      <Text style={styles.upgradeSubtitle}>
        Unlock premium themes,
        analytics and unlimited NFC cards.
      </Text>

    </View>

  </View>

  <TouchableOpacity style={styles.arrowButton}>

    <Ionicons
      name="arrow-forward"
      size={20}
      color="#7C3AED"
    />

  </TouchableOpacity>

</TouchableOpacity>
{/* Recent Activity */}

<View style={styles.activityHeader}>

  <Text style={styles.sectionTitle}>
    Recent Activity
  </Text>

  <TouchableOpacity>
    <Text style={styles.manageText}>
      View All
    </Text>
  </TouchableOpacity>

</View>

<View style={styles.activityCard}>

  {/* Item 1 */}

  <TouchableOpacity style={styles.activityItem}>

    <View style={styles.activityIcon}>

      <Ionicons
        name="person-add-outline"
        size={22}
        color="#7C3AED"
      />

    </View>

    <View style={styles.activityInfo}>

      <Text style={styles.activityTitle}>
        New Visitor
      </Text>

      <Text style={styles.activitySubtitle}>
        Mumbai • 2 minutes ago
      </Text>

    </View>

    <Ionicons
      name="chevron-forward"
      size={18}
      color="#9CA3AF"
    />

  </TouchableOpacity>

  {/* Item 2 */}

  <TouchableOpacity style={styles.activityItem}>

    <View style={styles.activityIcon}>

      <Ionicons
        name="qr-code-outline"
        size={22}
        color="#7C3AED"
      />

    </View>

    <View style={styles.activityInfo}>

      <Text style={styles.activityTitle}>
        QR Scan
      </Text>

      <Text style={styles.activitySubtitle}>
        Shared your profile
      </Text>

    </View>

    <Ionicons
      name="chevron-forward"
      size={18}
      color="#9CA3AF"
    />

  </TouchableOpacity>

  {/* Item 3 */}

  <TouchableOpacity style={styles.activityItem}>

    <View style={styles.activityIcon}>

      <Ionicons
        name="link-outline"
        size={22}
        color="#7C3AED"
      />

    </View>

    <View style={styles.activityInfo}>

      <Text style={styles.activityTitle}>
        Website Click
      </Text>

      <Text style={styles.activitySubtitle}>
        tapone.app/arjun
      </Text>

    </View>

    <Ionicons
      name="chevron-forward"
      size={18}
      color="#9CA3AF"
    />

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
    paddingTop: 16,
    paddingBottom: 100,
  },
  header: {
  flexDirection: "row",
  justifyContent: "space-between",
  alignItems: "center",
  marginBottom: 30,
},

circleButton: {
  width: 40,
  height: 40,
  borderRadius: 20,
  backgroundColor: "#FFFFFF",

  justifyContent: "center",
  alignItems: "center",

  shadowColor: "#000",
  shadowOpacity: 0.03,
  shadowRadius: 12,
  shadowOffset: {
    width: 0,
    height: 4,
  },

  elevation: 2,
},

logo: {
  fontSize: 24,
  fontWeight: "700",
  color: "#111827",
},


logoContainer: {
  flexDirection: "row",
  alignItems: "center",
},

greetingSection: {
  marginBottom: 24,
},

greeting: {
  fontSize:13,
color:"#6B7280",
  fontWeight: "500",
  marginBottom: 6,
},

userName: {
  fontSize: 30,
  fontWeight: "700",
  color: "#111827",
},

proBadge: {
  marginTop: 12,
  alignSelf: "flex-start",
  flexDirection: "row",
  alignItems: "center",
  backgroundColor: "#F3F0FF",
  paddingHorizontal: 12,
  paddingVertical: 7,
  borderRadius: 999,
},

proText: {
  marginLeft: 6,
  color: "#7C3AED",
  fontWeight: "600",
  fontSize: 12,
},
businessCard: {
  borderRadius: 24,
  overflow: "hidden",
  marginBottom: 26,

  shadowColor: "#7C3AED",
  shadowOpacity: 0.08,
  shadowRadius: 16,
  shadowOffset: {
    width: 0,
    height: 8,
  },

  elevation: 6,
},

cardHeader: {
  flexDirection: "row",
  alignItems: "center",

  paddingHorizontal: 22,
  paddingTop: 22,
},

avatar: {
  width: 74,
  height: 74,
  borderRadius: 37,

  backgroundColor: "#FFFFFF",

  justifyContent: "center",
  alignItems: "center",

  marginRight: 18,

  shadowColor: "#000",
  shadowOpacity: 0.05,
  shadowRadius: 10,

  elevation: 3,
},

cardInfo: {
  flex: 1,
},

cardName: {
  fontSize: 18,
  fontWeight: "700",
  color: "#111827",
},

cardRole: {
  fontSize: 14,
  color: "#6B7280",
  marginTop: 2,
},

cardCompany: {
  fontSize: 13,
  color: "#9CA3AF",
  marginTop: 2,
},

activeBadge: {
  backgroundColor: "#DCFCE7",
  paddingHorizontal: 10,
  paddingVertical: 5,
  borderRadius: 999,
},

activeText: {
  color: "#16A34A",
  fontSize: 11,
  fontWeight: "600",
},

contactRow: {
  flexDirection: "row",
  justifyContent: "space-evenly",

  marginTop: 24,

  paddingHorizontal: 20,
},
contactButton: {
  width: 54,
  height: 54,

  borderRadius: 27,

  backgroundColor: "#FFFFFF",

  justifyContent: "center",
  alignItems: "center",

  shadowColor: "#000",
  shadowOpacity: 0.04,
  shadowRadius: 8,

  elevation: 2,
},
actionRow: {
  flexDirection: "row",

  paddingHorizontal: 20,

  marginTop: 22,

  marginBottom: 22,
},
shareButton: {
  flex: 1,

  height: 46,

  borderRadius: 12,

  backgroundColor: "#7C3AED",

  justifyContent: "center",
  alignItems: "center",

  flexDirection: "row",
},
shareText: {
  color: "#FFFFFF",
  fontWeight: "600",
  marginLeft: 8,
},

editButton: {
  flex: 1,

  height: 46,

  marginLeft: 12,

  borderRadius: 12,

  backgroundColor: "#FFFFFF",

  borderWidth: 1,

  borderColor: "#E8E8E8",

  justifyContent: "center",
  alignItems: "center",

  flexDirection: "row",
},

editText: {
  color: "#111827",
  fontWeight: "600",
  marginLeft: 8,
},
quickHeader: {
  flexDirection: "row",
  justifyContent: "space-between",
  alignItems: "center",
  marginBottom: 16,
},

sectionTitle: {
  fontSize: 18,
  fontWeight: "700",
  color: "#111827",
},

manageText: {
  color: "#7C3AED",
  fontWeight: "600",
  fontSize: 14,
},

quickGrid: {
  flexDirection: "row",
  justifyContent: "space-between",
  marginBottom: 24,
},

quickCard: {
  width: "23%",
  backgroundColor: "#FFFFFF",
  borderRadius: 16,
  paddingVertical: 16,
  alignItems: "center",

  shadowColor: "#000",
  shadowOpacity: 0.04,
  shadowRadius: 8,
  shadowOffset: {
    width: 0,
    height: 2,
  },

  elevation: 2,
},

quickIcon: {
  width: 46,
  height: 46,
  borderRadius: 14,
  backgroundColor: "#F3F0FF",
  justifyContent: "center",
  alignItems: "center",
  marginBottom: 10,
},

quickLabel: {
  fontSize: 11,
  color: "#4B5563",
  textAlign: "center",
  fontWeight: "500",
},
upgradeCard: {
  marginTop: 8,
  marginBottom: 28,

  backgroundColor: "#F4EDFF",

  borderRadius: 18,

  padding: 18,

  flexDirection: "row",

  justifyContent: "space-between",

  alignItems: "center",
},

upgradeLeft: {
  flexDirection: "row",
  alignItems: "center",
  flex: 1,
},

upgradeIcon: {
  width: 52,
  height: 52,
  borderRadius: 26,

  backgroundColor: "#7C3AED",

  justifyContent: "center",
  alignItems: "center",

  marginRight: 14,
},

upgradeTitle: {
  fontSize: 16,
  fontWeight: "700",
  color: "#111827",
},

upgradeSubtitle: {
  marginTop: 4,

  fontSize: 13,

  color: "#6B7280",

  lineHeight: 18,
},

arrowButton: {
  width: 42,
  height: 42,

  borderRadius: 21,

  backgroundColor: "#FFFFFF",

  justifyContent: "center",

  alignItems: "center",
},
activityHeader: {
  flexDirection: "row",
  justifyContent: "space-between",
  alignItems: "center",
  marginBottom: 14,
},

activityCard: {
  backgroundColor: "#FFFFFF",
  borderRadius: 20,

  shadowColor: "#000",
  shadowOpacity: 0.04,
  shadowRadius: 10,
  shadowOffset: {
    width: 0,
    height: 3,
  },

  elevation: 2,

  marginBottom: 40,
},

activityItem: {
  flexDirection: "row",
  alignItems: "center",
  padding: 18,
  borderBottomWidth: 1,
  borderBottomColor: "#F3F4F6",
},

activityIcon: {
  width: 48,
  height: 48,
  borderRadius: 14,
  backgroundColor: "#F4EDFF",

  justifyContent: "center",
  alignItems: "center",

  marginRight: 14,
},

activityInfo: {
  flex: 1,
},

activityTitle: {
  fontSize: 15,
  fontWeight: "600",
  color: "#111827",
},

activitySubtitle: {
  marginTop: 4,
  fontSize: 12,
  color: "#6B7280",
},
logoImage: {
  width: 135,
  height: 42,
},

avatarImage: {
  width: 70,
  height: 70,
  borderRadius: 35,
},
});