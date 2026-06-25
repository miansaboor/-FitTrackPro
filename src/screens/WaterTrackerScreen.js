import React, { useState, useEffect } from 'react';
import { 
  View, Text, StyleSheet, ScrollView, TouchableOpacity, 
  Alert, TextInput, Modal 
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';

export default function WaterTrackerScreen() {
  const [waterIntake, setWaterIntake] = useState(0);
  const [waterTarget, setWaterTarget] = useState(3000);
  const [weeklyData, setWeeklyData] = useState([0, 0, 0, 0, 0, 0, 0]);
  const [modalVisible, setModalVisible] = useState(false);
  const [targetModalVisible, setTargetModalVisible] = useState(false);
  const [customAmount, setCustomAmount] = useState('');
  const [customTarget, setCustomTarget] = useState('');

  const weekDays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  useEffect(() => {
    loadWaterData();
    loadWeeklyData();
  }, []);

  const loadWaterData = async () => {
    try {
      const water = await AsyncStorage.getItem('totalWater');
      const target = await AsyncStorage.getItem('waterTarget');
      setWaterIntake(water ? parseInt(water) : 0);
      if (target) setWaterTarget(parseInt(target));
    } catch (error) {
      console.error('Error loading water data:', error);
    }
  };

  const loadWeeklyData = async () => {
    try {
      const weekData = await AsyncStorage.getItem('weeklyWater');
      if (weekData) {
        setWeeklyData(JSON.parse(weekData));
      } else {
        await AsyncStorage.setItem('weeklyWater', JSON.stringify([0, 0, 0, 0, 0, 0, 0]));
      }
    } catch (error) {
      console.error('Error loading weekly data:', error);
    }
  };

  const addWater = async (amount) => {
    const newAmount = waterIntake + amount;
    if (newAmount > waterTarget + 500) {
      Alert.alert(
        '⚠️ Warning',
        'You are exceeding your target! Be careful not to overhydrate.',
        [{ text: 'OK' }]
      );
    }
    
    setWaterIntake(newAmount);
    await AsyncStorage.setItem('totalWater', newAmount.toString());
    
    // Update weekly data for today
    const today = new Date().getDay();
    const updatedWeek = [...weeklyData];
    updatedWeek[today] += amount;
    setWeeklyData(updatedWeek);
    await AsyncStorage.setItem('weeklyWater', JSON.stringify(updatedWeek));
  };

  const addCustomWater = async () => {
    const amount = parseInt(customAmount);
    if (amount && amount > 0) {
      await addWater(amount);
      setCustomAmount('');
      setModalVisible(false);
    } else {
      Alert.alert('Error', 'Please enter a valid amount in ml');
    }
  };

  const updateTarget = async () => {
    const newTarget = parseInt(customTarget);
    if (newTarget && newTarget > 0 && newTarget <= 10000) {
      setWaterTarget(newTarget);
      await AsyncStorage.setItem('waterTarget', newTarget.toString());
      setTargetModalVisible(false);
      setCustomTarget('');
      Alert.alert('Success', `Water target updated to ${newTarget} ml`);
    } else {
      Alert.alert('Error', 'Please enter a valid target (100-10000 ml)');
    }
  };

  const resetWater = () => {
    Alert.alert(
      'Reset Water Intake',
      'Are you sure you want to reset today\'s water intake?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Reset',
          style: 'destructive',
          onPress: async () => {
            setWaterIntake(0);
            await AsyncStorage.setItem('totalWater', '0');
          }
        }
      ]
    );
  };

  const getPercentage = () => {
    return Math.min((waterIntake / waterTarget) * 100, 100);
  };

  const getStatusMessage = () => {
    const percent = getPercentage();
    if (percent >= 100) return '🎉 Excellent! You hit your target!';
    if (percent >= 75) return '💪 Great progress! Almost there!';
    if (percent >= 50) return '👍 Good job! Keep drinking!';
    if (percent >= 25) return '💧 You need to drink more water';
    return '🚰 Start drinking water now!';
  };

  const getStatusColor = () => {
    const percent = getPercentage();
    if (percent >= 100) return '#27AE60';
    if (percent >= 50) return '#FF6347';
    return '#4A90E2';
  };

  const getMaxWeekly = () => {
    return Math.max(...weeklyData, 1);
  };

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Hydration Tracker</Text>
        <Text style={styles.headerSubtitle}>Track your fluid balance parameters</Text>
      </View>

      {/* Main Progress Circle */}
      <View style={styles.progressContainer}>
        <View style={styles.progressCircle}>
          <View style={styles.circleInner}>
            <Text style={styles.percentageText}>{Math.round(getPercentage())}%</Text>
            <Text style={styles.amountText}>{waterIntake} ml</Text>
            <Text style={styles.targetText}>Target: {waterTarget} ml</Text>
          </View>
        </View>
        <TouchableOpacity style={styles.targetButton} onPress={() => setTargetModalVisible(true)}>
          <Ionicons name="settings-outline" size={18} color="#fff" />
          <Text style={styles.targetButtonText}>Set Target</Text>
        </TouchableOpacity>
      </View>

      {/* Status Message */}
      <View style={[styles.statusCard, { backgroundColor: getStatusColor() + '15' }]}>
        <Text style={[styles.statusText, { color: getStatusColor() }]}>{getStatusMessage()}</Text>
      </View>

      {/* Quick Add Buttons */}
      <View style={styles.quickAddContainer}>
        <Text style={styles.sectionTitle}>Quick Hydration Matrix</Text>
        <View style={styles.buttonGrid}>
          <TouchableOpacity style={styles.waterButton} onPress={() => addWater(250)}>
            <Ionicons name="water" size={28} color="#4A90E2" />
            <Text style={styles.buttonAmount}>+250 ml</Text>
            <Text style={styles.buttonLabel}>Glass</Text>
          </TouchableOpacity>
          
          <TouchableOpacity style={styles.waterButton} onPress={() => addWater(500)}>
            <Ionicons name="water" size={32} color="#4A90E2" />
            <Text style={styles.buttonAmount}>+500 ml</Text>
            <Text style={styles.buttonLabel}>Bottle</Text>
          </TouchableOpacity>
          
          <TouchableOpacity style={styles.waterButton} onPress={() => addWater(1000)}>
            <Ionicons name="water" size={36} color="#4A90E2" />
            <Text style={styles.buttonAmount}>+1000 ml</Text>
            <Text style={styles.buttonLabel}>1 Liter</Text>
          </TouchableOpacity>
          
          <TouchableOpacity style={styles.waterButton} onPress={() => setModalVisible(true)}>
            <Ionicons name="add-circle-outline" size={32} color="#FF6347" />
            <Text style={styles.buttonAmount}>Custom</Text>
            <Text style={styles.buttonLabel}>Add amount</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Weekly Chart */}
      <View style={styles.weeklyContainer}>
        <Text style={styles.sectionTitle}>Weekly Overview</Text>
        <View style={styles.chartContainer}>
          {weekDays.map((day, index) => {
            const height = getMaxWeekly() > 0 ? (weeklyData[index] / getMaxWeekly()) * 120 : 0;
            return (
              <View key={index} style={styles.barItem}>
                <View style={styles.barContainer}>
                  <View style={[styles.bar, { height: Math.max(height, 4) }]} />
                  <Text style={styles.barValue}>{weeklyData[index]}ml</Text>
                </View>
                <Text style={styles.barLabel}>{day}</Text>
              </View>
            );
          })}
        </View>
      </View>

      {/* Hydration Tips */}
      <View style={styles.tipsContainer}>
        <Text style={styles.sectionTitle}>💡 Hydration Tips</Text>
        <View style={styles.tipCard}>
          <Ionicons name="time-outline" size={20} color="#4A90E2" />
          <Text style={styles.tipText}>Drink water as soon as you wake up</Text>
        </View>
        <View style={styles.tipCard}>
          <Ionicons name="restaurant-outline" size={20} color="#4A90E2" />
          <Text style={styles.tipText}>Drink a glass before each meal</Text>
        </View>
        <View style={styles.tipCard}>
          <Ionicons name="barbell-outline" size={20} color="#4A90E2" />
          <Text style={styles.tipText}>Hydrate before, during, and after exercise</Text>
        </View>
        <View style={styles.tipCard}>
          <Ionicons name="phone-portrait-outline" size={20} color="#4A90E2" />
          <Text style={styles.tipText}>Set reminders on your phone</Text>
        </View>
      </View>

      {/* Reset Button */}
      <TouchableOpacity style={styles.resetButton} onPress={resetWater}>
        <Ionicons name="refresh-outline" size={20} color="#dc3545" />
        <Text style={styles.resetButtonText}>Reset Today's Intake</Text>
      </TouchableOpacity>

      <View style={{ height: 30 }} />

      {/* Custom Amount Modal */}
      <Modal
        animationType="slide"
        transparent={true}
        visible={modalVisible}
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Add Custom Amount</Text>
              <TouchableOpacity onPress={() => setModalVisible(false)}>
                <Ionicons name="close" size={24} color="#333" />
              </TouchableOpacity>
            </View>
            <View style={styles.modalBody}>
              <Text style={styles.inputLabel}>Amount (ml)</Text>
              <TextInput
                style={styles.input}
                placeholder="Enter amount in ml"
                keyboardType="numeric"
                value={customAmount}
                onChangeText={setCustomAmount}
              />
              <TouchableOpacity style={styles.modalButton} onPress={addCustomWater}>
                <Text style={styles.modalButtonText}>Add Water</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Set Target Modal */}
      <Modal
        animationType="slide"
        transparent={true}
        visible={targetModalVisible}
        onRequestClose={() => setTargetModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Set Daily Target</Text>
              <TouchableOpacity onPress={() => setTargetModalVisible(false)}>
                <Ionicons name="close" size={24} color="#333" />
              </TouchableOpacity>
            </View>
            <View style={styles.modalBody}>
              <Text style={styles.inputLabel}>Daily Water Target (ml)</Text>
              <TextInput
                style={styles.input}
                placeholder="e.g., 3000"
                keyboardType="numeric"
                value={customTarget}
                onChangeText={setCustomTarget}
              />
              <Text style={styles.recommendation}>💧 Recommended: 2500-3500 ml per day</Text>
              <TouchableOpacity style={styles.modalButton} onPress={updateTarget}>
                <Text style={styles.modalButtonText}>Save Target</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa',
  },
  header: {
    backgroundColor: '#4A90E2',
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
  progressContainer: {
    alignItems: 'center',
    marginTop: -30,
    marginBottom: 15,
  },
  progressCircle: {
    width: 180,
    height: 180,
    borderRadius: 90,
    backgroundColor: '#fff',
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  circleInner: {
    alignItems: 'center',
  },
  percentageText: {
    fontSize: 36,
    fontWeight: 'bold',
    color: '#4A90E2',
  },
  amountText: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    marginTop: 5,
  },
  targetText: {
    fontSize: 12,
    color: '#999',
    marginTop: 5,
  },
  targetButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#4A90E2',
    paddingHorizontal: 15,
    paddingVertical: 6,
    borderRadius: 20,
    marginTop: 10,
    gap: 5,
  },
  targetButtonText: {
    color: '#fff',
    fontSize: 12,
  },
  statusCard: {
    marginHorizontal: 15,
    marginVertical: 10,
    padding: 12,
    borderRadius: 12,
    alignItems: 'center',
  },
  statusText: {
    fontSize: 14,
    fontWeight: '600',
  },
  quickAddContainer: {
    marginHorizontal: 15,
    marginTop: 10,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 12,
  },
  buttonGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  waterButton: {
    flex: 1,
    minWidth: '45%',
    backgroundColor: '#fff',
    paddingVertical: 15,
    borderRadius: 15,
    alignItems: 'center',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 2,
  },
  buttonAmount: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginTop: 8,
  },
  buttonLabel: {
    fontSize: 11,
    color: '#999',
    marginTop: 2,
  },
  weeklyContainer: {
    marginHorizontal: 15,
    marginTop: 20,
  },
  chartContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    backgroundColor: '#fff',
    padding: 15,
    borderRadius: 15,
    elevation: 2,
  },
  barItem: {
    alignItems: 'center',
    flex: 1,
  },
  barContainer: {
    alignItems: 'center',
    height: 130,
    justifyContent: 'flex-end',
  },
  bar: {
    width: 30,
    backgroundColor: '#4A90E2',
    borderRadius: 8,
    marginBottom: 5,
  },
  barValue: {
    fontSize: 9,
    color: '#666',
    marginTop: 4,
  },
  barLabel: {
    fontSize: 10,
    color: '#999',
    marginTop: 6,
  },
  tipsContainer: {
    marginHorizontal: 15,
    marginTop: 20,
  },
  tipCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    padding: 12,
    borderRadius: 12,
    marginBottom: 8,
    gap: 12,
    elevation: 1,
  },
  tipText: {
    fontSize: 13,
    color: '#555',
    flex: 1,
  },
  resetButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginHorizontal: 15,
    marginTop: 20,
    paddingVertical: 12,
    borderWidth: 1,
    borderColor: '#dc3545',
    borderRadius: 25,
    gap: 8,
  },
  resetButtonText: {
    color: '#dc3545',
    fontSize: 14,
    fontWeight: '600',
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
    marginBottom: 8,
  },
  input: {
    backgroundColor: '#f8f9fa',
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 10,
    padding: 12,
    fontSize: 16,
  },
  recommendation: {
    fontSize: 12,
    color: '#4A90E2',
    marginTop: 10,
  },
  modalButton: {
    backgroundColor: '#4A90E2',
    paddingVertical: 14,
    borderRadius: 25,
    alignItems: 'center',
    marginTop: 20,
  },
  modalButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
});