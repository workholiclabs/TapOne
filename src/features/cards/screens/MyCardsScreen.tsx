import React, { useMemo, useState } from "react";
import {
  colors,
  spacing,
  radius,
  shadows,
  typography,
} from "../../../theme";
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
import { AppCard } from "../../../components/ui";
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
<TouchableOpacity activeOpacity={0.82}>
  <AppCard>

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

  </AppCard>
</TouchableOpacity>
<TouchableOpacity activeOpacity={0.82}>
  <AppCard>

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
  

  </AppCard>
</TouchableOpacity>
<TouchableOpacity activeOpacity={0.82}>
  <AppCard>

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

  </AppCard>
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
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },

  content: {
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.xl,
    paddingBottom: spacing.section,
  },

  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: spacing.xxl,
  },

  title: {
    ...typography.h1,
    color: colors.text,
  },

  headerIcons: {
    flexDirection: "row",
    alignItems: "center",
  },

  iconButton: {
    width: 42,
    height: 42,
    borderRadius: radius.round,
    backgroundColor: colors.surface,
    justifyContent: "center",
    alignItems: "center",
    marginLeft: spacing.md,
    ...shadows.sm,
  },

  tabContainer: {
    flexDirection: "row",
    justifyContent: "space-around",
    alignItems: "center",
    marginBottom: spacing.sm,
  },

  activeTab: {
    paddingBottom: spacing.sm,
  },

  inactiveTab: {
    paddingBottom: spacing.sm,
  },

  activeTabText: {
    fontSize: 15,
    fontWeight: "700",
    color: colors.primary,
  },

  inactiveTabText: {
    fontSize: 15,
    color: colors.textSecondary,
    fontWeight: "500",
  },

  tabIndicator: {
    width: 120,
    height: 3,
    borderRadius: radius.round,
    backgroundColor: colors.primary,
    marginBottom: spacing.xxl,
    marginLeft: 40,
  },

 

  cardTop: {
    flexDirection: "row",
    alignItems: "center",
    padding: spacing.xl,
  },

  leftBorder: {
    width: 5,
    height: 72,
    backgroundColor: colors.primary,
    borderRadius: radius.sm,
    marginRight: spacing.lg,
  },

  profileImage: {
    width: 58,
    height: 58,
    borderRadius: 29,
    marginRight: spacing.lg,
  },

  cardContent: {
    flex: 1,
  },

  cardName: {
    ...typography.body,
    fontWeight: "700",
    color: colors.text,
  },

  cardDesignation: {
    marginTop: 3,
    ...typography.caption,
    color: colors.textSecondary,
  },

  cardCompany: {
    marginTop: 2,
    fontSize: 12,
    color: colors.textMuted,
  },

  liveBadge: {
    backgroundColor: "#DCFCE7",
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: radius.round,
  },

  liveText: {
    color: colors.success,
    fontSize: 11,
    fontWeight: "600",
  },

  cardFooter: {
    flexDirection: "row",
    paddingHorizontal: spacing.xxl,
    paddingBottom: spacing.xl,
  },

  footerItem: {
    flexDirection: "row",
    alignItems: "center",
    marginRight: spacing.xxl,
  },

  footerText: {
    marginLeft: 6,
    fontSize: 12,
    color: colors.textSecondary,
  },

  emptyState: {
    alignItems: "center",
    justifyContent: "center",
    marginTop: 80,
    paddingHorizontal: spacing.xxxl,
  },

  emptyTitle: {
    marginTop: spacing.lg,
    ...typography.title,
    fontWeight: "700",
    color: colors.text,
  },

  emptySubtitle: {
    marginTop: spacing.sm,
    ...typography.body,
    color: colors.textSecondary,
    textAlign: "center",
    lineHeight: 22,
  },
});