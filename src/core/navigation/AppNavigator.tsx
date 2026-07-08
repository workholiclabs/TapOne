import React, { useEffect, useRef } from 'react';
import { NavigationContainer, NavigationContainerRef } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { useAuthStore } from '../../store/authStore';
import { AuthStack } from './AuthStack';
import { BottomTabNavigator } from './BottomTabNavigator';
import { SplashScreen } from '../../features/auth/screens/SplashScreen';
import { CardDetailScreen } from '../../features/cards/screens/CardDetailScreen';
import { EditCardScreen } from '../../features/cards/screens/EditCardScreen';
import { ShareCardScreen } from '../../features/share/screens/ShareCardScreen';
import { TemplatesScreen } from '../../features/templates/screens/TemplatesScreen';
import { SettingsScreen } from '../../features/settings/screens/SettingsScreen';

export type RootStackParamList = {
  Splash: undefined;
  Auth: undefined;
  Main: undefined;
  CardDetail: { cardId: string };
  EditCard: { cardId: string };
  ShareCard: { cardId: string };
  Templates: undefined;
  Settings: undefined;
};

const Stack = createNativeStackNavigator<RootStackParamList>();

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
    <NavigationContainer ref={navigationRef}>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        <Stack.Screen name="Splash" component={SplashScreen} />
        <Stack.Screen name="Auth" component={AuthStack} />
        <Stack.Screen name="Main" component={BottomTabNavigator} />
        <Stack.Screen name="CardDetail" component={CardDetailScreen} />
        <Stack.Screen name="EditCard" component={EditCardScreen} />
        <Stack.Screen name="ShareCard" component={ShareCardScreen} />
        <Stack.Screen name="Templates" component={TemplatesScreen} />
        <Stack.Screen name="Settings" component={SettingsScreen} />
      </Stack.Navigator>
    </NavigationContainer>
  );
};
