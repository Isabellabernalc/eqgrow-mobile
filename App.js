import { useEffect, useRef } from 'react';
import { ActivityIndicator, View, Text } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import * as Notifications from 'expo-notifications';

import { AuthProvider, useAuth } from './src/context/AuthContext';
import { registerForPushNotifications } from './src/services/notifications';

import LoginScreen from './src/screens/LoginScreen';
import DashboardScreen from './src/screens/DashboardScreen';
import WorkersScreen from './src/screens/WorkersScreen';
import PlansScreen from './src/screens/PlansScreen';
import ProfileScreen from './src/screens/ProfileScreen';

const Tab = createBottomTabNavigator();

const tabIcon = { Dashboard: '⚡', Workers: '🖥️', Planes: '📦', Perfil: '👤' };

function TabIcon({ name, focused }) {
  return <Text style={{ fontSize: 20, opacity: focused ? 1 : 0.5 }}>{tabIcon[name]}</Text>;
}

function AppNavigator() {
  const { user, loading } = useAuth();
  const notifListener = useRef();

  useEffect(() => {
    if (user) registerForPushNotifications();

    notifListener.current = Notifications.addNotificationReceivedListener(n => {
      console.log('Push recibido:', n);
    });

    return () => {
      if (notifListener.current) Notifications.removeNotificationSubscription(notifListener.current);
    };
  }, [user]);

  if (loading) {
    return (
      <View style={{ flex: 1, backgroundColor: '#0d0a1a', justifyContent: 'center', alignItems: 'center' }}>
        <Text style={{ fontSize: 48, marginBottom: 20 }}>⚡</Text>
        <ActivityIndicator size="large" color="#4B3FD8" />
      </View>
    );
  }

  if (!user) return <LoginScreen />;

  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        tabBarIcon: ({ focused }) => <TabIcon name={route.name} focused={focused} />,
        tabBarStyle: { backgroundColor: '#1a1040', borderTopColor: '#2d1f5e', borderTopWidth: 1, paddingBottom: 8, paddingTop: 6, height: 72 },
        tabBarActiveTintColor: '#8B7FFF',
        tabBarInactiveTintColor: '#4a3d7a',
        tabBarLabelStyle: { fontSize: 11, fontWeight: '600' },
        headerStyle: { backgroundColor: '#1a1040', borderBottomColor: '#2d1f5e', borderBottomWidth: 1 },
        headerTintColor: '#fff',
        headerTitleStyle: { fontWeight: '800', fontSize: 18 },
        headerRight: () => <Text style={{ color: '#8B7FFF', fontSize: 20, marginRight: 16 }}>⚡</Text>,
      })}
    >
      <Tab.Screen name="Dashboard" component={DashboardScreen} options={{ title: 'Dashboard' }} />
      <Tab.Screen name="Workers" component={WorkersScreen} options={{ title: 'Workers' }} />
      <Tab.Screen name="Planes" component={PlansScreen} options={{ title: 'Planes' }} />
      <Tab.Screen name="Perfil" component={ProfileScreen} options={{ title: 'Mi Perfil' }} />
    </Tab.Navigator>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <NavigationContainer>
        <AppNavigator />
      </NavigationContainer>
    </AuthProvider>
  );
}
