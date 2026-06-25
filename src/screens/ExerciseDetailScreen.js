import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';

export default function ExerciseDetailScreen({ route, navigation }) {
  const { exercise } = route.params;
  const [isCompleted, setIsCompleted] = useState(false);

  useEffect(() => {
    checkIfCompleted();
  }, []);

  const checkIfCompleted = async () => {
    try {
      const completed = await AsyncStorage.getItem(`exercise_${exercise.id}`);
      setIsCompleted(completed === 'true');
    } catch (error) {
      console.error('Error checking completion:', error);
    }
  };

  const handleComplete = async () => {
    try {
      // Mark exercise as completed
      await AsyncStorage.setItem(`exercise_${exercise.id}`, 'true');
      setIsCompleted(true);
      
      // Update total calories burned
      const currentCalories = await AsyncStorage.getItem('totalCalories');
      const newCalories = (currentCalories ? parseInt(currentCalories) : 0) + exercise.calories;
      await AsyncStorage.setItem('totalCalories', newCalories.toString());
      
      Alert.alert(
        '🎉 Congratulations!',
        `You completed ${exercise.name}! You burned ${exercise.calories} kcal.`,
        [{ text: 'Great!', onPress: () => navigation.goBack() }]
      );
    } catch (error) {
      console.error('Error saving completion:', error);
      Alert.alert('Error', 'Failed to save your progress. Please try again.');
    }
  };

  const getDifficultyColor = (difficulty) => {
    switch (difficulty) {
      case 'Easy': return '#27AE60';
      case 'Medium': return '#F39C12';
      case 'Hard': return '#E74C3C';
      default: return '#999';
    }
  };

  const getDifficultyIcon = (difficulty) => {
    switch (difficulty) {
      case 'Easy': return 'happy-outline';
      case 'Medium': return 'fitness-outline';
      case 'Hard': return 'flash-outline';
      default: return 'help-outline';
    }
  };

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      {/* Header Image Placeholder */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={28} color="#fff" />
        </TouchableOpacity>
        <Ionicons name="barbell" size={80} color="#fff" style={styles.headerIcon} />
      </View>

      {/* Exercise Title */}
      <View style={styles.titleContainer}>
        <Text style={styles.exerciseName}>{exercise.name}</Text>
        <View style={[styles.difficultyBadge, { backgroundColor: getDifficultyColor(exercise.difficulty) }]}>
          <Ionicons name={getDifficultyIcon(exercise.difficulty)} size={16} color="#fff" />
          <Text style={styles.difficultyText}>{exercise.difficulty}</Text>
        </View>
      </View>

      {/* Stats Cards */}
      <View style={styles.statsContainer}>
        <View style={styles.statCard}>
          <Ionicons name="time-outline" size={28} color="#FF6347" />
          <Text style={styles.statValue}>{exercise.duration}</Text>
          <Text style={styles.statLabel}>Duration</Text>
        </View>
        <View style={styles.statCard}>
          <Ionicons name="flame-outline" size={28} color="#FF6347" />
          <Text style={styles.statValue}>{exercise.calories}</Text>
          <Text style={styles.statLabel}>Calories</Text>
        </View>
        <View style={styles.statCard}>
          <Ionicons name="repeat-outline" size={28} color="#FF6347" />
          <Text style={styles.statValue}>{exercise.sets || 3}</Text>
          <Text style={styles.statLabel}>Sets</Text>
        </View>
      </View>

      {/* Description Section */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>📋 Description</Text>
        <Text style={styles.description}>{exercise.description}</Text>
      </View>

      {/* Instructions Section */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>📝 Instructions</Text>
        {exercise.instructions ? (
          exercise.instructions.map((instruction, index) => (
            <View key={index} style={styles.instructionItem}>
              <Ionicons name="checkmark-circle" size={22} color="#27AE60" />
              <Text style={styles.instructionText}>{instruction}</Text>
            </View>
          ))
        ) : (
          <View style={styles.instructionItem}>
            <Ionicons name="checkmark-circle" size={22} color="#27AE60" />
            <Text style={styles.instructionText}>Warm up for 5 minutes</Text>
          </View>
        )}
      </View>

      {/* Tips Section */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>💡 Pro Tips</Text>
        <View style={styles.tipCard}>
          <Ionicons name="bulb-outline" size={20} color="#F39C12" />
          <Text style={styles.tipText}>Maintain proper form to avoid injury</Text>
        </View>
        <View style={styles.tipCard}>
          <Ionicons name="water-outline" size={20} color="#4A90E2" />
          <Text style={styles.tipText}>Stay hydrated before, during, and after</Text>
        </View>
        <View style={styles.tipCard}>
          <Ionicons name="restaurant-outline" size={20} color="#27AE60" />
          <Text style={styles.tipText}>Eat protein-rich food within 30 minutes after workout</Text>
        </View>
      </View>

      {/* Complete Button */}
      {!isCompleted ? (
        <TouchableOpacity style={styles.completeButton} onPress={handleComplete}>
          <Ionicons name="checkmark-done" size={24} color="#fff" />
          <Text style={styles.completeButtonText}>Mark as Complete</Text>
        </TouchableOpacity>
      ) : (
        <View style={styles.completedContainer}>
          <Ionicons name="checkmark-circle" size={32} color="#27AE60" />
          <Text style={styles.completedText}>Exercise Completed! 🎉</Text>
        </View>
      )}

      {/* Similar Exercises (Bonus) */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>🔥 You May Also Like</Text>
        <TouchableOpacity style={styles.similarCard}>
          <View>
            <Text style={styles.similarTitle}>Full Body HIIT</Text>
            <Text style={styles.similarInfo}>20 mins • 250 kcal</Text>
          </View>
          <Ionicons name="arrow-forward" size={20} color="#FF6347" />
        </TouchableOpacity>
        <TouchableOpacity style={styles.similarCard}>
          <View>
            <Text style={styles.similarTitle}>Yoga for Beginners</Text>
            <Text style={styles.similarInfo}>15 mins • 80 kcal</Text>
          </View>
          <Ionicons name="arrow-forward" size={20} color="#FF6347" />
        </TouchableOpacity>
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
    height: 200,
    justifyContent: 'center',
    alignItems: 'center',
    borderBottomLeftRadius: 30,
    borderBottomRightRadius: 30,
    position: 'relative',
  },
  backButton: {
    position: 'absolute',
    top: 50,
    left: 20,
    zIndex: 10,
    backgroundColor: 'rgba(0,0,0,0.3)',
    padding: 8,
    borderRadius: 25,
  },
  headerIcon: {
    marginTop: 30,
  },
  titleContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginHorizontal: 20,
    marginTop: 20,
    marginBottom: 20,
  },
  exerciseName: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
    flex: 1,
  },
  difficultyBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    gap: 5,
  },
  difficultyText: {
    color: '#fff',
    fontWeight: '600',
    fontSize: 12,
  },
  statsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginHorizontal: 20,
    marginBottom: 25,
  },
  statCard: {
    backgroundColor: '#fff',
    paddingVertical: 15,
    paddingHorizontal: 20,
    borderRadius: 15,
    alignItems: 'center',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    minWidth: 90,
  },
  statValue: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#FF6347',
    marginTop: 8,
  },
  statLabel: {
    fontSize: 12,
    color: '#666',
    marginTop: 4,
  },
  section: {
    marginHorizontal: 20,
    marginBottom: 25,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 12,
  },
  description: {
    fontSize: 15,
    color: '#555',
    lineHeight: 22,
  },
  instructionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
    gap: 10,
  },
  instructionText: {
    fontSize: 14,
    color: '#555',
    flex: 1,
  },
  tipCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    padding: 12,
    borderRadius: 10,
    marginBottom: 10,
    gap: 10,
    elevation: 1,
  },
  tipText: {
    fontSize: 13,
    color: '#555',
    flex: 1,
  },
  completeButton: {
    backgroundColor: '#27AE60',
    marginHorizontal: 20,
    paddingVertical: 16,
    borderRadius: 25,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 10,
    marginBottom: 20,
    elevation: 3,
  },
  completeButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  completedContainer: {
    backgroundColor: '#e8f8f5',
    marginHorizontal: 20,
    paddingVertical: 16,
    borderRadius: 25,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 10,
    marginBottom: 20,
  },
  completedText: {
    color: '#27AE60',
    fontSize: 16,
    fontWeight: 'bold',
  },
  similarCard: {
    backgroundColor: '#fff',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 15,
    borderRadius: 12,
    marginBottom: 10,
    elevation: 1,
  },
  similarTitle: {
    fontSize: 15,
    fontWeight: '600',
    color: '#333',
  },
  similarInfo: {
    fontSize: 12,
    color: '#666',
    marginTop: 4,
  },
});