import React, { useState, useEffect } from 'react';
import { 
  View, Text, StyleSheet, ScrollView, TouchableOpacity, 
  RefreshControl, Alert 
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';

export default function DashboardScreen({ navigation }) {
  const [userName, setUserName] = useState('');
  const [caloriesBurned, setCaloriesBurned] = useState(0);
  const [waterIntake, setWaterIntake] = useState(0);
  const [calorieIntake, setCalorieIntake] = useState(0);
  const [steps, setSteps] = useState(0);
  const [refreshing, setRefreshing] = useState(false);
  const [greeting, setGreeting] = useState('');

  const waterTarget = 3000;
  const calorieTarget = 2000;

  useEffect(() => {
    loadUserData();
    loadStats();
    setGreetingMessage();
  }, []);

  const setGreetingMessage = () => {
    const hour = new Date().getHours();
    if (hour < 12) setGreeting('Good Morning');
    else if (hour < 17) setGreeting('Good Afternoon');
    else setGreeting('Good Evening');
  };

  const loadUserData = async () => {
    try {
      const userData = await AsyncStorage.getItem('user');
      if (userData) {
        const user = JSON.parse(userData);
        setUserName(user.name || 'User');
      }
    } catch (error) {
      console.error('Error loading user:', error);
    }
  };

  const loadStats = async () => {
    try {
      const calories = await AsyncStorage.getItem('totalCalories');
      const water = await AsyncStorage.getItem('totalWater');
      const food = await AsyncStorage.getItem('totalFoodCalories');
      const stepCount = await AsyncStorage.getItem('steps');
      
      setCaloriesBurned(calories ? parseInt(calories) : 0);
      setWaterIntake(water ? parseInt(water) : 0);
      setCalorieIntake(food ? parseInt(food) : 0);
      setSteps(stepCount ? parseInt(stepCount) : 0);
    } catch (error) {
      console.error('Error loading stats:', error);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadStats();
    setRefreshing(false);
  };

  const resetDailyTracker = () => {
    Alert.alert(
      'Reset Daily Tracker',
      'Are you sure you want to reset all today\'s progress?',
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Reset', 
          style: 'destructive',
          onPress: async () => {
            await AsyncStorage.setItem('totalCalories', '0');
            await AsyncStorage.setItem('totalWater', '0');
            await AsyncStorage.setItem('totalFoodCalories', '0');
            await AsyncStorage.setItem('steps', '0');
            await loadStats();
            Alert.alert('Success', 'All trackers reset for today!');
          }
        }
      ]
    );
  };

  const getWaterPercentage = () => {
    return (waterIntake / waterTarget) * 100;
  };

  const getCaloriePercentage = () => {
    return (calorieIntake / calorieTarget) * 100;
  };

  return (
    <ScrollView 
      style={styles.container}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
      showsVerticalScrollIndicator={false}
    >
      {/* Welcome Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.greeting}>{greeting}</Text>
          <Text style={styles.welcomeText}>Welcome Back, {userName}!</Text>
          <Text style={styles.subText}>Track your daily health and fitness metrics</Text>
        </View>
        <TouchableOpacity style={styles.notificationIcon} onPress={() => navigation.navigate('Profile')}>
          <Ionicons name="person-circle" size={50} color="#fff" />
        </TouchableOpacity>
      </View>

      {/* Main Stats Cards */}
      <View style={styles.statsGrid}>
        <View style={[styles.statCard, styles.cardCalories]}>
          <View style={styles.cardHeader}>
            <Ionicons name="flame" size={28} color="#fff" />
            <Text style={styles.cardValue}>{caloriesBurned}</Text>
          </View>
          <Text style={styles.cardLabel}>Calories Burned</Text>
          <Text style={styles.cardSubLabel}>🔥 Active Energy Logs</Text>
        </View>

        <View style={[styles.statCard, styles.cardDiet]}>
          <View style={styles.cardHeader}>
            <Ionicons name="restaurant" size={28} color="#fff" />
            <Text style={styles.cardValue}>{calorieIntake}</Text>
          </View>
          <Text style={styles.cardLabel}>Diet Intake</Text>
          <Text style={styles.cardSubLabel}>🍽️ {Math.round(getCaloriePercentage())}% of {calorieTarget} kcal</Text>
          <View style={styles.progressBar}>
            <View style={[styles.progressFill, { width: `${Math.min(getCaloriePercentage(), 100)}%`, backgroundColor: '#FFD700' }]} />
          </View>
        </View>
      </View>

      {/* Steps Card */}
      <View style={styles.stepsCard}>
        <View style={styles.stepsHeader}>
          <Ionicons name="walk" size={28} color="#4A90E2" />
          <Text style={styles.stepsTitle}>Daily Steps</Text>
        </View>
        <Text style={styles.stepsValue}>{steps.toLocaleString()}</Text>
        <Text style={styles.stepsTarget}>Target: 10,000 steps</Text>
        <View style={styles.progressBar}>
          <View style={[styles.progressFill, { width: `${Math.min((steps / 10000) * 100, 100)}%`, backgroundColor: '#4A90E2' }]} />
        </View>
      </View>

      {/* Hydration Section */}
      <View style={styles.hydrationCard}>
        <View style={styles.sectionHeader}>
          <Ionicons name="water" size={24} color="#4A90E2" />
          <Text style={styles.sectionTitle}>Hydration Status</Text>
        </View>
        <View style={styles.hydrationCircle}>
          <View style={styles.circleProgress}>
            <Text style={styles.hydrationPercent}>{Math.round(getWaterPercentage())}%</Text>
            <Text style={styles.hydrationAmount}>{waterIntake} / {waterTarget} ml</Text>
          </View>
        </View>
        <View style={styles.hydrationButtons}>
          <TouchableOpacity 
            style={styles.waterButton}
            onPress={async () => {
              const newWater = waterIntake + 250;
              await AsyncStorage.setItem('totalWater', newWater.toString());
              loadStats();
            }}
          >
            <Ionicons name="water" size={20} color="#4A90E2" />
            <Text style={styles.waterButtonText}>+250 ml</Text>
          </TouchableOpacity>
          <TouchableOpacity 
            style={styles.waterButton}
            onPress={async () => {
              const newWater = waterIntake + 500;
              await AsyncStorage.setItem('totalWater', newWater.toString());
              loadStats();
            }}
          >
            <Ionicons name="water" size={20} color="#4A90E2" />
            <Text style={styles.waterButtonText}>+500 ml</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Quick Actions */}
      <View style={styles.quickActions}>
        <Text style={styles.sectionTitle}>Quick Actions</Text>
        <View style={styles.actionsGrid}>
          <TouchableOpacity 
            style={styles.actionCard}
            onPress={() => navigation.navigate('Diet')}
          >
            <Ionicons name="restaurant-outline" size={32} color="#FF6347" />
            <Text style={styles.actionText}>Log Meal</Text>
          </TouchableOpacity>
          <TouchableOpacity 
            style={styles.actionCard}
            onPress={() => navigation.navigate('Plans')}
          >
            <Ionicons name="barbell-outline" size={32} color="#FF6347" />
            <Text style={styles.actionText}>Workout</Text>
          </TouchableOpacity>
          <TouchableOpacity 
            style={styles.actionCard}
            onPress={() => navigation.navigate('Water')}
          >
            <Ionicons name="water-outline" size={32} color="#FF6347" />
            <Text style={styles.actionText}>Drink Water</Text>
          </TouchableOpacity>
          <TouchableOpacity 
            style={styles.actionCard}
            onPress={resetDailyTracker}
          >
            <Ionicons name="refresh-outline" size={32} color="#dc3545" />
            <Text style={[styles.actionText, { color: '#dc3545' }]}>Reset Day</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Today's Quote */}
      <View style={styles.quoteCard}>
        <Ionicons name="quote" size={24} color="#FF6347" />
        <Text style={styles.quoteText}>
          "The only bad workout is the one that didn't happen. Keep pushing forward!"
        </Text>
        <Text style={styles.quoteAuthor}>- Fitness Motivation</Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa',
  },
  header: {
    backgroundColor: '#FF6347',
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 30,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderBottomLeftRadius: 25,
    borderBottomRightRadius: 25,
  },
  greeting: {
    fontSize: 14,
    color: '#fff',
    opacity: 0.9,
  },
  welcomeText: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#fff',
    marginTop: 5,
  },
  subText: {
    fontSize: 13,
    color: '#fff',
    opacity: 0.8,
    marginTop: 5,
  },
  notificationIcon: {
    padding: 5,
  },
  statsGrid: {
    flexDirection: 'row',
    marginHorizontal: 15,
    marginTop: -20,
    gap: 15,
  },
  statCard: {
    flex: 1,
    borderRadius: 15,
    padding: 15,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  cardCalories: {
    backgroundColor: '#FF6347',
  },
  cardDiet: {
    backgroundColor: '#2C3E50',
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  cardValue: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#fff',
  },
  cardLabel: {
    fontSize: 14,
    color: '#fff',
    opacity: 0.9,
    marginTop: 10,
  },
  cardSubLabel: {
    fontSize: 11,
    color: '#fff',
    opacity: 0.7,
    marginTop: 4,
  },
  progressBar: {
    height: 6,
    backgroundColor: 'rgba(255,255,255,0.3)',
    borderRadius: 3,
    marginTop: 8,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 3,
  },
  stepsCard: {
    backgroundColor: '#fff',
    marginHorizontal: 15,
    marginTop: 15,
    padding: 15,
    borderRadius: 15,
    elevation: 2,
  },
  stepsHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 10,
  },
  stepsTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
  },
  stepsValue: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#4A90E2',
  },
  stepsTarget: {
    fontSize: 12,
    color: '#666',
    marginTop: 5,
  },
  hydrationCard: {
    backgroundColor: '#fff',
    marginHorizontal: 15,
    marginTop: 15,
    padding: 15,
    borderRadius: 15,
    elevation: 2,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 15,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
  },
  hydrationCircle: {
    alignItems: 'center',
    marginVertical: 15,
  },
  circleProgress: {
    alignItems: 'center',
  },
  hydrationPercent: {
    fontSize: 48,
    fontWeight: 'bold',
    color: '#4A90E2',
  },
  hydrationAmount: {
    fontSize: 14,
    color: '#666',
    marginTop: 5,
  },
  hydrationButtons: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 15,
    marginTop: 10,
  },
  waterButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#e8f4fd',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 25,
    gap: 8,
  },
  waterButtonText: {
    color: '#4A90E2',
    fontWeight: '600',
  },
  quickActions: {
    marginHorizontal: 15,
    marginTop: 15,
  },
  actionsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    marginTop: 10,
  },
  actionCard: {
    backgroundColor: '#fff',
    padding: 15,
    borderRadius: 15,
    alignItems: 'center',
    flex: 1,
    minWidth: '45%',
    elevation: 2,
  },
  actionText: {
    marginTop: 8,
    fontSize: 12,
    color: '#333',
    fontWeight: '500',
  },
  quoteCard: {
    backgroundColor: '#fff',
    marginHorizontal: 15,
    marginTop: 15,
    marginBottom: 30,
    padding: 20,
    borderRadius: 15,
    elevation: 2,
  },
  quoteText: {
    fontSize: 14,
    color: '#555',
    fontStyle: 'italic',
    marginTop: 10,
    lineHeight: 20,
  },
  quoteAuthor: {
    fontSize: 12,
    color: '#999',
    marginTop: 10,
    textAlign: 'right',
  },
});