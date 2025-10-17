import React from 'react';
import { ScrollView, TouchableOpacity, Text, Alert } from 'react-native';
import { Screen } from '../../../shared/ui/Screen';
import { WorkoutDayCard } from '../components/WorkoutDayCard';
import { fetchOrCreateWorkoutPlan, regenerateWorkoutPlan } from '../services/workout.service';
import { useAuthStore } from '../../../shared/store';

export const WorkoutPlanScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
  const user = useAuthStore((s) => s.user);
  const profile = useAuthStore((s) => s.profile);
  const [plan, setPlan] = React.useState<any | null>(null);
  React.useEffect(() => {
    if (!user || !profile?.mode) return;
    fetchOrCreateWorkoutPlan(user.uid, profile.mode)
      .then(setPlan)
      .catch(console.error);
  }, [user, profile?.mode]);

  // Add header button to regenerate plan with more exercises (must not be conditional)
  React.useLayoutEffect(() => {
    if (!user || !profile?.mode) return;
    const onUpdate = async () => {
      try {
        const updated = await regenerateWorkoutPlan(user.uid, profile.mode as 'home' | 'gym');
        setPlan(updated);
        Alert.alert('Plan actualizado', 'Se regeneró tu plan con más ejercicios.');
      } catch (e) {
        console.error(e);
        Alert.alert('Error', 'No se pudo actualizar el plan.');
      }
    };
    navigation.setOptions({
      headerRight: () => (
        <TouchableOpacity style={{ paddingHorizontal: 12 }} onPress={onUpdate}>
          <Text>Actualizar</Text>
        </TouchableOpacity>
      ),
    });
  }, [navigation, user, profile?.mode]);

  if (!plan) return <Screen>{null}</Screen>;
  const goalLabel = profile?.goal === 'cut' ? 'Perder grasa' : profile?.goal === 'bulk' ? 'Ganar músculo' : 'Mantener';
  return (
    <Screen>
      <ScrollView>
        {plan.split.map((d: any) => (
          <WorkoutDayCard key={d.day} day={d} goalLabel={goalLabel} onPress={() => navigation.navigate('WorkoutDay', { day: d })} />
        ))}
      </ScrollView>
    </Screen>
  );
};
