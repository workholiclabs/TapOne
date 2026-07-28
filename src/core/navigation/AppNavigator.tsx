import React, { useEffect, useRef } from 'react';
import { NavigationContainer, NavigationContainerRef } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import * as Linking from 'expo-linking';
import { useAuthStore } from '../../store/authStore';
import { AuthStack } from './AuthStack';
import { BottomTabNavigator } from './BottomTabNavigator';
import { SplashScreen } from '../../features/auth/screens/SplashScreen';
import { CardDetailScreen } from '../../features/cards/screens/CardDetailScreen';
import { EditCardScreen } from '../../features/cards/screens/EditCardScreen';
import { PublicCardScreen } from '../../features/cards/screens/PublicCardScreen';
import { ShareCardScreen } from '../../features/share/screens/ShareCardScreen';
import { TemplatesScreen } from '../../features/templates/screens/TemplatesScreen';
import { SettingsScreen } from '../../features/settings/screens/SettingsScreen';
import { EditProfileScreen } from '../../features/profile/screens/EditProfileScreen';
import { NotificationsScreen } from '../../features/notifications/screens/NotificationsScreen';
import { LeadDetailScreen } from '../../features/leads/screens/LeadDetailScreen';
import { SubscriptionScreen } from '../../features/subscription/screens/SubscriptionScreen';
import { PricingScreen } from '../../features/subscription/screens/PricingScreen';
import { ManageSubscriptionScreen } from '../../features/subscription/screens/ManageSubscriptionScreen';
import { BillingHistoryScreen } from '../../features/subscription/screens/BillingHistoryScreen';

export type RootStackParamList = {
  Splash: undefined;
  Auth: undefined;
  Main: undefined;
  CardDetail: { cardId: string };
  EditCard: { cardId?: string };
  ShareCard: { cardId: string };
  PublicCard: { slug: string };
  Templates: undefined;
  Settings: undefined;
  EditProfile: undefined;
  Notifications: undefined;
  LeadDetail: { leadId: string };
  Subscription: undefined;
  Pricing: undefined;
  ManageSubscription: undefined;
  BillingHistory: undefined;
};

const Stack = createNativeStackNavigator<RootStackParamList>();

const linking = {
  prefixes: [Linking.createURL('/'), 'tapone://'],
  config: {
    screens: {
      PublicCard: 'card/:slug',
      Main: {
        screens: {
          Home: 'home',
          Cards: 'cards',
          Create: 'create',
          Leads: 'leads',
          Profile: 'profile',
        },
      },
    },
  },
};

export const AppNavigator: React.FC = () => {
  const navigationRef = useRef<NavigationContainerRef<RootStackParamList>>(null);
  const { isAuthenticated } = useAuthStore();
  const prevIsAuthenticated = useRef(isAuthenticated);

  useEffect(() => {
    if (prevIsAuthenticated.current !== isAuthenticated && navigationRef.current?.isReady()) {
      if (isAuthenticated) {
        navigationRef.current.reset({ index: 0, routes: [{ name: 'Main' }] });
      } else {
        navigationRef.current.reset({ index: 0, routes: [{ name: 'Auth' }] });
      }
    }
    prevIsAuthenticated.current = isAuthenticated;
  }, [isAuthenticated]);

  return (
    <NavigationContainer ref={navigationRef} linking={linking}>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        <Stack.Screen name="Splash" component={SplashScreen} />
        <Stack.Screen name="Auth" component={AuthStack} />
        <Stack.Screen name="Main" component={BottomTabNavigator} />
        <Stack.Screen name="CardDetail" component={CardDetailScreen} />
        <Stack.Screen name="EditCard" component={EditCardScreen} />
        <Stack.Screen name="ShareCard" component={ShareCardScreen} />
        <Stack.Screen name="PublicCard" component={PublicCardScreen} />
        <Stack.Screen name="Templates" component={TemplatesScreen} />
        <Stack.Screen name="Settings" component={SettingsScreen} />
        <Stack.Screen name="EditProfile" component={EditProfileScreen} />
        <Stack.Screen name="Notifications" component={NotificationsScreen} />
        <Stack.Screen name="LeadDetail" component={LeadDetailScreen} />
        <Stack.Screen name="Subscription" component={SubscriptionScreen} />
        <Stack.Screen name="Pricing" component={PricingScreen} />
        <Stack.Screen name="ManageSubscription" component={ManageSubscriptionScreen} />
        <Stack.Screen name="BillingHistory" component={BillingHistoryScreen} />
      </Stack.Navigator>
    </NavigationContainer>
  );
};
