import React, { useEffect, useRef } from 'react';
import { View, StyleSheet } from 'react-native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { colors } from '../../theme/colors';
import type { BottomTabNavProp } from './types';

import { HomeScreen } from '../../features/home/screens/HomeScreen';
import { MyCardsScreen } from '../../features/cards/screens/MyCardsScreen';
import { LeadsScreen } from '../../features/leads/screens/LeadsScreen';
import { ProfileScreen } from '../../features/profile/screens/ProfileScreen';

const Tab = createBottomTabNavigator();

const CreateScreen = ({ navigation }: { navigation: BottomTabNavProp<'Create'> }) => {
  const hasNavigated = useRef(false);

  useEffect(() => {
    if (hasNavigated.current) return;
    hasNavigated.current = true;

    const timer = setTimeout(() => {
      const parent = navigation.getParent();
      if (parent) {
        parent.navigate('EditCard', { cardId: undefined });
      }
    }, 100);

    return () => clearTimeout(timer);
  }, [navigation]);

  return <View style={{ flex: 1, backgroundColor: colors.background }} />;
};

const tabConfig = [
  { name: 'Home', icon: 'home', focusedIcon: 'home', component: HomeScreen },
  { name: 'Cards', icon: 'card-outline', focusedIcon: 'card', component: MyCardsScreen },
  { name: 'Create', icon: 'add', component: CreateScreen, isCreate: true },
  { name: 'Leads', icon: 'bar-chart-outline', focusedIcon: 'bar-chart', component: LeadsScreen },
  { name: 'Profile', icon: 'person-outline', focusedIcon: 'person', component: ProfileScreen },
];

export const BottomTabNavigator: React.FC = () => {
  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarShowLabel: true,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textMuted,
        tabBarLabelStyle: styles.tabLabel,
        tabBarStyle: styles.tabBar,
      }}
    >
      {tabConfig.map((tab) => (
        <Tab.Screen
          key={tab.name}
          name={tab.name}
          component={tab.component}
          options={{
            tabBarIcon: ({ focused, color, size }) => {
              if (tab.isCreate) {
                return (
                  <LinearGradient
                    colors={[colors.primary, '#7B42F6']}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 1 }}
                    style={styles.createButton}
                  >
                    <Ionicons name="add" size={28} color={colors.white} />
                  </LinearGradient>
                );
              }

              const iconName = focused ? (tab.focusedIcon || tab.icon) : tab.icon;
              return (
                <Ionicons
                  name={iconName as React.ComponentProps<typeof Ionicons>['name']}
                  size={22}
                  color={color}
                />
              );
            },
          }}
        />
      ))}
    </Tab.Navigator>
  );
};

const styles = StyleSheet.create({
  tabBar: {
    position: 'absolute',
    bottom: 16,
    left: 16,
    right: 16,
    height: 70,
    borderRadius: 20,
    backgroundColor: colors.white,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 16,
    elevation: 10,
    borderTopWidth: 0,
    paddingHorizontal: 8,
    paddingBottom: 8,
  },
  tabLabel: {
    fontFamily: 'Inter-Medium',
    fontSize: 10,
    marginTop: -2,
  },
  createButton: {
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: -28,
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 10,
  },
});
