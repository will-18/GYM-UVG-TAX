export type Macro = { kcal: number; protein: number; carbs: number; fats: number };
export type MealItem = { food: string; qty: number; unit: string } & Macro;
export type Meal = { name: string; items: MealItem[] };
export type DayPlan = { dayISO: string; meals: Meal[] };
export type MealPlan = { id: string; uid: string; weekStartISO: string; days: DayPlan[] };

// Track which meals were completed for a given day
export type MealLog = {
  id: string; // typically YYYY-MM-DD
  uid: string;
  dayISO: string; // full ISO for the day
  completed: boolean[]; // same order as DayPlan.meals
  updatedAt?: number;
};
