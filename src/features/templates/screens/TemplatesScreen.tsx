import React, { useState, useMemo } from 'react';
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
import { templates } from '../../../data/templates';
import { templateCategories } from '../../../constants/cardTemplates';
import { CardTemplate } from '../../../types/card';
import { useCardBuilder } from '../../cards/hooks/useCardBuilder';
import type { RootStackNavProp } from '../../../core/navigation/types';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const CARD_WIDTH = (SCREEN_WIDTH - 52) / 2;

interface TemplatesScreenProps {
  navigation: RootStackNavProp<'Templates'>;
}

const templateGradients: Record<string, [string, string]> = {
  modern: ['#632CCE', '#966EE0'],
  minimal: ['#1A1A1A', '#555555'],
  bold: ['#EF4444', '#F87171'],
  creative: ['#8B5CF6', '#C4B5FD'],
  professional: ['#2563EB', '#60A5FA'],
  gradient: ['#632CCE', '#A78BFA'],
};

export const TemplatesScreen: React.FC<TemplatesScreenProps> = ({ navigation }) => {
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedTemplate, setSelectedTemplate] = useState<string | null>(null);
  const builder = useCardBuilder();

  const filteredTemplates = useMemo(() => {
    if (selectedCategory === 'all') return templates;
    return templates.filter((t) => t.category === selectedCategory);
  }, [selectedCategory]);

  const getGradient = (template: CardTemplate): [string, string] => {
    return templateGradients[template.id] || [template.theme.primaryColor, colors.primaryLight];
  };

  const handleApplyTemplate = () => {
    if (!selectedTemplate) return;
    const template = templates.find((t) => t.id === selectedTemplate);
    if (template) {
      builder.applyTemplate(template);
      navigation.navigate('EditCard', { cardId: undefined });
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
            <Ionicons name="chevron-back" size={24} color={colors.textPrimary} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Templates</Text>
          <View style={{ width: 44 }} />
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.categoriesScroll}
          style={styles.categoriesContainer}
        >
          {templateCategories.map((cat) => (
            <TouchableOpacity
              key={cat.id}
              style={[styles.categoryPill, selectedCategory === cat.id && styles.categoryPillActive]}
              onPress={() => setSelectedCategory(cat.id)}
            >
              <Text
                style={[styles.categoryText, selectedCategory === cat.id && styles.categoryTextActive]}
              >
                {cat.label}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        <View style={styles.templateGrid}>
          {filteredTemplates.map((template) => (
            <TouchableOpacity
              key={template.id}
              style={[styles.templateItem, selectedTemplate === template.id && styles.templateItemSelected]}
              activeOpacity={0.8}
              onPress={() => setSelectedTemplate(template.id)}
            >
              <LinearGradient
                colors={getGradient(template)}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.templateCard}
              >
                <View style={styles.templateTop}>
                  <View style={styles.templateAvatar}>
                    <Ionicons name="person" size={24} color={colors.white} />
                  </View>
                  {template.isPremium && (
                    <View style={styles.premiumBadge}>
                      <Ionicons name="diamond" size={12} color="#FBBF24" />
                      <Text style={styles.premiumText}>Premium</Text>
                    </View>
                  )}
                  {!template.isPremium && (
                    <View style={styles.freeBadge}>
                      <Text style={styles.freeText}>Free</Text>
                    </View>
                  )}
                </View>
                <View style={styles.templateBottom}>
                  <Text style={styles.templateName}>{template.name}</Text>
                  <Text style={styles.templateDesc} numberOfLines={2}>
                    {template.description}
                  </Text>
                </View>
                {selectedTemplate === template.id && (
                  <View style={styles.checkOverlay}>
                    <View style={styles.checkCircle}>
                      <Ionicons name="checkmark" size={16} color={colors.white} />
                    </View>
                  </View>
                )}
              </LinearGradient>
            </TouchableOpacity>
          ))}
        </View>

        <TouchableOpacity
          style={[styles.applyButton, !selectedTemplate && styles.applyButtonDisabled]}
          disabled={!selectedTemplate}
          activeOpacity={selectedTemplate ? 0.8 : 1}
          onPress={handleApplyTemplate}
        >
          <LinearGradient
            colors={selectedTemplate ? ['#632CCE', '#7B42F6'] : [colors.border, colors.border]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={styles.applyGradient}
          >
            <Ionicons name="color-wand-outline" size={20} color={colors.white} />
            <Text style={styles.applyText}>Apply Template</Text>
          </LinearGradient>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.skipButton}
          activeOpacity={0.7}
          onPress={() => navigation.navigate('EditCard', { cardId: undefined })}
        >
          <Text style={styles.skipText}>Create Without Template</Text>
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
  scrollContent: {
    paddingHorizontal: 20,
    paddingBottom: 100,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 8,
    marginBottom: 20,
  },
  backButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.border,
  },
  headerTitle: {
    fontFamily: 'Poppins-SemiBold',
    fontSize: 18,
    color: colors.textPrimary,
  },
  categoriesContainer: {
    marginBottom: 20,
  },
  categoriesScroll: {
    gap: 8,
    paddingRight: 20,
  },
  categoryPill: {
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 20,
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.border,
  },
  categoryPillActive: {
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
  templateGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    marginBottom: 28,
  },
  templateItem: {
    width: CARD_WIDTH,
    borderRadius: 18,
    overflow: 'hidden',
    borderWidth: 2,
    borderColor: 'transparent',
  },
  templateItemSelected: {
    borderColor: colors.primary,
  },
  templateCard: {
    padding: 16,
    minHeight: 160,
    justifyContent: 'space-between',
  },
  templateTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  templateAvatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: 'rgba(255,255,255,0.25)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  premiumBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.3)',
    borderRadius: 8,
    paddingHorizontal: 8,
    paddingVertical: 4,
    gap: 4,
  },
  premiumText: {
    fontFamily: 'Inter-SemiBold',
    fontSize: 10,
    color: '#FBBF24',
  },
  freeBadge: {
    backgroundColor: 'rgba(34,197,94,0.8)',
    borderRadius: 8,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  freeText: {
    fontFamily: 'Inter-SemiBold',
    fontSize: 10,
    color: colors.white,
  },
  templateBottom: {
    marginTop: 12,
  },
  templateName: {
    fontFamily: 'Inter-SemiBold',
    fontSize: 15,
    color: colors.white,
    marginBottom: 4,
  },
  templateDesc: {
    fontFamily: 'Inter-Regular',
    fontSize: 12,
    color: 'rgba(255,255,255,0.8)',
    lineHeight: 16,
  },
  checkOverlay: {
    position: 'absolute',
    top: 12,
    right: 12,
  },
  checkCircle: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: colors.white,
  },
  applyButton: {
    borderRadius: 14,
    overflow: 'hidden',
  },
  applyButtonDisabled: {
    opacity: 0.6,
  },
  applyGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 18,
    gap: 10,
  },
  applyText: {
    fontFamily: 'Inter-SemiBold',
    fontSize: 16,
    color: colors.white,
  },
  skipButton: {
    alignItems: 'center',
    paddingVertical: 16,
    marginTop: 12,
  },
  skipText: {
    fontFamily: 'Inter-Medium',
    fontSize: 14,
    color: colors.textSecondary,
    textDecorationLine: 'underline',
  },
});
