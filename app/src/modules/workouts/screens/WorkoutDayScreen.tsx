import React from 'react';
import { Screen } from '../../../shared/ui/Screen';
import { ExerciseItem } from '../components/ExerciseItem';
import { ExerciseCard } from '../components/ExerciseCard';
import { SplitDay } from '../types/workout';
import { FlatList, View } from 'react-native';
import { Text } from '../../../shared/ui/Text';
import { useAuthStore } from '../../../shared/store';
import { recommendVolume, initWorkoutLog, subscribeWorkoutLog, incrementExerciseSet, upsertDailyWorkoutTarget } from '../services/workout.service';

export const WorkoutDayScreen: React.FC<{ route: any }> = ({ route }) => {
  const day = route.params?.day as SplitDay;
  const profile = useAuthStore((s) => s.profile);
  const user = useAuthStore((s) => s.user);
  const goalLabel = profile?.goal === 'cut' ? 'Perder grasa' : profile?.goal === 'bulk' ? 'Ganar músculo' : 'Mantener';
  const levelLabel = profile?.level === 'beginner' ? 'Principiante' : profile?.level === 'advanced' ? 'Avanzado' : 'Intermedio';

  const data = React.useMemo(() => {
    if (!profile?.goal || !profile?.level) return day.exercises;
    return day.exercises.map((e) => {
      const rec = recommendVolume(profile.goal as any, profile.level as any, e);
      return { ...e, sets: rec.sets, reps: rec.reps, restSec: rec.restSec ?? e.restSec, intensity: rec.intensity ?? e.intensity };
    });
  }, [day, profile]);

  // Workout progress state (sets completed per exercise)
  const [progress, setProgress] = React.useState<number[]>([]);
  const dayISO = React.useMemo(() => new Date().toISOString(), []);

  React.useEffect(() => {
    if (!user) return;
    const meta = data.map((e) => ({ name: e.name, setsTarget: e.sets }));
    initWorkoutLog(user.uid, dayISO, meta, day.day, day.muscleGroup).catch(console.error);
    // Upsert today's total sets target for dashboard
    const totalSets = data.reduce((a, b) => a + (b.sets ?? 0), 0);
    upsertDailyWorkoutTarget(user.uid, dayISO, totalSets).catch(console.error);
    const unsub = subscribeWorkoutLog(user.uid, dayISO, (ex) => {
      if (!ex) return setProgress(Array(data.length).fill(0));
      setProgress(ex.map((it) => it.setsCompleted ?? 0));
    });
    return () => unsub();
  }, [user, dayISO, data]);

  return (
    <Screen>
      <View style={{ marginBottom: 12 }}>
        <Text variant="titleLarge">{day.muscleGroup}</Text>
        <Text variant="bodyMedium">Objetivo: {goalLabel} · Nivel: {levelLabel}</Text>
        <Text variant="bodySmall" style={{ opacity: 0.7, marginTop: 4 }}>
          Calienta 5–8 min (movilidad y cardio suave). Sigue las series en orden y toca cada "Serie" para marcar tu avance.
        </Text>
      </View>
      <FlatList
        data={data}
        keyExtractor={(e, i) => `${i}`}
        renderItem={({ item, index }) => (
          <ExerciseCard
            ex={item}
            setsCompleted={progress[index] ?? 0}
            onIncrement={() => {
              if (!user) return;
              const targets = data.map((e) => e.sets);
              const names = data.map((e) => e.name);
              incrementExerciseSet(user.uid, dayISO, index, targets, names).catch(console.error);
            }}
          />
        )}
      />
    </Screen>
  );
};
