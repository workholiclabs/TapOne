import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Dimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { colors } from '../../../theme/colors';
import { typography } from '../../../theme/typography';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const CARD_WIDTH = (SCREEN_WIDTH - 60) / 2;

interface TemplatesScreenProps {
  navigation: any;
}

interface Template {
  id: string;
  name: string;
  category: string;
  gradientColors: [string, string, ...string[]];
  isPremium: boolean;
}

const templates: Template[] = [
  {
    id: 'purple-haze',
    name: 'Purple Haze',
    category: 'Popular',
    gradientColors: ['#7C3AED', '#A78BFA', '#C4B5FD'],
    isPremium: false,
  },
  {
    id: 'gradient-bliss',
    name: 'Gradient Bliss',
    category: 'Popular',
    gradientColors: ['#EC4899', '#F472B6', '#FBCFE8'],
    isPremium: false,
  },
  {
    id: 'oceanic-dream',
    name: 'Oceanic Dream',
    category: 'Popular',
    gradientColors: ['#0EA5E9', '#38BDF8', '#BAE6FD'],
    isPremium: true,
  },
  {
    id: 'minimalist-white',
    name: 'Minimalist White',
    category: 'Minimal',
    gradientColors: ['#F9FAFB', '#E5E7EB', '#D1D5DB'],
    isPremium: false,
  },
  {
    id: 'lavender-soft',
    name: 'Lavender Soft',
    category: 'Trending',
    gradientColors: ['#8B5CF6', '#A78BFA', '#DDD6FE'],
    isPremium: false,
  },
];

export const TemplatesScreen: React.FC<TemplatesScreenProps> = ({ navigation }) => {
  const [selectedCategory, setSelectedCategory] = useState('All');

  const categories = ['All', 'Popular', 'Minimal', 'Trending', 'Premium'];

  const filteredTemplates =
    selectedCategory === 'All'
      ? templates
      : templates.filter((t) => t.category === selectedCategory);

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <Ionicons name="arrow-back" size={22} color={colors.textPrimary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Design</Text>
        <TouchableOpacity style={styles.saveButton}>
          <Text style={styles.saveText}>Save</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.categoryContainer}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.categoryScroll}
        >
          {categories.map((category) => (
            <TouchableOpacity
              key={category}
              style={[
                styles.categoryButton,
                selectedCategory === category && styles.categoryButtonActive,
              ]}
              onPress={() => setSelectedCategory(category)}
            >
              <Text
                style={[
                  styles.categoryText,
                  selectedCategory === category && styles.categoryTextActive,
                ]}
              >
                {category}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      <ScrollView
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.templateGrid}>
          {filteredTemplates.map((template) => (
            <TouchableOpacity
              key={template.id}
              style={styles.templateCard}
              activeOpacity={0.8}
              onPress={() => navigation.navigate('EditCard', { templateId: template.id })}
            >
              <LinearGradient
                colors={template.gradientColors}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.templatePreview}
              >
                <View style={styles.templateOverlay}>
                  <View style={styles.miniCard}>
                    <View style={styles.miniAvatar} />
                    <View style={styles.miniLines}>
                      <View style={styles.miniLine} />
                      <View style={[styles.miniLine, { width: '60%' }]} />
                    </View>
                  </View>
                </View>
              </LinearGradient>
              <View style={styles.templateInfo}>
                <Text style={styles.templateName}>{template.name}</Text>
                {template.isPremium && (
                  <View style={styles.premiumBadge}>
                    <Ionicons name="diamond-outline" size={10} color={colors.primary} />
                    <Text style={styles.premiumText}>Premium</Text>
                  </View>
                )}
              </View>
            </TouchableOpacity>
          ))}
        </View>

        <TouchableOpacity style={styles.viewMoreButton}>
          <Text style={styles.viewMoreText}>View More Templates</Text>
          <Ionicons name="chevron-forward" size={18} color={colors.primary} />
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  backButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: colors.lavender,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    fontFamily: 'Poppins-SemiBold',
    fontSize: 18,
    color: colors.textPrimary,
  },
  saveButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  saveText: {
    fontFamily: 'Inter-Medium',
    fontSize: 14,
    color: colors.primary,
  },
  categoryContainer: {
    paddingVertical: 12,
  },
  categoryScroll: {
    paddingHorizontal: 20,
    gap: 8,
  },
  categoryButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.border,
  },
  categoryButtonActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  categoryText: {
    fontFamily: 'Inter-Medium',
    fontSize: 13,
    color: colors.textSecondary,
  },
  categoryTextActive: {
    color: colors.white,
  },
  listContent: {
    paddingHorizontal: 20,
    paddingBottom: 100,
  },
  templateGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  templateCard: {
    width: CARD_WIDTH,
    backgroundColor: colors.white,
    borderRadius: 12,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 4,
    elevation: 2,
  },
  templatePreview: {
    height: 140,
    alignItems: 'center',
    justifyContent: 'center',
  },
  templateOverlay: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  miniCard: {
    width: 80,
    height: 50,
    backgroundColor: 'rgba(255,255,255,0.9)',
    borderRadius: 8,
    padding: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  miniAvatar: {
    width: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: 'rgba(0,0,0,0.1)',
    marginBottom: 6,
  },
  miniLines: {
    gap: 3,
  },
  miniLine: {
    width: '100%',
    height: 3,
    borderRadius: 1.5,
    backgroundColor: 'rgba(0,0,0,0.08)',
  },
  templateInfo: {
    padding: 12,
  },
  templateName: {
    fontFamily: 'Inter-SemiBold',
    fontSize: 13,
    color: colors.textPrimary,
    marginBottom: 2,
  },
  premiumBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
  },
  premiumText: {
    fontFamily: 'Inter-Medium',
    fontSize: 10,
    color: colors.primary,
  },
  viewMoreButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 20,
    paddingVertical: 12,
    gap: 4,
  },
  viewMoreText: {
    fontFamily: 'Inter-SemiBold',
    fontSize: 14,
    color: colors.primary,
  },
});
