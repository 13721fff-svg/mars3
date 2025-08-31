import React, { useEffect } from 'react';
import { StatusBar } from 'expo-status-bar';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import * as Notifications from 'expo-notifications';

import HomeScreen from './src/screens/HomeScreen';
import TransportScreen from './src/screens/TransportScreen';
import UtilitiesScreen from './src/screens/UtilitiesScreen';
import MapScreen from './src/screens/MapScreen';
import PetitionsScreen from './src/screens/PetitionsScreen';
import { AuthProvider } from './src/contexts/AuthContext';
import { NotificationProvider } from './src/contexts/NotificationContext';

const Tab = createBottomTabNavigator();

// Configure notifications
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: true,
  }),
});

export default function App() {
  useEffect(() => {
    // Register for push notifications
    registerForPushNotificationsAsync();
  }, []);

  const registerForPushNotificationsAsync = async () => {
    const { status: existingStatus } = await Notifications.getPermissionsAsync();
    let finalStatus = existingStatus;
    
    if (existingStatus !== 'granted') {
      const { status } = await Notifications.requestPermissionsAsync();
      finalStatus = status;
    }
    
    if (finalStatus !== 'granted') {
      console.log('Failed to get push token for push notification!');
      return;
    }
    
    const token = (await Notifications.getExpoPushTokenAsync()).data;
    console.log('Push token:', token);
  };

  return (
    <AuthProvider>
      <NotificationProvider>
        <NavigationContainer>
          <StatusBar style="dark" />
          <Tab.Navigator
            screenOptions={({ route }) => ({
              tabBarIcon: ({ focused, color, size }) => {
                let iconName: string;

                switch (route.name) {
                  case 'Home':
                    iconName = focused ? 'home' : 'home-outline';
                    break;
                  case 'Transport':
                    iconName = focused ? 'bus' : 'bus-outline';
                    break;
                  case 'Utilities':
                    iconName = focused ? 'card' : 'card-outline';
                    break;
                  case 'Map':
                    iconName = focused ? 'map' : 'map-outline';
                    break;
                  case 'Petitions':
                    iconName = focused ? 'document-text' : 'document-text-outline';
                    break;
                  default:
                    iconName = 'circle';
                }

                return <Ionicons name={iconName as any} size={size} color={color} />;
              },
              tabBarActiveTintColor: '#3B82F6',
              tabBarInactiveTintColor: 'gray',
              tabBarStyle: {
                backgroundColor: 'white',
                borderTopWidth: 1,
                borderTopColor: '#E5E7EB',
                paddingBottom: 5,
                paddingTop: 5,
                height: 60,
              },
              headerStyle: {
                backgroundColor: '#3B82F6',
              },
              headerTintColor: 'white',
              headerTitleStyle: {
                fontWeight: 'bold',
              },
            })}
          >
            <Tab.Screen 
              name="Home" 
              component={HomeScreen} 
              options={{ 
                title: 'Головна',
                headerTitle: 'МАРС - Міська платформа' 
              }} 
            />
            <Tab.Screen 
              name="Transport" 
              component={TransportScreen} 
              options={{ title: 'Транспорт' }} 
            />
            <Tab.Screen 
              name="Utilities" 
              component={UtilitiesScreen} 
              options={{ title: 'Комунальні' }} 
            />
            <Tab.Screen 
              name="Map" 
              component={MapScreen} 
              options={{ title: 'Карта' }} 
            />
            <Tab.Screen 
              name="Petitions" 
              component={PetitionsScreen} 
              options={{ title: 'Петиції' }} 
            />
          </Tab.Navigator>
        </NavigationContainer>
      </NotificationProvider>
    </AuthProvider>
  );
}