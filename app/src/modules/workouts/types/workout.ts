export type Exercise = {
  name: string;
  sets: number;
  reps: number;
  equipment?: string;
  focus?: 'strength' | 'hypertrophy' | 'endurance';
  restSec?: number;
  intensity?: string; // e.g., "%1RM 60–75" or "RPE 6–7"
  imageUrl?: string;
};
export type SplitDay = { day: number; muscleGroup: string; exercises: Exercise[] };
export type WorkoutPlan = { id: string; uid: string; mode: 'home' | 'gym'; split: SplitDay[] };

// Daily workout log to track progress for dashboard
export type WorkoutLog = {
  id: string; // YYYY-MM-DD
  uid: string;
  dayISO: string; // full ISO date
  dayIndex?: number; // optional link to plan day
  group?: string;
  exercises: { name: string; setsCompleted: number; setsTarget: number }[];
  updatedAt?: number;
};
