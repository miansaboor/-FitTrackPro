import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import { View, Text } from 'react-native';

// 🚀 Core Screens Implementation Imports
import DashboardScreen from '../screens/DashboardScreen';
import DietLogScreen from '../screens/DietLogScreen';
import WaterTrackerScreen from '../screens/WaterTrackerScreen';
import AnalyticsScreen from '../screens/AnalyticsScreen';

// 💡 Placeholder Views for Missing Modules (Plans & Profile)
function PlansScreen() { 
  return (
    <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#F4F6F9' }}>
      <Text style={{ fontSize: 16, fontWeight: '600', color: '#6C757D' }}>Fitness Plans Module Active</Text>
    </View>
  ); 
}

function ProfileScreen() { 
  return (
    <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#F4F6F9' }}>
      <Text style={{ fontSize: 16, fontWeight: '600', color: '#6C757D' }}>User Profile Module Active</Text>
    </View>
  ); 
}

const Tab = createBottomTabNavigator();

export default function AppNavigator() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        // 1. Saari screens ka top header open kiya taake notch wala issue na aaye
        headerShown: true,
        headerStyle: {
          backgroundColor: '#FFFFFF', // Clean white background
          elevation: 2,               // Android line shadow
          shadowOpacity: 0.08,        // iOS border thin line
          height: 60,
        },
        headerTintColor: '#1A1A1A',    // Header text color
        headerTitleStyle: {
          fontWeight: '800',           // Bold title appearance
          fontSize: 18,
          letterSpacing: 0.2,
        },
        headerTitleAlign: 'left',
        headerLeftContainerStyle: { paddingLeft: 16 },
        
        // 2. Tab Bottom Bar UI Styling
        tabBarActiveTintColor: '#FF5722',
        tabBarInactiveTintColor: '#6C757D',
        tabBarStyle: {
          backgroundColor: '#FFFFFF',
          height: 64,
          paddingBottom: 10,
          paddingTop: 8,
          borderTopWidth: 1,
          borderTopColor: '#E9ECEF',
          elevation: 8,
        },
        tabBarLabelStyle: {
          fontSize: 11,
          fontWeight: '600',
        },
        
        // 3. Dynamic Bottom Tab Icons Logic
        tabBarIcon: ({ color, size, focused }) => {
          let iconName;

          if (route.name === 'Home') {
            iconName = focused ? 'home' : 'home-outline';
          } else if (route.name === 'Plans') {
            iconName = focused ? 'heart' : 'heart-outline';
          } else if (route.name === 'Diet') {
            iconName = focused ? 'nutrition' : 'nutrition-outline';
          } else if (route.name === 'Water') {
            iconName = focused ? 'water' : 'water-outline';
          } else if (route.name === 'Analytics') {
            iconName = focused ? 'stats-chart' : 'stats-chart-outline';
          } else if (route.name === 'Profile') {
            iconName = focused ? 'person' : 'person-outline';
          }

          return <Ionicons name={iconName} size={focused ? size + 2 : size} color={color} />;
        },
      })}
    >
      {/* 🛠️ Actual Screen Registry Tags (Ab brackets bilkul sahi close honge) */}
      <Tab.Screen 
        name="Home" 
        component={DashboardScreen} 
        options={{ title: 'FitTrack Pro' }} 
      />
      <Tab.Screen 
        name="Plans" 
        component={PlansScreen} 
        options={{ title: 'Fitness Blueprints' }} 
      />
      <Tab.Screen 
        name="Diet" 
        component={DietLogScreen} 
        options={{ title: 'Caloric Engine Log' }} 
      />
      <Tab.Screen 
        name="Water" 
        component={WaterTrackerScreen} 
        options={{ title: 'Fluid Counter Core' }} 
      />
      <Tab.Screen 
        name="Analytics" 
        component={AnalyticsScreen} 
        options={{ title: 'Performance Metrics' }} 
      />
      <Tab.Screen 
        name="Profile" 
        component={ProfileScreen} 
        options={{ title: 'User Parameters' }} 
      />
    </Tab.Navigator>
  );
}