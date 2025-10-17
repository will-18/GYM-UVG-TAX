import { Macro } from '../../modules/nutrition/types/meal';

export const sumMacros = (arr: Macro[]): Macro => arr.reduce((a, b) => ({
  kcal: a.kcal + b.kcal,
  protein: a.protein + b.protein,
  carbs: a.carbs + b.carbs,
  fats: a.fats + b.fats,
}), { kcal: 0, protein: 0, carbs: 0, fats: 0 });

