import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  caloriesBurned: 0,
  dailyCaloriesEaten: 0,
  waterIntake: 0,
  mealsList: [] // Empty initial list taake aap add kar sakein
};

export const fitnessSlice = createSlice({
  name: 'fitness',
  initialState,
  reducers: {
    updateWater: (state, action) => {
      state.waterIntake += action.payload;
    },
    addMealAction: (state, action) => {
      // New meal ko list mein add karna aur calories barhana
      state.mealsList.push(action.payload);
      state.dailyCaloriesEaten += action.payload.calories;
    },
    resetTracker: (state) => {
      // Pura data zero aur empty karne ke liye
      state.waterIntake = 0;
      state.dailyCaloriesEaten = 0;
      state.caloriesBurned = 0;
      state.mealsList = [];
    }
  }
});

// Yahan se actions export ho rahe hain jo screens par call hote hain
export const { updateWater, addMealAction, resetTracker } = fitnessSlice.actions;
export default fitnessSlice.reducer;