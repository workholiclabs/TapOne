import React, { useMemo, useState } from "react";
import {
  Image,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

import { Ionicons } from "@expo/vector-icons";

import ProfileImage from "../../../assets/images/profile.png";

import { useCards } from "../../../core/hooks/useCards";
interface MyCardsScreenProps {
  navigation: any;
}

export const MyCardsScreen: React.FC<MyCardsScreenProps> = ({ navigation }) => {
  const { cards } = useCards();
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<'all' | 'live' | 'private'>('all');
  const [selectedTab, setSelectedTab] = useState<"all" | "archived">("all");
  const visibleCards = useMemo(() => {
    return cards.filter((card) => {
      const matchesQuery = `${card.title} ${card.profile.name} ${card.profile.company}`.toLowerCase().includes(query.toLowerCase());
      const matchesFilter = filter === 'all' || (filter === 'live' ? card.isActive : !card.isPublic);
      return matchesQuery && matchesFilter;
    });
  }, [cards, filter, query]);

  return (
    <SafeAreaView style={styles.container}>

<ScrollView
showsVerticalScrollIndicator={false}
contentContainerStyle={styles.content}
>

{/* Header */}
<View style={styles.header}>

  <Text style={styles.title}>
    My Cards
  </Text>

<View style={styles.headerIcons}>

  <TouchableOpacity style={styles.iconButton}>

    <Ionicons
      name="search-outline"
      size={22}
      color="#111827"
    />

  </TouchableOpacity>

  <TouchableOpacity style={styles.iconButton}>

    <Ionicons
      name="add"
      size={24}
      color="#111827"
    />

  </TouchableOpacity>

</View>
</View> 

{/* Tabs */}

<View style={styles.tabContainer}>
  

  <TouchableOpacity
  style={styles.activeTab}
  onPress={() => setSelectedTab("all")}
>

    <Text
  style={[
    styles.inactiveTabText,
    selectedTab === "all" && styles.activeTabText,
  ]}
>
  All Cards
</Text>

  </TouchableOpacity>

 <TouchableOpacity
  style={styles.inactiveTab}
  onPress={() => setSelectedTab("archived")}
>

   <Text
  style={[
    styles.inactiveTabText,
    selectedTab === "archived" && styles.activeTabText,
  ]}
>
  Archived
</Text>

  </TouchableOpacity>

</View>

<View
  style={[
    styles.tabIndicator,
    {
      alignSelf:
        selectedTab === "all"
          ? "flex-start"
          : "flex-end",
    },
  ]}
/>

{/* Card 1 */}
{selectedTab === "all" ? (
  <>
<TouchableOpacity
  style={styles.card}
  activeOpacity={0.82}
  onPress={() => {}}
>

  <View style={styles.cardTop}>

    <View style={styles.leftBorder} />

    <Image
      source={ProfileImage}
      style={styles.profileImage}
    />

    <View style={styles.cardContent}>

      <Text style={styles.cardName}>
        Arjun Mehta
      </Text>

      <Text style={styles.cardDesignation}>
        Product Designer
      </Text>

      <Text style={styles.cardCompany}>
        TapOne Technologies
      </Text>

    </View>

    <View>

      <View style={styles.liveBadge}>

        <Text style={styles.liveText}>
          Active
        </Text>

      </View>

      <TouchableOpacity
        style={{ marginTop: 16 }}
      >

        <Ionicons
          name="ellipsis-vertical"
          size={18}
          color="#6B7280"
        />

      </TouchableOpacity>

    </View>

  </View>

  <View style={styles.cardFooter}>

    <View style={styles.footerItem}>

      <Ionicons
        name="eye-outline"
        size={16}
        color="#6B7280"
      />

      <Text style={styles.footerText}>
        325 Views
      </Text>

    </View>

    <View style={styles.footerItem}>

      <Ionicons
        name="bookmark-outline"
        size={16}
        color="#6B7280"
      />

      <Text style={styles.footerText}>
        62 Saves
      </Text>

    </View>

  </View>

</TouchableOpacity>
<TouchableOpacity
  style={styles.card}
  activeOpacity={0.82}
  onPress={() => {}}
>

  <View style={styles.cardTop}>

    <View style={[styles.leftBorder, { backgroundColor: "#F59E0B" }]} />

    <Image
      source={ProfileImage}
      style={styles.profileImage}
    />

    <View style={styles.cardContent}>

      <Text style={styles.cardName}>
        Arjun Mehta
      </Text>

      <Text style={styles.cardDesignation}>
        Founder
      </Text>

      <Text style={styles.cardCompany}>
        Workholic Labs
      </Text>

    </View>

    <TouchableOpacity>

      <Ionicons
        name="ellipsis-vertical"
        size={18}
        color="#6B7280"
      />

    </TouchableOpacity>

  </View>

  <View style={styles.cardFooter}>

    <View style={styles.footerItem}>
      <Ionicons name="eye-outline" size={16} color="#6B7280" />
      <Text style={styles.footerText}>210 Views</Text>
    </View>

    <View style={styles.footerItem}>
      <Ionicons name="bookmark-outline" size={16} color="#6B7280" />
      <Text style={styles.footerText}>34 Saves</Text>
    </View>

  </View>
  

</TouchableOpacity>
<TouchableOpacity
  style={styles.card}
  activeOpacity={0.82}
  onPress={() => {}}
>

  <View style={styles.cardTop}>

    <View style={[styles.leftBorder, { backgroundColor: "#22C55E" }]} />

    <Image
      source={ProfileImage}
      style={styles.profileImage}
    />

    <View style={styles.cardContent}>

      <Text style={styles.cardName}>
        Arjun Mehta
      </Text>

      <Text style={styles.cardDesignation}>
        Freelancer
      </Text>

      <Text style={styles.cardCompany}>
        UI/UX Designer
      </Text>

    </View>

    <TouchableOpacity>

      <Ionicons
        name="ellipsis-vertical"
        size={18}
        color="#6B7280"
      />

    </TouchableOpacity>


  </View>
  

  <View style={styles.cardFooter}>

    <View style={styles.footerItem}>
      <Ionicons name="eye-outline" size={16} color="#6B7280" />
      <Text style={styles.footerText}>128 Views</Text>
    </View>

    <View style={styles.footerItem}>
      <Ionicons name="bookmark-outline" size={16} color="#6B7280" />
      <Text style={styles.footerText}>21 Saves</Text>
    </View>

  </View>

</TouchableOpacity>
</>
  ) : (
  <View style={styles.emptyState}>
    <Ionicons
      name="archive-outline"
      size={64}
      color="#D1D5DB"
    />

    <Text style={styles.emptyTitle}>
      No Archived Cards
    </Text>

    <Text style={styles.emptySubtitle}>
      Archived business cards will appear here.
    </Text>
  </View>
)}
</ScrollView>



</SafeAreaView>
      );
};

const styles = StyleSheet.create({
  container:{
flex:1,
backgroundColor:"#F8FAFC",
},

content: {
  paddingHorizontal: 20,
  paddingTop: 18,
  paddingBottom: 40,
},

header:{
flexDirection:"row",
justifyContent:"space-between",
alignItems:"center",
marginBottom:26,
},

title:{
fontSize:30,
fontWeight:"700",
color:"#111827",
},

headerIcons:{
flexDirection:"row",
alignItems:"center",
},
tabContainer: {
  flexDirection: "row",
  justifyContent: "space-around",
  alignItems: "center",
  marginBottom: 12,
},

activeTab: {
  paddingBottom: 10,
},

inactiveTab: {
  paddingBottom: 10,
},

activeTabText: {
  fontSize: 15,
  fontWeight: "700",
  color: "#7C3AED",
},

inactiveTabText: {
  fontSize: 15,
  color: "#6B7280",
},

tabIndicator: {
  width: 120,
  height: 3,
  borderRadius: 10,
  backgroundColor: "#7C3AED",
  marginBottom: 22,
  marginLeft: 40,
},
card: {
  backgroundColor: "#FFFFFF",
  borderRadius: 20,
  marginBottom: 18,

  shadowColor: "#000",
  shadowOpacity: 0.04,
  shadowRadius: 10,
  shadowOffset: {
    width: 0,
    height: 4,
  },
  paddingVertical: 4,
  elevation: 3,
},

cardTop: {
  flexDirection: "row",
  alignItems: "center",
  padding: 18,
},

leftBorder: {
  width: 5,
  height: 72,
  backgroundColor: "#7C3AED",
  borderRadius: 4,
  marginRight: 14,
},

profileImage: {
  width: 58,
  height: 58,
  borderRadius: 29,
  marginRight: 14,
},

cardContent: {
  flex: 1,
},

cardName: {
  fontSize: 16,
  fontWeight: "700",
  color: "#111827",
},

cardDesignation: {
  marginTop: 3,
  fontSize: 13,
  color: "#6B7280",
},

cardCompany: {
  marginTop: 2,
  fontSize: 12,
  color: "#9CA3AF",
},

liveBadge: {
  backgroundColor: "#DCFCE7",
  paddingHorizontal: 10,
  paddingVertical: 4,
  borderRadius: 999,
},

liveText: {
  color: "#16A34A",
  fontWeight: "600",
  fontSize: 11,
},

cardFooter: {
  flexDirection: "row",
  paddingHorizontal: 22,
  paddingBottom: 18,
},

footerItem: {
  flexDirection: "row",
  alignItems: "center",
  marginRight: 26,
},

footerText: {
  marginLeft: 6,
  color: "#6B7280",
  fontSize: 12,
},
emptyState: {
  alignItems: "center",
  justifyContent: "center",
  marginTop: 80,
  paddingHorizontal: 30,
},

emptyTitle: {
  marginTop: 18,
  fontSize: 18,
  fontWeight: "700",
  color: "#111827",
},

emptySubtitle: {
  marginTop: 8,
  fontSize: 14,
  color: "#6B7280",
  textAlign: "center",
  lineHeight: 22,
},
iconButton: {
  width: 40,
  height: 40,
  borderRadius: 20,
  backgroundColor: "#FFF",
  justifyContent: "center",
  alignItems: "center",
  marginLeft: 12,
  elevation: 2,
},
  });
