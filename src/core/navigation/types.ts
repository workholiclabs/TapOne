import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { CompositeNavigationProp } from '@react-navigation/native';
import { RouteProp } from '@react-navigation/native';
import { RootStackParamList } from './AppNavigator';
import { AuthStackParamList } from './AuthStack';

export type RootStackNavProp<T extends keyof RootStackParamList> = NativeStackNavigationProp<RootStackParamList, T>;
export type RootStackRouteProp<T extends keyof RootStackParamList> = RouteProp<RootStackParamList, T>;

export type BottomTabParamList = {
  Home: undefined;
  Cards: undefined;
  Create: undefined;
  Leads: undefined;
  Profile: undefined;
};

export type BottomTabNavProp<T extends keyof BottomTabParamList> = CompositeNavigationProp<
  NativeStackNavigationProp<BottomTabParamList, T>,
  NativeStackNavigationProp<RootStackParamList>
>;
export type BottomTabRouteProp<T extends keyof BottomTabParamList> = RouteProp<BottomTabParamList, T>;

export type AuthNavProp<T extends keyof AuthStackParamList> = NativeStackNavigationProp<AuthStackParamList, T>;
export type AuthRouteProp<T extends keyof AuthStackParamList> = RouteProp<AuthStackParamList, T>;
