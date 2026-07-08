import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { colors } from '../../theme/colors';

import { HomeScreen } from '../../features/home/screens/HomeScreen';
import { MyCardsScreen } from '../../features/cards/screens/MyCardsScreen';
import { AnalyticsScreen } from '../../features/analytics/screens/AnalyticsScreen';
import { LeadsScreen } from '../../features/leads/screens/LeadsScreen';
import { ProfileScreen } from '../../features/profile/screens/ProfileScreen';

const Tab = createBottomTabNavigator();

const tabConfig = [
  { name: 'Home', icon: 'home', component: HomeScreen },
  { name: 'Cards', icon: 'card', component: MyCardsScreen },
  { name: 'Create', icon: 'add', component: HomeScreen, isCreate: true },
  { name: 'Leads', icon: 'stats-chart', component: LeadsScreen },
  { name: 'Profile', icon: 'person', component: ProfileScreen },
];

export const BottomTabNavigator: React.FC = () => {
  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarShowLabel: false,
        tabBarStyle: styles.tabBar,
      }}
    >
      {tabConfig.map((tab) => (
        <Tab.Screen
          key={tab.name}
          name={tab.name}
          component={tab.component}
          options={{
            tabBarIcon: ({ focused }) => {
              if (tab.isCreate) {
                return (
                  <LinearGradient
                    colors={['#632CCE', '#966EE0']}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 1 }}
                    style={styles.createButton}
                  >
                    <Ionicons name="add" size={28} color={colors.white} />
                  </LinearGradient>
                );
              }

              return (
                <View style={styles.iconContainer}>
                  <Ionicons
                    name={tab.icon as any}
                    size={24}
                    color={focused ? colors.primary : colors.textMuted}
                  />
                  {focused && <View style={styles.activeIndicator} />}
                </View>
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
    height: 72,
    borderRadius: 24,
    backgroundColor: colors.white,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 10,
    borderTopWidth: 0,
    paddingHorizontal: 8,
  },
  iconContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    width: 48,
    height: 48,
  },
  activeIndicator: {
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: colors.primary,
    marginTop: 4,
  },
  createButton: {
    width: 64,
    height: 64,
    borderRadius: 32,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: -32,
    shadowColor: '#632CCE',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 10,
  },
});
