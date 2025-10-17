import React from 'react';
import { NavigationContainer, DefaultTheme, DarkTheme } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { TouchableOpacity, Text } from 'react-native';
import { signOut } from 'firebase/auth';
import { auth } from './shared/api/firebase';
import { useAuth } from './modules/auth/AuthProvider';
import { LoginScreen } from './modules/auth/screens/LoginScreen';
import { RegisterScreen } from './modules/auth/screens/RegisterScreen';
import { DashboardScreen } from './modules/dashboard/screens/DashboardScreen';
import { MeasurementsListScreen } from './modules/performance/screens/MeasurementsListScreen';
import { MeasurementDetailScreen } from './modules/performance/screens/MeasurementDetailScreen';
import { MealPlanScreen } from './modules/nutrition/screens/MealPlanScreen';
import { WorkoutPlanScreen } from './modules/workouts/screens/WorkoutPlanScreen';
import { WorkoutDayScreen } from './modules/workouts/screens/WorkoutDayScreen';
import { GoalScreen } from './modules/onboarding/screens/GoalScreen';
import { LevelScreen } from './modules/onboarding/screens/LevelScreen';
import { PreferenceScreen } from './modules/onboarding/screens/PreferenceScreen';
import { useAppStore } from './shared/store';
import { useAuthStore } from './shared/store';
import { ChangeGoalScreen } from './modules/onboarding/screens/ChangeGoalScreen';
import { ChangePreferencesScreen } from './modules/onboarding/screens/ChangePreferencesScreen';
import { View } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

function Tabs() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerTitleAlign: 'center',
        tabBarShowLabel: true,
        tabBarActiveTintColor: '#008D36',
        tabBarInactiveTintColor: '#777',
        tabBarLabelStyle: { fontSize: 12 },
        tabBarStyle: {
          position: 'absolute',
          height: 64,
          paddingBottom: 8,
          paddingTop: 8,
          borderRadius: 16,
          marginHorizontal: 12,
          marginBottom: 8,
          backgroundColor: 'rgba(255,255,255,0.95)',
          elevation: 6,
          shadowColor: '#000',
          shadowOpacity: 0.08,
          shadowRadius: 8,
        },
        tabBarHideOnKeyboard: true,
        tabBarIcon: ({ color, size, focused }) => {
          const name = (() => {
            switch (route.name) {
              case 'Dashboard':
                return focused ? 'view-dashboard' : 'view-dashboard-outline';
              case 'Rendimiento':
                return focused ? 'chart-line' : 'chart-line';
              case 'Alimentos':
                return focused ? 'food-apple' : 'food-apple-outline';
              case 'Entrenamiento':
                return 'dumbbell';
              default:
                return 'circle-outline';
            }
          })();
          return <MaterialCommunityIcons name={name as any} size={size} color={color} />;
        },
      })}
    >
      <Tab.Screen
        name="Dashboard"
        component={DashboardScreen}
        options={({ navigation }) => ({
          headerRight: () => (
            <View style={{ flexDirection: 'row' }}>
              <TouchableOpacity
                style={{ paddingHorizontal: 12 }}
                onPress={() => navigation.getParent()?.navigate('ChangePreferences')}
              >
                <Text>Preferencias</Text>
              </TouchableOpacity>
              <TouchableOpacity style={{ paddingHorizontal: 12 }} onPress={() => signOut(auth)}>
                <Text>Salir</Text>
              </TouchableOpacity>
            </View>
          ),
        })}
      />
      <Tab.Screen name="Rendimiento" component={MeasurementsListScreen} />
      <Tab.Screen name="Alimentos" component={MealPlanScreen} />
      <Tab.Screen name="Entrenamiento" component={WorkoutPlanScreen} />
    </Tab.Navigator>
  );
}

export const AppNavigator: React.FC = () => {
  const { user, loading } = useAuth();
  // Select values separately to avoid creating a new object each render
  const themeMode = useAppStore((s) => s.theme);
  const profile = useAuthStore((s) => s.profile);
  const theme = themeMode === 'dark' ? DarkTheme : DefaultTheme;

  const needsOnboarding = !!user && (!profile || !profile.goal || !profile.level || !profile.mode);

  if (loading) return null;

  return (
      <NavigationContainer theme={theme}>
        <Stack.Navigator screenOptions={{ headerShown: true }}>
          {!user ? (
            <>
              <Stack.Screen name="Login" component={LoginScreen} />
              <Stack.Screen name="Register" component={RegisterScreen} />
            </>
          ) : needsOnboarding ? (
            <>
              <Stack.Screen name="Goal" component={GoalScreen} />
              <Stack.Screen name="Level" component={LevelScreen} />
              <Stack.Screen name="Preference" component={PreferenceScreen} />
            </>
          ) : (
            <>
              <Stack.Screen name="Home" component={Tabs} options={{ headerShown: false }} />
              <Stack.Screen name="ChangePreferences" component={ChangePreferencesScreen} options={{ title: 'Preferencias' }} />
              <Stack.Screen name="MeasurementDetail" component={MeasurementDetailScreen} />
              <Stack.Screen name="WorkoutDay" component={WorkoutDayScreen} />
            </>
          )}
        </Stack.Navigator>
      </NavigationContainer>
  );
};
