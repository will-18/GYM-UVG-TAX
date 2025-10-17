import React from 'react';
import { View, ScrollView } from 'react-native';
import { Screen } from '../../../shared/ui/Screen';
import { Text } from '../../../shared/ui/Text';
import { Card, ProgressBar, List, Chip } from 'react-native-paper';
import { useAuthStore } from '../../../shared/store';
import { db } from '../../../shared/api/firebase';
import { collection, doc, getDoc, getDocs, limit, onSnapshot, orderBy, query } from 'firebase/firestore';

const dayKey = (iso: string) => iso.slice(0, 10);

type DaySummary = { date: string; mealsDone: number; mealsTotal: number; setsDone: number; setsTotal: number };

export const DashboardScreen: React.FC = () => {
  const user = useAuthStore((s) => s.user);
  const todayISO = React.useMemo(() => new Date().toISOString(), []);
  const [todayMeals, setTodayMeals] = React.useState<{ done: number; total: number }>({ done: 0, total: 0 });
  const [todayWorkout, setTodayWorkout] = React.useState<{ done: number; total: number }>({ done: 0, total: 0 });
  const [history, setHistory] = React.useState<DaySummary[]>([]);

  // Realtime for today
  React.useEffect(() => {
    if (!user) return;
    const key = dayKey(todayISO);
    const unsubMeals = onSnapshot(doc(db, 'users', user.uid, 'mealLogs', key), async (snap) => {
      const completed: boolean[] = (snap.data() as any)?.completed ?? [];
      // Try to fetch today's target for total meals
      const t = await getDoc(doc(db, 'users', user.uid, 'dailyNutritionTargets', key));
      const total = (t.data() as any)?.meals ?? completed.length;
      setTodayMeals({ done: completed.filter(Boolean).length, total });
    });
    const unsubWorkout = onSnapshot(doc(db, 'users', user.uid, 'workoutLogs', key), async (snap) => {
      const ex = (snap.data() as any)?.exercises as any[] | undefined;
      const done = ex ? ex.reduce((a, b) => a + (b.setsCompleted ?? 0), 0) : 0;
      const tt = await getDoc(doc(db, 'users', user.uid, 'dailyWorkoutTargets', key));
      const total = (tt.data() as any)?.totalSets ?? (ex ? ex.reduce((a, b) => a + (b.setsTarget ?? 0), 0) : 0);
      setTodayWorkout({ done, total });
    });
    return () => {
      unsubMeals();
      unsubWorkout();
    };
  }, [user, todayISO]);

  // Last 7 days history (based on logs)
  React.useEffect(() => {
    if (!user) return;
    (async () => {
      const mealsSnap = await getDocs(query(collection(db, 'users', user.uid, 'mealLogs'), orderBy('updatedAt', 'desc'), limit(7)));
      const workoutSnap = await getDocs(query(collection(db, 'users', user.uid, 'workoutLogs'), orderBy('updatedAt', 'desc'), limit(7)));
      const map = new Map<string, DaySummary>();
      for (const d of mealsSnap.docs) {
        const data = d.data() as any;
        const key = d.id;
        const t = await getDoc(doc(db, 'users', user.uid, 'dailyNutritionTargets', key));
        const total = (t.data() as any)?.meals ?? (Array.isArray(data.completed) ? data.completed.length : 0);
        map.set(key, {
          date: key,
          mealsDone: (Array.isArray(data.completed) ? data.completed.filter(Boolean).length : 0),
          mealsTotal: total,
          setsDone: 0,
          setsTotal: 0,
        });
      }
      for (const d of workoutSnap.docs) {
        const data = d.data() as any;
        const key = d.id;
        const done = Array.isArray(data.exercises) ? data.exercises.reduce((a: number, b: any) => a + (b.setsCompleted ?? 0), 0) : 0;
        const t = await getDoc(doc(db, 'users', user.uid, 'dailyWorkoutTargets', key));
        const total = (t.data() as any)?.totalSets ?? (Array.isArray(data.exercises) ? data.exercises.reduce((a: number, b: any) => a + (b.setsTarget ?? 0), 0) : 0);
        const prev = map.get(key) ?? { date: key, mealsDone: 0, mealsTotal: 0, setsDone: 0, setsTotal: 0 };
        map.set(key, { ...prev, setsDone: done, setsTotal: total });
      }
      const arr = Array.from(map.values()).sort((a: DaySummary, b: DaySummary) => (a.date < b.date ? 1 : -1));
      setHistory(arr);
    })().catch(console.error);
  }, [user]);

  const pct = (done: number, total: number) => (total > 0 ? Math.min(1, done / total) : 0);

  return (
    <Screen>
      <ScrollView>
        <Text variant="titleLarge">Tu progreso</Text>
        <View style={{ height: 12 }} />
        <Card style={{ marginBottom: 12 }}>
          <Card.Title title="Comidas de hoy" right={() => <Chip>{todayMeals.done}/{todayMeals.total}</Chip>} />
          <Card.Content>
            <ProgressBar progress={pct(todayMeals.done, todayMeals.total)} />
          </Card.Content>
        </Card>
        <Card style={{ marginBottom: 12 }}>
          <Card.Title title="Entrenamiento de hoy" right={() => <Chip>{todayWorkout.done}/{todayWorkout.total}</Chip>} />
          <Card.Content>
            <ProgressBar progress={pct(todayWorkout.done, todayWorkout.total)} />
          </Card.Content>
        </Card>

        <List.Section>
          <List.Subheader>Últimos 7 días</List.Subheader>
          {history.map((h: DaySummary) => (
            <Card key={h.date} style={{ marginBottom: 8 }}>
              <Card.Title title={h.date} subtitle={`Comidas ${h.mealsDone}/${h.mealsTotal} · Series ${h.setsDone}/${h.setsTotal}`} />
              <Card.Content>
                <Text variant="bodySmall">Comidas</Text>
                <ProgressBar progress={pct(h.mealsDone, h.mealsTotal)} style={{ marginBottom: 6 }} />
                <Text variant="bodySmall">Entrenamiento</Text>
                <ProgressBar progress={pct(h.setsDone, h.setsTotal)} />
              </Card.Content>
            </Card>
          ))}
        </List.Section>
      </ScrollView>
    </Screen>
  );
};
