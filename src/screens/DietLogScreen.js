import React, { useState, useEffect } from 'react';
import { 
  View, Text, StyleSheet, ScrollView, TouchableOpacity, 
  TextInput, Modal, Alert, FlatList 
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';

export default function DietLogScreen() {
  const [meals, setMeals] = useState([]);
  const [totalCalories, setTotalCalories] = useState(0);
  const [modalVisible, setModalVisible] = useState(false);
  const [mealName, setMealName] = useState('');
  const [mealCalories, setMealCalories] = useState('');
  const [mealDescription, setMealDescription] = useState('');
  const [selectedMealType, setSelectedMealType] = useState('Breakfast');

  const calorieTarget = 2000;
  const mealTypes = ['Breakfast', 'Lunch', 'Dinner', 'Snacks'];

  useEffect(() => {
    loadMeals();
  }, []);

  const loadMeals = async () => {
    try {
      const savedMeals = await AsyncStorage.getItem('meals');
      if (savedMeals) {
        const parsedMeals = JSON.parse(savedMeals);
        setMeals(parsedMeals);
        calculateTotal(parsedMeals);
      }
    } catch (error) {
      console.error('Error loading meals:', error);
    }
  };

  const calculateTotal = (mealsList) => {
    const total = mealsList.reduce((sum, meal) => sum + meal.calories, 0);
    setTotalCalories(total);
    AsyncStorage.setItem('totalFoodCalories', total.toString());
  };

  const addMeal = async () => {
    if (!mealName || !mealCalories) {
      Alert.alert('Error', 'Please fill all fields');
      return;
    }

    const newMeal = {
      id: Date.now(),
      name: mealName,
      calories: parseInt(mealCalories),
      description: mealDescription || 'No description',
      mealType: selectedMealType,
      time: new Date().toLocaleTimeString(),
      date: new Date().toLocaleDateString(),
    };

    const updatedMeals = [...meals, newMeal];
    setMeals(updatedMeals);
    await AsyncStorage.setItem('meals', JSON.stringify(updatedMeals));
    calculateTotal(updatedMeals);

    setMealName('');
    setMealCalories('');
    setMealDescription('');
    setModalVisible(false);
    Alert.alert('Success', 'Meal added successfully!');
  };

  const deleteMeal = (id) => {
    Alert.alert(
      'Delete Meal',
      'Are you sure you want to delete this meal?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            const updatedMeals = meals.filter(meal => meal.id !== id);
            setMeals(updatedMeals);
            await AsyncStorage.setItem('meals', JSON.stringify(updatedMeals));
            calculateTotal(updatedMeals);
          }
        }
      ]
    );
  };

  const getPercentage = () => {
    return (totalCalories / calorieTarget) * 100;
  };

  const getMealIcon = (mealType) => {
    switch (mealType) {
      case 'Breakfast': return 'sunny-outline';
      case 'Lunch': return 'restaurant-outline';
      case 'Dinner': return 'moon-outline';
      default: return 'nutrition-outline';
    }
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Diet Log</Text>
        <Text style={styles.headerSubtitle}>Track your daily nutrition</Text>
      </View>

      {/* Summary Card */}
      <View style={styles.summaryCard}>
        <View style={styles.summaryLeft}>
          <Text style={styles.summaryLabel}>Total Intake</Text>
          <Text style={styles.summaryValue}>{totalCalories} kcal</Text>
          <Text style={styles.summaryTarget}>Target: {calorieTarget} kcal</Text>
        </View>
        <View style={styles.summaryRight}>
          <Text style={styles.percentage}>{Math.round(getPercentage())}%</Text>
          <View style={styles.progressCircle}>
            <View style={[styles.progressFill, { width: `${Math.min(getPercentage(), 100)}%` }]} />
          </View>
        </View>
      </View>

      {/* Macronutrients */}
      <View style={styles.macroContainer}>
        <Text style={styles.sectionTitle}>Macronutrients</Text>
        <View style={styles.macroGrid}>
          <View style={styles.macroCard}>
            <Ionicons name="egg-outline" size={24} color="#FF6347" />
            <Text style={styles.macroValue}>{(totalCalories * 0.4).toFixed(0)}</Text>
            <Text style={styles.macroLabel}>Protein (g)</Text>
          </View>
          <View style={styles.macroCard}>
            <Ionicons name="flash-outline" size={24} color="#FFD700" />
            <Text style={styles.macroValue}>{(totalCalories * 0.3).toFixed(0)}</Text>
            <Text style={styles.macroLabel}>Carbs (g)</Text>
          </View>
          <View style={styles.macroCard}>
            <Ionicons name="water-outline" size={24} color="#4A90E2" />
            <Text style={styles.macroValue}>{(totalCalories * 0.3).toFixed(0)}</Text>
            <Text style={styles.macroLabel}>Fats (g)</Text>
          </View>
        </View>
      </View>

      {/* Add Meal Button */}
      <TouchableOpacity style={styles.addButton} onPress={() => setModalVisible(true)}>
        <Ionicons name="add-circle" size={24} color="#fff" />
        <Text style={styles.addButtonText}>Log New Meal</Text>
      </TouchableOpacity>

      {/* Meals List */}
      <View style={styles.mealsContainer}>
        <Text style={styles.sectionTitle}>Today's Meals</Text>
        {meals.length === 0 ? (
          <View style={styles.emptyContainer}>
            <Ionicons name="restaurant-outline" size={60} color="#ccc" />
            <Text style={styles.emptyText}>No meals logged today</Text>
            <Text style={styles.emptySubText}>Tap "Log New Meal" to add your first meal</Text>
          </View>
        ) : (
          <FlatList
            data={meals}
            keyExtractor={(item) => item.id.toString()}
            renderItem={({ item }) => (
              <View style={styles.mealItem}>
                <View style={styles.mealIcon}>
                  <Ionicons name={getMealIcon(item.mealType)} size={24} color="#FF6347" />
                </View>
                <View style={styles.mealInfo}>
                  <View style={styles.mealHeader}>
                    <Text style={styles.mealName}>{item.name}</Text>
                    <Text style={styles.mealType}>{item.mealType}</Text>
                  </View>
                  <Text style={styles.mealDesc}>{item.description}</Text>
                  <Text style={styles.mealTime}>{item.time}</Text>
                </View>
                <View style={styles.mealCalories}>
                  <Text style={styles.caloriesValue}>+{item.calories}</Text>
                  <Text style={styles.caloriesLabel}>kcal</Text>
                  <TouchableOpacity onPress={() => deleteMeal(item.id)} style={styles.deleteIcon}>
                    <Ionicons name="trash-outline" size={18} color="#dc3545" />
                  </TouchableOpacity>
                </View>
              </View>
            )}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.mealsList}
          />
        )}
      </View>

      {/* Add Meal Modal */}
      <Modal
        animationType="slide"
        transparent={true}
        visible={modalVisible}
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Add New Meal</Text>
              <TouchableOpacity onPress={() => setModalVisible(false)}>
                <Ionicons name="close" size={24} color="#333" />
              </TouchableOpacity>
            </View>

            <ScrollView style={styles.modalBody}>
              <Text style={styles.inputLabel}>Meal Type</Text>
              <View style={styles.mealTypeContainer}>
                {mealTypes.map((type) => (
                  <TouchableOpacity
                    key={type}
                    style={[
                      styles.mealTypeButton,
                      selectedMealType === type && styles.mealTypeButtonActive
                    ]}
                    onPress={() => setSelectedMealType(type)}
                  >
                    <Text style={[
                      styles.mealTypeText,
                      selectedMealType === type && styles.mealTypeTextActive
                    ]}>
                      {type}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>

              <Text style={styles.inputLabel}>Meal Name</Text>
              <TextInput
                style={styles.input}
                placeholder="e.g., Grilled Chicken Sandwich"
                value={mealName}
                onChangeText={setMealName}
              />

              <Text style={styles.inputLabel}>Calories (kcal)</Text>
              <TextInput
                style={styles.input}
                placeholder="e.g., 450"
                keyboardType="numeric"
                value={mealCalories}
                onChangeText={setMealCalories}
              />

              <Text style={styles.inputLabel}>Description (Optional)</Text>
              <TextInput
                style={[styles.input, styles.textArea]}
                placeholder="Add notes about your meal..."
                multiline
                numberOfLines={3}
                value={mealDescription}
                onChangeText={setMealDescription}
              />

              <TouchableOpacity style={styles.submitButton} onPress={addMeal}>
                <Text style={styles.submitButtonText}>Add Meal</Text>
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
  summaryCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    backgroundColor: '#fff',
    marginHorizontal: 15,
    marginTop: -15,
    padding: 15,
    borderRadius: 15,
    elevation: 3,
  },
  summaryLeft: {
    flex: 1,
  },
  summaryLabel: {
    fontSize: 12,
    color: '#666',
  },
  summaryValue: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#FF6347',
    marginTop: 5,
  },
  summaryTarget: {
    fontSize: 12,
    color: '#999',
    marginTop: 5,
  },
  summaryRight: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  percentage: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#FF6347',
  },
  progressCircle: {
    width: 60,
    height: 6,
    backgroundColor: '#f0f0f0',
    borderRadius: 3,
    marginTop: 8,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#FF6347',
    borderRadius: 3,
  },
  macroContainer: {
    marginHorizontal: 15,
    marginTop: 15,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 10,
  },
  macroGrid: {
    flexDirection: 'row',
    gap: 12,
  },
  macroCard: {
    flex: 1,
    backgroundColor: '#fff',
    padding: 15,
    borderRadius: 12,
    alignItems: 'center',
    elevation: 1,
  },
  macroValue: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginTop: 8,
  },
  macroLabel: {
    fontSize: 11,
    color: '#666',
    marginTop: 4,
  },
  addButton: {
    flexDirection: 'row',
    backgroundColor: '#27AE60',
    marginHorizontal: 15,
    marginTop: 15,
    paddingVertical: 14,
    borderRadius: 25,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 10,
    elevation: 2,
  },
  addButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  mealsContainer: {
    flex: 1,
    marginHorizontal: 15,
    marginTop: 15,
  },
  mealsList: {
    paddingBottom: 30,
  },
  mealItem: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 12,
    marginBottom: 10,
    elevation: 1,
  },
  mealIcon: {
    width: 50,
    alignItems: 'center',
    justifyContent: 'center',
  },
  mealInfo: {
    flex: 1,
    marginLeft: 10,
  },
  mealHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  mealName: {
    fontSize: 15,
    fontWeight: 'bold',
    color: '#333',
  },
  mealType: {
    fontSize: 11,
    color: '#FF6347',
    fontWeight: '600',
  },
  mealDesc: {
    fontSize: 12,
    color: '#666',
    marginTop: 4,
  },
  mealTime: {
    fontSize: 10,
    color: '#999',
    marginTop: 4,
  },
  mealCalories: {
    alignItems: 'flex-end',
    justifyContent: 'center',
  },
  caloriesValue: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#FF6347',
  },
  caloriesLabel: {
    fontSize: 10,
    color: '#999',
  },
  deleteIcon: {
    marginTop: 8,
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
  emptySubText: {
    fontSize: 12,
    color: '#ccc',
    marginTop: 5,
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
    width: '90%',
    maxHeight: '80%',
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
  inputLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    marginBottom: 5,
    marginTop: 10,
  },
  input: {
    backgroundColor: '#f8f9fa',
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 10,
    padding: 12,
    fontSize: 14,
  },
  textArea: {
    height: 80,
    textAlignVertical: 'top',
  },
  mealTypeContainer: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 10,
  },
  mealTypeButton: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 25,
    backgroundColor: '#f0f0f0',
    alignItems: 'center',
  },
  mealTypeButtonActive: {
    backgroundColor: '#FF6347',
  },
  mealTypeText: {
    color: '#666',
    fontWeight: '600',
  },
  mealTypeTextActive: {
    color: '#fff',
  },
  submitButton: {
    backgroundColor: '#27AE60',
    paddingVertical: 14,
    borderRadius: 25,
    alignItems: 'center',
    marginTop: 20,
    marginBottom: 10,
  },
  submitButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
});