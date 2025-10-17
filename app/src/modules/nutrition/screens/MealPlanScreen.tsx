import React from 'react';
import { ScrollView, View } from 'react-native';
import { Screen } from '../../../shared/ui/Screen';
import { MealCard } from '../components/MealCard';
import { fetchOrCreateWeeklyPlan, subscribeMealLog, toggleMealCompleted, upsertDailyNutritionTarget } from '../services/nutrition.service';
import { useAuthStore } from '../../../shared/store';
import { Text } from '../../../shared/ui/Text';
import { sumMacros } from '../../../shared/utils/macros';

export const MealPlanScreen: React.FC = () => {
  const user = useAuthStore((s) => s.user);
  const profile = useAuthStore((s) => s.profile);
  const [plan, setPlan] = React.useState<any | null>(null);
  const [completed, setCompleted] = React.useState<boolean[]>([]);
  const [todayISO] = React.useState<string>(new Date().toISOString());

  React.useEffect(() => {
    if (!user || !profile?.goal || !profile?.level) return;
    const monday = new Date();
    const day = monday.getDay();
    const diff = monday.getDate() - day + (day === 0 ? -6 : 1); // set to Monday
    const start = new Date(monday.setDate(diff));
    fetchOrCreateWeeklyPlan(
      user.uid,
      profile.goal as any,
      profile.level as any,
      start.toISOString()
    )
      .then(setPlan)
      .catch(console.error);
    // Also subscribe to the completion log for TODAY (not Monday)
    const unsub = subscribeMealLog(user.uid, todayISO, setCompleted);
    return () => unsub();
  }, [user, profile, todayISO]);

  // Upsert today's nutrition targets for dashboard (hook must not be conditional)
  React.useEffect(() => {
    if (!user || !plan) return;
    // Determine today's day from the weekly plan
    const weekStartISO = plan.weekStartISO || plan.days[0]?.dayISO;
    const startKey = (weekStartISO || '').slice(0, 10);
    const todayKey = todayISO.slice(0, 10);
    let today = plan.days[0];
    const idx = Math.max(
      0,
      Math.min(
        6,
        Math.floor((new Date(todayKey).getTime() - new Date(startKey).getTime()) / (24 * 3600 * 1000))
      )
    );
    if (plan.days[idx]) today = plan.days[idx];
    const totals = sumMacros(today.meals.flatMap((m: any) => m.items));
    const totalMeals = today.meals.length;
    upsertDailyNutritionTarget(user.uid, todayISO, totals, totalMeals).catch(console.error);
  }, [user, plan, todayISO]);

  if (!plan) return <Screen>{null}</Screen>;

  // Pick today's day from the plan by comparing YYYY-MM-DD
  const weekStartISO = plan.weekStartISO || plan.days[0]?.dayISO;
  const startKey = (weekStartISO || '').slice(0, 10);
  const todayKey = todayISO.slice(0, 10);
  let today = plan.days[0];
  const idx = Math.max(0, Math.min(6, Math.floor((new Date(todayKey).getTime() - new Date(startKey).getTime()) / (24 * 3600 * 1000))));
  if (plan.days[idx]) today = plan.days[idx];
  const totals = sumMacros(today.meals.flatMap((m: any) => m.items));
  const done = completed.filter(Boolean).length;
  const totalMeals = today.meals.length;
  const onToggleMeal = (idx: number) => {
    if (!user) return;
    toggleMealCompleted(user.uid, todayISO, totalMeals, idx).catch(console.error);
  };

  return (
    <Screen>
      <ScrollView>
        <View style={{ marginBottom: 12 }}>
          <Text variant="titleLarge">Tu plan de hoy</Text>
          <Text variant="bodyMedium">Objetivo: {profile?.goal === 'cut' ? 'Perder grasa' : profile?.goal === 'bulk' ? 'Ganar músculo' : 'Mantener'}</Text>
          <Text variant="bodyMedium">Nivel: {profile?.level === 'beginner' ? 'Principiante' : profile?.level === 'advanced' ? 'Avanzado' : 'Intermedio'}</Text>
          <Text variant="bodyMedium">Total del día: {Math.round(totals.kcal)} kcal · Proteínas {Math.round(totals.protein)} g · Carbohidratos {Math.round(totals.carbs)} g · Grasas {Math.round(totals.fats)} g</Text>
          <Text variant="bodyMedium">Comidas completadas: {done}/{totalMeals}</Text>
        </View>
        {today.meals.map((m: any, idx: number) => (
          <MealCard key={idx} meal={m} index={idx} completed={!!completed[idx]} onToggle={() => onToggleMeal(idx)} />
        ))}
        <View style={{ height: 8 }} />
        <Text variant="bodySmall" style={{ opacity: 0.7 }}>
          Tip: las porciones son orientativas. Ajusta cantidades según hambre y progreso.
        </Text>
      </ScrollView>
    </Screen>
  );
};
