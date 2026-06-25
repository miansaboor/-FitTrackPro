import React, { useState, useEffect } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  RefreshControl, Dimensions
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';

const { width } = Dimensions.get('window');

export default function ProgressScreen() {
  const [refreshing, setRefreshing] = useState(false);
  const [stats, setStats] = useState({
    caloriesBurned: 0,
    waterIntake: 0,
    calorieIntake: 0,
    steps: 0,
    workoutsCompleted: 0,
    mealsLogged: 0,
  });
  
  const [weeklyData, setWeeklyData] = useState({
    calories: [0, 0, 0, 0, 0, 0, 0],
    water: [0, 0, 0, 0, 0, 0, 0],
  });
  
  const [selectedPeriod, setSelectedPeriod] = useState('week'); // week, month
  const [achievements, setAchievements] = useState([]);

  const weekDays = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

  useEffect(() => {
    loadStats();
    loadWeeklyData();
    checkAchievements();
  }, []);

  const loadStats = async () => {
    try {
      const calories = await AsyncStorage.getItem('totalCalories');
      const water = await AsyncStorage.getItem('totalWater');
      const food = await AsyncStorage.getItem('totalFoodCalories');
      const steps = await AsyncStorage.getItem('steps');
      const workouts = await AsyncStorage.getItem('completedWorkouts');
      const meals = await AsyncStorage.getItem('meals');

      setStats({
        caloriesBurned: calories ? parseInt(calories) : 0,
        waterIntake: water ? parseInt(water) : 0,
        calorieIntake: food ? parseInt(food) : 0,
        steps: steps ? parseInt(steps) : 0,
        workoutsCompleted: workouts ? JSON.parse(workouts).length : 0,
        mealsLogged: meals ? JSON.parse(meals).length : 0,
      });
    } catch (error) {
      console.error('Error loading stats:', error);
    }
  };

  const loadWeeklyData = async () => {
    try {
      const weekCalories = await AsyncStorage.getItem('weeklyCalories');
      const weekWater = await AsyncStorage.getItem('weeklyWater');
      
      if (weekCalories) setWeeklyData(prev => ({ ...prev, calories: JSON.parse(weekCalories) }));
      if (weekWater) setWeeklyData(prev => ({ ...prev, water: JSON.parse(weekWater) }));
    } catch (error) {
      console.error('Error loading weekly data:', error);
    }
  };

  const checkAchievements = async () => {
    const newAchievements = [];
    
    // Check achievements based on stats
    if (stats.caloriesBurned >= 1000) {
      newAchievements.push({ id: 1, name: 'Calorie Crusher', icon: '🔥', description: 'Burned 1000+ calories', unlocked: true });
    }
    if (stats.waterIntake >= 3000) {
      newAchievements.push({ id: 2, name: 'Hydration Hero', icon: '💧', description: 'Drank 3L+ water', unlocked: true });
    }
    if (stats.workoutsCompleted >= 5) {
      newAchievements.push({ id: 3, name: 'Workout Warrior', icon: '💪', description: 'Completed 5+ workouts', unlocked: true });
    }
    if (stats.mealsLogged >= 10) {
      newAchievements.push({ id: 4, name: 'Meal Master', icon: '🍽️', description: 'Logged 10+ meals', unlocked: true });
    }
    if (stats.steps >= 10000) {
      newAchievements.push({ id: 5, name: 'Step Star', icon: '👟', description: 'Walked 10,000+ steps', unlocked: true });
    }
    
    setAchievements(newAchievements);
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadStats();
    await loadWeeklyData();
    await checkAchievements();
    setRefreshing(false);
  };

  const getCalorieProgress = () => {
    return Math.min((stats.caloriesBurned / 2000) * 100, 100);
  };

  const getWaterProgress = () => {
    return Math.min((stats.waterIntake / 3000) * 100, 100);
  };

  const getCalorieIntakeProgress = () => {
    return Math.min((stats.calorieIntake / 2000) * 100, 100);
  };

  const getStepProgress = () => {
    return Math.min((stats.steps / 10000) * 100, 100);
  };

  const getMaxChartValue = () => {
    if (selectedPeriod === 'week') {
      const maxCal = Math.max(...weeklyData.calories, 1);
      const maxWater = Math.max(...weeklyData.water, 100);
      return Math.max(maxCal, maxWater / 10);
    }
    return 500;
  };

  return (
    <ScrollView 
      style={styles.container}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
      showsVerticalScrollIndicator={false}
    >
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Performance Analytics</Text>
        <Text style={styles.headerSubtitle}>Real-time statistical evaluation of your fitness data</Text>
      </View>

      {/* Period Selector */}
      <View style={styles.periodSelector}>
        <TouchableOpacity 
          style={[styles.periodButton, selectedPeriod === 'week' && styles.periodButtonActive]}
          onPress={() => setSelectedPeriod('week')}
        >
          <Text style={[styles.periodText, selectedPeriod === 'week' && styles.periodTextActive]}>This Week</Text>
        </TouchableOpacity>
        <TouchableOpacity 
          style={[styles.periodButton, selectedPeriod === 'month' && styles.periodButtonActive]}
          onPress={() => setSelectedPeriod('month')}
        >
          <Text style={[styles.periodText, selectedPeriod === 'month' && styles.periodTextActive]}>This Month</Text>
        </TouchableOpacity>
      </View>

      {/* Summary Stats Cards */}
      <View style={styles.summaryGrid}>
        <View style={styles.summaryCard}>
          <View style={[styles.cardIcon, { backgroundColor: '#FF634715' }]}>
            <Ionicons name="restaurant" size={24} color="#FF6347" />
          </View>
          <Text style={styles.cardValue}>{stats.mealsLogged}</Text>
          <Text style={styles.cardLabel}>Meals Logged</Text>
        </View>
        
        <View style={styles.summaryCard}>
          <View style={[styles.cardIcon, { backgroundColor: '#FF634715' }]}>
            <Ionicons name="flame" size={24} color="#FF6347" />
          </View>
          <Text style={styles.cardValue}>{stats.caloriesBurned}</Text>
          <Text style={styles.cardLabel}>Calories Burned</Text>
        </View>
        
        <View style={styles.summaryCard}>
          <View style={[styles.cardIcon, { backgroundColor: '#4A90E215' }]}>
            <Ionicons name="water" size={24} color="#4A90E2" />
          </View>
          <Text style={styles.cardValue}>{stats.waterIntake}</Text>
          <Text style={styles.cardLabel}>Water (ml)</Text>
        </View>
        
        <View style={styles.summaryCard}>
          <View style={[styles.cardIcon, { backgroundColor: '#27AE6015' }]}>
            <Ionicons name="walk" size={24} color="#27AE60" />
          </View>
          <Text style={styles.cardValue}>{stats.steps.toLocaleString()}</Text>
          <Text style={styles.cardLabel}>Steps</Text>
        </View>
      </View>

      {/* Target Accomplishments */}
      <View style={styles.targetsContainer}>
        <Text style={styles.sectionTitle}>Target Accomplishments</Text>
        
        <View style={styles.targetCard}>
          <View style={styles.targetHeader}>
            <Text style={styles.targetName}>🏃 Caloric Burn Metric</Text>
            <Text style={styles.targetPercent}>{Math.round(getCalorieProgress())}%</Text>
          </View>
          <View style={styles.progressBar}>
            <View style={[styles.progressFill, { width: `${getCalorieProgress()}%`, backgroundColor: '#FF6347' }]} />
          </View>
          <Text style={styles.targetDetail}>{stats.caloriesBurned} / 2000 kcal</Text>
        </View>

        <View style={styles.targetCard}>
          <View style={styles.targetHeader}>
            <Text style={styles.targetName}>💧 Hydration Metric Ratio</Text>
            <Text style={styles.targetPercent}>{Math.round(getWaterProgress())}%</Text>
          </View>
          <View style={styles.progressBar}>
            <View style={[styles.progressFill, { width: `${getWaterProgress()}%`, backgroundColor: '#4A90E2' }]} />
          </View>
          <Text style={styles.targetDetail}>{stats.waterIntake} / 3000 ml</Text>
        </View>

        <View style={styles.targetCard}>
          <View style={styles.targetHeader}>
            <Text style={styles.targetName}>🍽️ Caloric Intake Ratio</Text>
            <Text style={styles.targetPercent}>{Math.round(getCalorieIntakeProgress())}%</Text>
          </View>
          <View style={styles.progressBar}>
            <View style={[styles.progressFill, { width: `${getCalorieIntakeProgress()}%`, backgroundColor: '#F39C12' }]} />
          </View>
          <Text style={styles.targetDetail}>{stats.calorieIntake} / 2000 kcal</Text>
        </View>

        <View style={styles.targetCard}>
          <View style={styles.targetHeader}>
            <Text style={styles.targetName}>👟 Daily Step Ratio</Text>
            <Text style={styles.targetPercent}>{Math.round(getStepProgress())}%</Text>
          </View>
          <View style={styles.progressBar}>
            <View style={[styles.progressFill, { width: `${getStepProgress()}%`, backgroundColor: '#27AE60' }]} />
          </View>
          <Text style={styles.targetDetail}>{stats.steps.toLocaleString()} / 10,000 steps</Text>
        </View>
      </View>

      {/* Weekly Chart */}
      <View style={styles.chartContainer}>
        <Text style={styles.sectionTitle}>Weekly Overview</Text>
        <View style={styles.chartCard}>
          <View style={styles.chartLegend}>
            <View style={styles.legendItem}>
              <View style={[styles.legendColor, { backgroundColor: '#FF6347' }]} />
              <Text style={styles.legendText}>Calories Burned</Text>
            </View>
            <View style={styles.legendItem}>
              <View style={[styles.legendColor, { backgroundColor: '#4A90E2' }]} />
              <Text style={styles.legendText}>Water (L)</Text>
            </View>
          </View>
          
          <View style={styles.chartBars}>
            {weekDays.map((day, index) => {
              const calHeight = (weeklyData.calories[index] / getMaxChartValue()) * 120;
              const waterHeight = (weeklyData.water[index] / getMaxChartValue()) * 80;
              return (
                <View key={index} style={styles.chartBarItem}>
                  <View style={styles.barGroup}>
                    <View style={[styles.bar, { height: Math.max(calHeight, 4), backgroundColor: '#FF6347' }]} />
                    <View style={[styles.bar, { height: Math.max(waterHeight, 4), backgroundColor: '#4A90E2', marginTop: 4 }]} />
                  </View>
                  <Text style={styles.chartLabel}>{day}</Text>
                </View>
              );
            })}
          </View>
        </View>
      </View>

      {/* Achievements Section */}
      <View style={styles.achievementsContainer}>
        <Text style={styles.sectionTitle}>🏆 Achievements</Text>
        {achievements.length === 0 ? (
          <View style={styles.emptyAchievement}>
            <Ionicons name="trophy-outline" size={40} color="#ccc" />
            <Text style={styles.emptyText}>Complete more activities to unlock achievements!</Text>
          </View>
        ) : (
          achievements.map((achievement) => (
            <View key={achievement.id} style={styles.achievementCard}>
              <Text style={styles.achievementIcon}>{achievement.icon}</Text>
              <View style={styles.achievementInfo}>
                <Text style={styles.achievementName}>{achievement.name}</Text>
                <Text style={styles.achievementDesc}>{achievement.description}</Text>
              </View>
              <Ionicons name="checkmark-circle" size={24} color="#27AE60" />
            </View>
          ))
        )}
      </View>

      {/* System Insights */}
      <View style={styles.insightsContainer}>
        <Text style={styles.sectionTitle}>💡 System Insights</Text>
        <View style={styles.insightCard}>
          <Ionicons name="bulb-outline" size={22} color="#F39C12" />
          <Text style={styles.insightText}>
            {stats.waterIntake < 2000 
              ? "Your fluid hydration input parameter levels are low today. Try logging more glasses to stabilize energy levels."
              : stats.caloriesBurned < 500
              ? "Your activity levels are below target. Consider adding a quick 15-minute workout to boost your metabolism."
              : stats.calorieIntake > 2500
              ? "Your caloric intake is above target. Consider lighter meal options for better balance."
              : "Great progress! You're on track to meet all your fitness goals. Keep up the consistency!"}
          </Text>
        </View>
      </View>

      {/* Recommendations */}
      <View style={styles.recommendationsContainer}>
        <Text style={styles.sectionTitle}>📋 Recommendations</Text>
        <View style={styles.recommendCard}>
          <Ionicons name="checkbox-outline" size={20} color="#27AE60" />
          <Text style={styles.recommendText}>• Drink 2-3 glasses of water before noon</Text>
        </View>
        <View style={styles.recommendCard}>
          <Ionicons name="checkbox-outline" size={20} color="#27AE60" />
          <Text style={styles.recommendText}>• Aim for 30 minutes of activity daily</Text>
        </View>
        <View style={styles.recommendCard}>
          <Ionicons name="checkbox-outline" size={20} color="#27AE60" />
          <Text style={styles.recommendText}>• Include protein in every meal</Text>
        </View>
        <View style={styles.recommendCard}>
          <Ionicons name="checkbox-outline" size={20} color="#27AE60" />
          <Text style={styles.recommendText}>• Take the stairs instead of elevator</Text>
        </View>
      </View>

      <View style={{ height: 30 }} />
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
    paddingBottom: 25,
    borderBottomLeftRadius: 25,
    borderBottomRightRadius: 25,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#fff',
  },
  headerSubtitle: {
    fontSize: 14,
    color: '#fff',
    opacity: 0.9,
    marginTop: 5,
  },
  periodSelector: {
    flexDirection: 'row',
    marginHorizontal: 15,
    marginTop: 15,
    backgroundColor: '#fff',
    borderRadius: 25,
    padding: 4,
    elevation: 2,
  },
  periodButton: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 21,
    alignItems: 'center',
  },
  periodButtonActive: {
    backgroundColor: '#FF6347',
  },
  periodText: {
    fontSize: 14,
    color: '#666',
    fontWeight: '600',
  },
  periodTextActive: {
    color: '#fff',
  },
  summaryGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginHorizontal: 15,
    marginTop: 15,
    gap: 12,
  },
  summaryCard: {
    flex: 1,
    minWidth: '45%',
    backgroundColor: '#fff',
    padding: 15,
    borderRadius: 15,
    alignItems: 'center',
    elevation: 2,
  },
  cardIcon: {
    width: 50,
    height: 50,
    borderRadius: 25,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 10,
  },
  cardValue: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#333',
  },
  cardLabel: {
    fontSize: 12,
    color: '#666',
    marginTop: 4,
  },
  targetsContainer: {
    marginHorizontal: 15,
    marginTop: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 12,
  },
  targetCard: {
    backgroundColor: '#fff',
    padding: 15,
    borderRadius: 12,
    marginBottom: 12,
    elevation: 1,
  },
  targetHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  targetName: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
  },
  targetPercent: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#FF6347',
  },
  progressBar: {
    height: 8,
    backgroundColor: '#f0f0f0',
    borderRadius: 4,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 4,
  },
  targetDetail: {
    fontSize: 11,
    color: '#999',
    marginTop: 6,
  },
  chartContainer: {
    marginHorizontal: 15,
    marginTop: 20,
  },
  chartCard: {
    backgroundColor: '#fff',
    padding: 15,
    borderRadius: 15,
    elevation: 2,
  },
  chartLegend: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 20,
    marginBottom: 15,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  legendColor: {
    width: 12,
    height: 12,
    borderRadius: 6,
  },
  legendText: {
    fontSize: 11,
    color: '#666',
  },
  chartBars: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
  },
  chartBarItem: {
    alignItems: 'center',
    flex: 1,
  },
  barGroup: {
    alignItems: 'center',
    height: 140,
    justifyContent: 'flex-end',
  },
  bar: {
    width: 25,
    borderRadius: 6,
  },
  chartLabel: {
    fontSize: 10,
    color: '#999',
    marginTop: 8,
  },
  achievementsContainer: {
    marginHorizontal: 15,
    marginTop: 20,
  },
  emptyAchievement: {
    alignItems: 'center',
    paddingVertical: 30,
    backgroundColor: '#fff',
    borderRadius: 15,
  },
  emptyText: {
    fontSize: 13,
    color: '#999',
    marginTop: 10,
    textAlign: 'center',
  },
  achievementCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    padding: 12,
    borderRadius: 12,
    marginBottom: 8,
    elevation: 1,
  },
  achievementIcon: {
    fontSize: 32,
    marginRight: 12,
  },
  achievementInfo: {
    flex: 1,
  },
  achievementName: {
    fontSize: 15,
    fontWeight: 'bold',
    color: '#333',
  },
  achievementDesc: {
    fontSize: 11,
    color: '#666',
    marginTop: 2,
  },
  insightsContainer: {
    marginHorizontal: 15,
    marginTop: 20,
  },
  insightCard: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    padding: 15,
    borderRadius: 12,
    gap: 12,
    elevation: 1,
  },
  insightText: {
    flex: 1,
    fontSize: 13,
    color: '#555',
    lineHeight: 18,
  },
  recommendationsContainer: {
    marginHorizontal: 15,
    marginTop: 20,
  },
  recommendCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    padding: 12,
    borderRadius: 10,
    marginBottom: 8,
    gap: 10,
    elevation: 1,
  },
  recommendText: {
    fontSize: 13,
    color: '#555',
  },
});