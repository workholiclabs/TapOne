import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { BottomTabNavigator } from './BottomTabNavigator';
import { EditCardScreen } from '../../features/cards/screens/EditCardScreen';
import { ShareCardScreen } from '../../features/share/screens/ShareCardScreen';
import { SettingsScreen } from '../../features/settings/screens/SettingsScreen';
import { TemplatesScreen } from '../../features/templates/screens/TemplatesScreen';

export type MainStackParamList = {
  BottomTabs: undefined;
  EditCard: { cardId?: string };
  ShareCard: { cardId: string };
  Settings: undefined;
  Templates: undefined;
};

const Stack = createNativeStackNavigator<MainStackParamList>();

export const MainStack: React.FC = () => {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="BottomTabs" component={BottomTabNavigator} />
      <Stack.Screen name="EditCard" component={EditCardScreen} />
      <Stack.Screen name="ShareCard" component={ShareCardScreen} />
      <Stack.Screen name="Settings" component={SettingsScreen} />
      <Stack.Screen name="Templates" component={TemplatesScreen} />
    </Stack.Navigator>
  );
};