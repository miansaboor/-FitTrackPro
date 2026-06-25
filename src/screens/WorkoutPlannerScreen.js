import React, { useState, useEffect } from 'react';
import { 
  View, Text, StyleSheet, ScrollView, TouchableOpacity, 
  TextInput, Modal, Alert 
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';

export default function WorkoutPlannerScreen({ navigation }) {
  const [exercises, setExercises] = useState([
    {
      id: 1,
      name: 'Push Up Challenge',
      description: 'Full upper body workout focusing on chest, shoulders, and triceps',
      duration: '15 mins',
      calories: 150,
      sets: 3,
      difficulty: 'Medium',
      category: 'Strength',
      instructions: [
        'Get into push-up position',
        'Lower your body until chest touches ground',
        'Push back up explosively',
        'Repeat for 12-15 reps',
        'Rest for 30 seconds between sets'
      ]
    },
    {
      id: 2,
      name: 'Cardio Blast',
      description: 'High intensity cardio for fat loss and endurance',
      duration: '20 mins',
      calories: 250,
      sets: 4,
      difficulty: 'Hard',
      category: 'Cardio',
      instructions: [
        'Jumping jacks - 30 sec',
        'High knees - 30 sec',
        'Burpees - 30 sec',
        'Mountain climbers - 30 sec',
        'Rest - 30 sec',
        'Repeat circuit 4 times'
      ]
    },
    {
      id: 3,
      name: 'Squat Mastery',
      description: 'Leg day workout focusing on quads, hamstrings, and glutes',
      duration: '12 mins',
      calories: 120,
      sets: 4,
      difficulty: 'Medium',
      category: 'Strength',
      instructions: [
        'Stand with feet shoulder-width apart',
        'Lower hips back and down',
        'Keep chest up and back straight',
        'Go down until thighs parallel to ground',
        'Push through heels to stand up',
        '15 reps per set'
      ]
    },
    {
      id: 4,
      name: 'Core Sculpt',
      description: 'Abdominal workout for a strong core',
      duration: '10 mins',
      calories: 90,
      sets: 3,
      difficulty: 'Easy',
      category: 'Core',
      instructions: [
        'Crunches - 15 reps',
        'Leg raises - 15 reps',
        'Plank - 30 seconds',
        'Russian twists - 20 reps',
        'Rest 20 seconds between exercises'
      ]
    },
    {
      id: 5,
      name: 'Plank Challenge',
      description: 'Core stability and endurance workout',
      duration: '8 mins',
      calories: 80,
      sets: 5,
      difficulty: 'Medium',
      category: 'Core',
      instructions: [
        'Front plank - 30 sec',
        'Side plank left - 30 sec',
        'Side plank right - 30 sec',
        'Reverse plank - 30 sec',
        'Rest 15 seconds',
        'Repeat circuit 3 times'
      ]
    },
    {
      id: 6,
      name: 'Burpee Madness',
      description: 'Full body explosive workout',
      duration: '15 mins',
      calories: 200,
      sets: 4,
      difficulty: 'Hard',
      category: 'Cardio',
      instructions: [
        'Start standing',
        'Drop into squat position',
        'Kick feet back into plank',
        'Do one push-up',
        'Jump feet back to squat',
        'Explosive jump up',
        '10 reps per set'
      ]
    },
    {
      id: 7,
      name: 'Lunges Routine',
      description: 'Leg and glute toning workout',
      duration: '12 mins',
      calories: 110,
      sets: 3,
      difficulty: 'Easy',
      category: 'Strength',
      instructions: [
        'Forward lunges - 12 reps each leg',
        'Reverse lunges - 12 reps each leg',
        'Side lunges - 10 reps each side',
        'Walking lunges - 20 steps',
        'Rest 45 seconds between sets'
      ]
    },
    {
      id: 8,
      name: 'HIIT Express',
      description: 'Quick high-intensity interval training',
      duration: '10 mins',
      calories: 180,
      sets: 2,
      difficulty: 'Hard',
      category: 'Cardio',
      instructions: [
        '40 sec work / 20 sec rest',
        'High knees - 40 sec',
        'Rest - 20 sec',
        'Jump squats - 40 sec',
        'Rest - 20 sec',
        'Mountain climbers - 40 sec',
        'Rest - 20 sec',
        'Burpees - 40 sec',
        'Rest 1 min',
        'Repeat circuit twice'
      ]
    }
  ]);

  const [filteredExercises, setFilteredExercises] = useState(exercises);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [completedWorkouts, setCompletedWorkouts] = useState([]);
  const [modalVisible, setModalVisible] = useState(false);
  const [selectedExercise, setSelectedExercise] = useState(null);

  const categories = ['All', 'Strength', 'Cardio', 'Core'];

  useEffect(() => {
    loadCompletedWorkouts();
  }, []);

  useEffect(() => {
    filterExercises();
  }, [selectedCategory, searchQuery]);

  const loadCompletedWorkouts = async () => {
    try {
      const completed = await AsyncStorage.getItem('completedWorkouts');
      if (completed) {
        setCompletedWorkouts(JSON.parse(completed));
      }
    } catch (error) {
      console.error('Error loading completed workouts:', error);
    }
  };

  const saveCompletedWorkout = async (exerciseId) => {
    try {
      const newCompleted = [...completedWorkouts, exerciseId];
      setCompletedWorkouts(newCompleted);
      await AsyncStorage.setItem('completedWorkouts', JSON.stringify(newCompleted));
    } catch (error) {
      console.error('Error saving completed workout:', error);
    }
  };

  const filterExercises = () => {
    let filtered = exercises;
    
    if (selectedCategory !== 'All') {
      filtered = filtered.filter(ex => ex.category === selectedCategory);
    }
    
    if (searchQuery) {
      filtered = filtered.filter(ex => 
        ex.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        ex.description.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }
    
    setFilteredExercises(filtered);
  };

  const isWorkoutCompleted = (exerciseId) => {
    return completedWorkouts.includes(exerciseId);
  };

  const getDifficultyColor = (difficulty) => {
    switch (difficulty) {
      case 'Easy': return '#27AE60';
      case 'Medium': return '#F39C12';
      case 'Hard': return '#E74C3C';
      default: return '#999';
    }
  };

  const getCategoryIcon = (category) => {
    switch (category) {
      case 'Strength': return 'barbell-outline';
      case 'Cardio': return 'heart-outline';
      case 'Core': return 'body-outline';
      default: return 'fitness-outline';
    }
  };

  const handleExercisePress = (exercise) => {
    navigation.navigate('ExerciseDetail', { exercise });
  };

  const showExerciseDetails = (exercise) => {
    setSelectedExercise(exercise);
    setModalVisible(true);
  };

  const getTotalCalories = () => {
    return filteredExercises.reduce((total, ex) => total + ex.calories, 0);
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Workout Plans</Text>
        <Text style={styles.headerSubtitle}>Select an optimized plan to execute today</Text>
      </View>

      {/* Stats Summary */}
      <View style={styles.statsBar}>
        <View style={styles.statItem}>
          <Ionicons name="barbell" size={20} color="#FF6347" />
          <Text style={styles.statNumber}>{filteredExercises.length}</Text>
          <Text style={styles.statLabel}>Exercises</Text>
        </View>
        <View style={styles.statDivider} />
        <View style={styles.statItem}>
          <Ionicons name="flame" size={20} color="#FF6347" />
          <Text style={styles.statNumber}>{getTotalCalories()}</Text>
          <Text style={styles.statLabel}>Total kcal</Text>
        </View>
        <View style={styles.statDivider} />
        <View style={styles.statItem}>
          <Ionicons name="checkmark-circle" size={20} color="#27AE60" />
          <Text style={styles.statNumber}>{completedWorkouts.length}</Text>
          <Text style={styles.statLabel}>Completed</Text>
        </View>
      </View>

      {/* Search Bar */}
      <View style={styles.searchContainer}>
        <Ionicons name="search" size={20} color="#999" style={styles.searchIcon} />
        <TextInput
          style={styles.searchInput}
          placeholder="Search exercises..."
          placeholderTextColor="#999"
          value={searchQuery}
          onChangeText={setSearchQuery}
        />
        {searchQuery !== '' && (
          <TouchableOpacity onPress={() => setSearchQuery('')}>
            <Ionicons name="close-circle" size={20} color="#999" />
          </TouchableOpacity>
        )}
      </View>

      {/* Category Filter */}
      <ScrollView 
        horizontal 
        showsHorizontalScrollIndicator={false}
        style={styles.categoriesContainer}
        contentContainerStyle={styles.categoriesContent}
      >
        {categories.map((category) => (
          <TouchableOpacity
            key={category}
            style={[
              styles.categoryChip,
              selectedCategory === category && styles.categoryChipActive
            ]}
            onPress={() => setSelectedCategory(category)}
          >
            <Text style={[
              styles.categoryText,
              selectedCategory === category && styles.categoryTextActive
            ]}>
              {category}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* Exercise List */}
      <ScrollView 
        style={styles.exercisesList}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.exercisesContent}
      >
        {filteredExercises.length === 0 ? (
          <View style={styles.emptyContainer}>
            <Ionicons name="fitness-outline" size={60} color="#ccc" />
            <Text style={styles.emptyText}>No exercises found</Text>
          </View>
        ) : (
          filteredExercises.map((exercise) => (
            <TouchableOpacity
              key={exercise.id}
              style={[
                styles.exerciseCard,
                isWorkoutCompleted(exercise.id) && styles.completedCard
              ]}
              onPress={() => handleExercisePress(exercise)}
              activeOpacity={0.7}
            >
              <View style={styles.cardContent}>
                <View style={styles.cardHeader}>
                  <View style={styles.titleContainer}>
                    <Ionicons 
                      name={getCategoryIcon(exercise.category)} 
                      size={24} 
                      color="#FF6347" 
                    />
                    <Text style={styles.exerciseName}>{exercise.name}</Text>
                  </View>
                  {isWorkoutCompleted(exercise.id) && (
                    <Ionicons name="checkmark-circle" size={24} color="#27AE60" />
                  )}
                </View>
                
                <Text style={styles.exerciseDesc} numberOfLines={2}>
                  {exercise.description}
                </Text>
                
                <View style={styles.cardFooter}>
                  <View style={styles.footerItem}>
                    <Ionicons name="time-outline" size={14} color="#666" />
                    <Text style={styles.footerText}>{exercise.duration}</Text>
                  </View>
                  <View style={styles.footerItem}>
                    <Ionicons name="flame-outline" size={14} color="#666" />
                    <Text style={styles.footerText}>{exercise.calories} kcal</Text>
                  </View>
                  <View style={styles.footerItem}>
                    <Ionicons name="repeat-outline" size={14} color="#666" />
                    <Text style={styles.footerText}>{exercise.sets} sets</Text>
                  </View>
                  <View style={[
                    styles.difficultyBadge,
                    { backgroundColor: getDifficultyColor(exercise.difficulty) + '20' }
                  ]}>
                    <Text style={[styles.difficultyText, { color: getDifficultyColor(exercise.difficulty) }]}>
                      {exercise.difficulty}
                    </Text>
                  </View>
                </View>
              </View>
            </TouchableOpacity>
          ))
        )}
        <View style={{ height: 30 }} />
      </ScrollView>

      {/* Exercise Detail Modal */}
      <Modal
        animationType="slide"
        transparent={true}
        visible={modalVisible}
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>{selectedExercise?.name}</Text>
              <TouchableOpacity onPress={() => setModalVisible(false)}>
                <Ionicons name="close" size={24} color="#333" />
              </TouchableOpacity>
            </View>
            <ScrollView style={styles.modalBody}>
              <Text style={styles.modalDesc}>{selectedExercise?.description}</Text>
              <View style={styles.modalStats}>
                <Text>⏱️ Duration: {selectedExercise?.duration}</Text>
                <Text>🔥 Calories: {selectedExercise?.calories} kcal</Text>
                <Text>🔄 Sets: {selectedExercise?.sets}</Text>
                <Text>📊 Difficulty: {selectedExercise?.difficulty}</Text>
              </View>
              <TouchableOpacity
                style={styles.modalButton}
                onPress={() => {
                  setModalVisible(false);
                  handleExercisePress(selectedExercise);
                }}
              >
                <Text style={styles.modalButtonText}>Start Workout</Text>
              </TouchableOpacity>
            </ScrollView>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa',
  },
  header: {
    backgroundColor: '#FF6347',
    paddingTop: 20,
    paddingBottom: 25,
    paddingHorizontal: 20,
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
  statsBar: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    marginHorizontal: 15,
    marginTop: -15,
    borderRadius: 15,
    paddingVertical: 12,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  statItem: {
    flex: 1,
    alignItems: 'center',
  },
  statNumber: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginTop: 4,
  },
  statLabel: {
    fontSize: 11,
    color: '#666',
    marginTop: 2,
  },
  statDivider: {
    width: 1,
    backgroundColor: '#eee',
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    marginHorizontal: 15,
    marginTop: 15,
    marginBottom: 10,
    paddingHorizontal: 15,
    borderRadius: 25,
    elevation: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
  },
  searchIcon: {
    marginRight: 10,
  },
  searchInput: {
    flex: 1,
    paddingVertical: 12,
    fontSize: 14,
    color: '#333',
  },
  categoriesContainer: {
    marginHorizontal: 15,
    marginVertical: 10,
  },
  categoriesContent: {
    paddingRight: 20,
  },
  categoryChip: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: '#fff',
    marginRight: 10,
    borderWidth: 1,
    borderColor: '#e0e0e0',
  },
  categoryChipActive: {
    backgroundColor: '#FF6347',
    borderColor: '#FF6347',
  },
  categoryText: {
    fontSize: 13,
    color: '#666',
  },
  categoryTextActive: {
    color: '#fff',
    fontWeight: '600',
  },
  exercisesList: {
    flex: 1,
  },
  exercisesContent: {
    paddingHorizontal: 15,
    paddingTop: 5,
    paddingBottom: 20,
  },
  exerciseCard: {
    backgroundColor: '#fff',
    borderRadius: 15,
    marginBottom: 12,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 2,
  },
  completedCard: {
    backgroundColor: '#e8f8f5',
    borderWidth: 1,
    borderColor: '#27AE60',
  },
  cardContent: {
    padding: 15,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  titleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  exerciseName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
  },
  exerciseDesc: {
    fontSize: 13,
    color: '#666',
    marginBottom: 12,
    lineHeight: 18,
  },
  cardFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 12,
  },
  footerItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  footerText: {
    fontSize: 12,
    color: '#666',
  },
  difficultyBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  difficultyText: {
    fontSize: 11,
    fontWeight: '600',
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 50,
  },
  emptyText: {
    fontSize: 16,
    color: '#999',
    marginTop: 10,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    backgroundColor: '#fff',
    borderRadius: 20,
    width: '85%',
    maxHeight: '70%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  modalBody: {
    padding: 15,
  },
  modalDesc: {
    fontSize: 14,
    color: '#555',
    marginBottom: 15,
    lineHeight: 20,
  },
  modalStats: {
    gap: 8,
    marginBottom: 20,
  },
  modalButton: {
    backgroundColor: '#FF6347',
    paddingVertical: 12,
    borderRadius: 25,
    alignItems: 'center',
    marginTop: 10,
    marginBottom: 10,
  },
  modalButtonText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 16,
  },
});