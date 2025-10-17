// Simple meal plan generator according to goal/level.
import { MealPlan, DayPlan, Meal } from '../types/meal';
import { db } from '../../../shared/api/firebase';
import { doc, getDoc, setDoc, onSnapshot, updateDoc } from 'firebase/firestore';

type Goal = 'cut' | 'maintain' | 'bulk';
type Level = 'beginner' | 'intermediate' | 'advanced';

const baseMeals: Meal[] = [
  { name: 'Desayuno', items: [{ food: 'Avena', qty: 60, unit: 'g', kcal: 230, protein: 8, carbs: 40, fats: 4 }, { food: 'Huevos', qty: 2, unit: 'u', kcal: 150, protein: 12, carbs: 2, fats: 10 }] },
  { name: 'Snack AM', items: [{ food: 'Yogur griego', qty: 170, unit: 'g', kcal: 120, protein: 17, carbs: 7, fats: 0 }] },
  { name: 'Almuerzo', items: [{ food: 'Pollo', qty: 150, unit: 'g', kcal: 250, protein: 35, carbs: 0, fats: 9 }, { food: 'Arroz', qty: 120, unit: 'g', kcal: 150, protein: 3, carbs: 34, fats: 1 }] },
  { name: 'Snack PM', items: [{ food: 'Banano', qty: 1, unit: 'u', kcal: 95, protein: 1, carbs: 24, fats: 0 }] },
  { name: 'Cena', items: [{ food: 'Pescado', qty: 150, unit: 'g', kcal: 220, protein: 32, carbs: 0, fats: 9 }, { food: 'Ensalada', qty: 200, unit: 'g', kcal: 80, protein: 2, carbs: 10, fats: 3 }] },
];

function goalFactor(goal: Goal) {
  switch (goal) {
    case 'cut':
      return 0.9;
    case 'bulk':
      return 1.15;
    default:
      return 1;
  }
}

export function generateWeeklyPlan(uid: string, goal: Goal, level: Level, weekStartISO: string): MealPlan {
  const levelFactor = level === 'beginner' ? 0.95 : level === 'advanced' ? 1.1 : 1.0;
  const factor = goalFactor(goal) * levelFactor;
  const days: DayPlan[] = Array.from({ length: 7 }).map((_, i) => {
    const day = new Date(weekStartISO);
    day.setDate(day.getDate() + i);
    const meals = baseMeals.map((m) => ({
      ...m,
      items: m.items.map((it) => ({ ...it, kcal: it.kcal * factor, protein: it.protein * factor, carbs: it.carbs * factor, fats: it.fats * factor })),
    }));
    return { dayISO: day.toISOString(), meals };
  });
  return { id: `${uid}-${weekStartISO}`, uid, weekStartISO, days };
}

// Fetch from Firestore if exists, otherwise generate and persist
export async function fetchOrCreateWeeklyPlan(
  uid: string,
  goal: Goal,
  level: Level,
  weekStartISO: string
): Promise<MealPlan> {
  const id = `${uid}-${weekStartISO}`;
  const ref = doc(db, 'users', uid, 'mealPlans', id);
  const snap = await getDoc(ref);
  if (snap.exists()) return snap.data() as MealPlan;
  const plan = generateWeeklyPlan(uid, goal, level, weekStartISO);
  await setDoc(ref, plan, { merge: true });
  return plan;
}

// --- Meal completion log ---
const dayKey = (iso: string) => iso.slice(0, 10); // YYYY-MM-DD

export function subscribeMealLog(
  uid: string,
  dayISO: string,
  cb: (completed: boolean[]) => void
) {
  const ref = doc(db, 'users', uid, 'mealLogs', dayKey(dayISO));
  return onSnapshot(ref, (snap) => {
    const data = snap.data() as any;
    cb(Array.isArray(data?.completed) ? data.completed : []);
  });
}

export async function toggleMealCompleted(
  uid: string,
  dayISO: string,
  totalMeals: number,
  index: number
) {
  const ref = doc(db, 'users', uid, 'mealLogs', dayKey(dayISO));
  const snap = await getDoc(ref);
  let completed: boolean[] = Array(totalMeals).fill(false);
  if (snap.exists()) {
    const d = snap.data() as any;
    completed = Array.isArray(d?.completed)
      ? [...d.completed, ...Array(Math.max(0, totalMeals - d.completed.length)).fill(false)].slice(0, totalMeals)
      : completed;
  }
  completed[index] = !completed[index];
  if (snap.exists()) {
    await updateDoc(ref, { completed, updatedAt: Date.now(), dayISO });
  } else {
    await setDoc(ref, { id: dayKey(dayISO), uid, dayISO, completed, updatedAt: Date.now() });
  }
}

// Upsert daily nutrition targets (totals for the day) so the dashboard can reset/track per day
export async function upsertDailyNutritionTarget(
  uid: string,
  dayISO: string,
  totals: { kcal: number; protein: number; carbs: number; fats: number },
  meals: number
) {
  const ref = doc(db, 'users', uid, 'dailyNutritionTargets', dayKey(dayISO));
  await setDoc(
    ref,
    {
      id: dayKey(dayISO),
      uid,
      dayISO,
      totals,
      meals,
      updatedAt: Date.now(),
    },
    { merge: true }
  );
}
