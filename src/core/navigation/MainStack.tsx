import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { BottomTabNavigator } from './BottomTabNavigator';
import { EditCardScreen } from '../../features/cards/screens/EditCardScreen';
import { ShareCardScreen } from '../../features/share/screens/ShareCardScreen';
import { SettingsScreen } from '../../features/settings/screens/SettingsScreen';
import { TemplatesScreen } from '../../features/templates/screens/TemplatesScreen';
import { EditProfileScreen } from '../../features/profile/screens/EditProfileScreen';
import { NotificationsScreen } from '../../features/notifications/screens/NotificationsScreen';
import { LeadDetailScreen } from '../../features/leads/screens/LeadDetailScreen';

export type MainStackParamList = {
  BottomTabs: undefined;
  EditCard: { cardId?: string };
  ShareCard: { cardId: string };
  Settings: undefined;
  Templates: undefined;
  EditProfile: undefined;
  Notifications: undefined;
  LeadDetail: { leadId: string };
};

const Stack = createNativeStackNavigator<MainStackParamList>();

export const MainStack: React.FC = () => {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="BottomTabs" component={BottomTabNavigator} />
      <Stack.Screen name="EditCard" component={EditCardScreen as React.ComponentType<any>} />
      <Stack.Screen name="ShareCard" component={ShareCardScreen as React.ComponentType<any>} />
      <Stack.Screen name="Settings" component={SettingsScreen as React.ComponentType<any>} />
      <Stack.Screen name="Templates" component={TemplatesScreen as React.ComponentType<any>} />
      <Stack.Screen name="EditProfile" component={EditProfileScreen as React.ComponentType<any>} />
      <Stack.Screen name="Notifications" component={NotificationsScreen as React.ComponentType<any>} />
      <Stack.Screen name="LeadDetail" component={LeadDetailScreen as React.ComponentType<any>} />
    </Stack.Navigator>
  );
};