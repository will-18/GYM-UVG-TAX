import { WorkoutPlan, SplitDay, Exercise } from '../types/workout';
import { db } from '../../../shared/api/firebase';
import { doc, getDoc, setDoc, onSnapshot, updateDoc } from 'firebase/firestore';

const splits: Record<'home' | 'gym', { group: string; ex: Exercise[] }[]> = {
  home: [
    { group: 'Pecho', ex: [{ name: 'Flexiones', sets: 4, reps: 12 }] },
    { group: 'Espalda', ex: [{ name: 'Remo con banda', sets: 4, reps: 15 }] },
    { group: 'Piernas', ex: [{ name: 'Sentadillas', sets: 5, reps: 12 }] },
    { group: 'Hombros', ex: [{ name: 'Elevaciones laterales banda', sets: 4, reps: 15 }] },
    { group: 'Brazos', ex: [{ name: 'Fondos en banca', sets: 4, reps: 12 }] },
    { group: 'Core/Cardio', ex: [{ name: 'Plancha', sets: 4, reps: 45 }] },
  ],
  gym: [
    { group: 'Pecho', ex: [{ name: 'Press banca', sets: 4, reps: 8, equipment: 'barbell' }] },
    { group: 'Espalda', ex: [{ name: 'Jalón al pecho', sets: 4, reps: 10, equipment: 'machine' }] },
    { group: 'Piernas', ex: [{ name: 'Prensa', sets: 5, reps: 10, equipment: 'machine' }] },
    { group: 'Hombros', ex: [{ name: 'Press militar', sets: 4, reps: 8, equipment: 'barbell' }] },
    { group: 'Brazos', ex: [{ name: 'Curl bíceps', sets: 4, reps: 12, equipment: 'dumbbell' }] },
    { group: 'Core/Cardio', ex: [{ name: 'Curl abdominal', sets: 4, reps: 15 }] },
  ],
};

// Enhanced library of exercises with focus/intensity metadata
const withImages = (arr: Exercise[]): Exercise[] =>
  arr.map((e): Exercise => ({ ...e, imageUrl: `https://picsum.photos/seed/${encodeURIComponent(e.name)}/800/450` }));
const enhancedSplits: Record<'home' | 'gym', { group: string; ex: Exercise[] }[]> = {
  home: [
    {
      group: 'Pecho',
      ex: withImages([
        { name: 'Flexiones', sets: 4, reps: 12, focus: 'hypertrophy', restSec: 60 },
        { name: 'Flexiones declinadas', sets: 3, reps: 12, focus: 'hypertrophy', restSec: 60 },
        { name: 'Fondos entre sillas', sets: 3, reps: 10, focus: 'strength', restSec: 90 },
        { name: 'Aperturas con banda', sets: 3, reps: 15, focus: 'endurance', restSec: 45 },
      ]),
    },
    {
      group: 'Espalda',
      ex: withImages([
        { name: 'Remo con banda', sets: 4, reps: 15, focus: 'hypertrophy', restSec: 60 },
        { name: 'Remo invertido mesa', sets: 3, reps: 10, focus: 'strength', restSec: 90 },
        { name: 'Pull-aparts con banda', sets: 3, reps: 20, focus: 'endurance', restSec: 45 },
      ]),
    },
    {
      group: 'Piernas',
      ex: withImages([
        { name: 'Sentadillas', sets: 5, reps: 12, focus: 'hypertrophy', restSec: 75 },
        { name: 'Zancadas', sets: 3, reps: 10, focus: 'hypertrophy', restSec: 60 },
        { name: 'Puente de glúteos', sets: 4, reps: 12, focus: 'hypertrophy', restSec: 60 },
        { name: 'Pantorrillas elevación', sets: 4, reps: 15, focus: 'endurance', restSec: 45 },
      ]),
    },
    {
      group: 'Hombros',
      ex: withImages([
        { name: 'Pike push-ups', sets: 4, reps: 10, focus: 'strength', restSec: 90 },
        { name: 'Elevaciones laterales banda', sets: 3, reps: 15, focus: 'hypertrophy', restSec: 60 },
        { name: 'Face pulls banda', sets: 3, reps: 20, focus: 'endurance', restSec: 45 },
      ]),
    },
    {
      group: 'Brazos',
      ex: withImages([
        { name: 'Fondos en banca', sets: 4, reps: 12, focus: 'hypertrophy', restSec: 60 },
        { name: 'Curl bíceps con banda', sets: 3, reps: 15, focus: 'hypertrophy', restSec: 60 },
        { name: 'Extensión tríceps banda', sets: 3, reps: 15, focus: 'hypertrophy', restSec: 60 },
      ]),
    },
    {
      group: 'Core/Cardio',
      ex: withImages([
        { name: 'Plancha', sets: 4, reps: 45, focus: 'endurance', restSec: 45 },
        { name: 'Escaladores', sets: 3, reps: 40, focus: 'endurance', restSec: 45 },
        { name: 'Burpees (mod.)', sets: 3, reps: 12, focus: 'endurance', restSec: 60 },
      ]),
    },
  ],
  gym: [
    {
      group: 'Pecho',
      ex: withImages([
        { name: 'Press banca', sets: 4, reps: 8, equipment: 'barbell', focus: 'strength', restSec: 120 },
        { name: 'Press inclinado mancuernas', sets: 3, reps: 10, equipment: 'dumbbell', focus: 'hypertrophy', restSec: 90 },
        { name: 'Aperturas mancuernas', sets: 3, reps: 12, equipment: 'dumbbell', focus: 'hypertrophy', restSec: 60 },
        { name: 'Fondos en paralelas', sets: 3, reps: 8, focus: 'strength', restSec: 120 },
      ]),
    },
    {
      group: 'Espalda',
      ex: withImages([
        { name: 'Dominadas / Jalón al pecho', sets: 4, reps: 8, equipment: 'bar/pulldown', focus: 'strength', restSec: 120 },
        { name: 'Remo con barra', sets: 4, reps: 8, equipment: 'barbell', focus: 'strength', restSec: 120 },
        { name: 'Remo en polea', sets: 3, reps: 12, equipment: 'machine', focus: 'hypertrophy', restSec: 75 },
        { name: 'Pullover cuerda', sets: 3, reps: 12, equipment: 'cable', focus: 'hypertrophy', restSec: 60 },
      ]),
    },
    {
      group: 'Piernas',
      ex: withImages([
        { name: 'Sentadilla', sets: 5, reps: 6, equipment: 'barbell', focus: 'strength', restSec: 150 },
        { name: 'Prensa', sets: 4, reps: 10, equipment: 'machine', focus: 'hypertrophy', restSec: 120 },
        { name: 'Peso muerto rumano', sets: 4, reps: 8, equipment: 'barbell', focus: 'strength', restSec: 150 },
        { name: 'Curl femoral', sets: 3, reps: 12, equipment: 'machine', focus: 'hypertrophy', restSec: 90 },
        { name: 'Elevación de pantorrilla', sets: 4, reps: 15, equipment: 'machine', focus: 'endurance', restSec: 60 },
      ]),
    },
    {
      group: 'Hombros',
      ex: withImages([
        { name: 'Press militar', sets: 4, reps: 6, equipment: 'barbell', focus: 'strength', restSec: 150 },
        { name: 'Elevaciones laterales', sets: 3, reps: 15, equipment: 'dumbbell', focus: 'hypertrophy', restSec: 60 },
        { name: 'Pájaros', sets: 3, reps: 15, equipment: 'dumbbell', focus: 'hypertrophy', restSec: 60 },
      ]),
    },
    {
      group: 'Brazos',
      ex: withImages([
        { name: 'Curl bíceps', sets: 3, reps: 12, equipment: 'dumbbell', focus: 'hypertrophy', restSec: 60 },
        { name: 'Press francés', sets: 3, reps: 10, equipment: 'barbell', focus: 'hypertrophy', restSec: 75 },
        { name: 'Curl martillo', sets: 3, reps: 12, equipment: 'dumbbell', focus: 'hypertrophy', restSec: 60 },
        { name: 'Extensión tríceps polea', sets: 3, reps: 12, equipment: 'cable', focus: 'hypertrophy', restSec: 60 },
      ]),
    },
    {
      group: 'Core/Cardio',
      ex: withImages([
        { name: 'Plancha', sets: 4, reps: 45, focus: 'endurance', restSec: 45 },
        { name: 'Crunch cable', sets: 4, reps: 15, equipment: 'cable', focus: 'hypertrophy', restSec: 60 },
        { name: 'HIIT bici 30:30', sets: 8, reps: 1, equipment: 'bike', focus: 'endurance', restSec: 30, intensity: 'Esfuerzo alto' },
      ]),
    },
  ],
};

export function buildWorkoutPlan(uid: string, mode: 'home' | 'gym'): WorkoutPlan {
  const base = enhancedSplits[mode] ?? splits[mode];
  const split: SplitDay[] = base.map((d, i) => ({ day: i + 1, muscleGroup: d.group, exercises: d.ex }));
  return { id: `${uid}-${mode}`, uid, mode, split };
}

export async function fetchOrCreateWorkoutPlan(uid: string, mode: 'home' | 'gym'): Promise<WorkoutPlan> {
  const id = `${uid}-${mode}`;
  const ref = doc(db, 'users', uid, 'workoutPlans', id);
  const snap = await getDoc(ref);
  if (snap.exists()) return snap.data() as WorkoutPlan;
  const plan = buildWorkoutPlan(uid, mode);
  await setDoc(ref, plan, { merge: true });
  return plan;
}

// Force-regenerate the plan using the latest exercise library and overwrite in Firestore
export async function regenerateWorkoutPlan(uid: string, mode: 'home' | 'gym'): Promise<WorkoutPlan> {
  const id = `${uid}-${mode}`;
  const ref = doc(db, 'users', uid, 'workoutPlans', id);
  const plan = buildWorkoutPlan(uid, mode);
  await setDoc(ref, plan, { merge: true });
  return plan;
}

// Recommendation logic based on goal and level
export type Goal = 'cut' | 'maintain' | 'bulk';
export type Level = 'beginner' | 'intermediate' | 'advanced';

export function recommendVolume(goal: Goal, level: Level, ex: Exercise): { sets: number; reps: number; restSec?: number; intensity?: string } {
  // Base multipliers: beginner gets slightly fewer sets
  const levelFactor = level === 'beginner' ? 0.85 : level === 'advanced' ? 1.15 : 1;
  let sets = ex.sets;
  let reps = ex.reps;
  let restSec = ex.restSec ?? 90;
  let intensity: string | undefined;
  switch (goal) {
    case 'cut':
      sets = Math.max(3, Math.round(ex.sets * levelFactor));
      reps = Math.max(12, ex.reps + 4);
      restSec = Math.max(45, Math.round((ex.restSec ?? 60) * 0.9));
      intensity = ex.focus === 'strength' ? '%1RM 60–70 · RPE 6–7' : '%1RM 55–65 · RPE 6–7';
      break;
    case 'bulk':
      sets = Math.max(4, Math.round(ex.sets * 1.2 * levelFactor));
      reps = Math.max(6, Math.min(10, ex.reps - 2));
      restSec = Math.max(75, Math.round((ex.restSec ?? 90) * 1.0));
      intensity = ex.focus === 'strength' ? '%1RM 75–85 · RPE 7–8' : '%1RM 65–75 · RPE 7–8';
      break;
    default: // maintain
      sets = Math.max(3, Math.round(ex.sets * levelFactor));
      reps = Math.max(8, Math.min(12, ex.reps));
      restSec = Math.max(60, ex.restSec ?? 90);
      intensity = ex.focus === 'strength' ? '%1RM 70–80 · RPE 7' : '%1RM 60–70 · RPE 6–7';
      break;
  }
  return { sets, reps, restSec, intensity };
}

// ---- Workout daily progress logging ----
const dayKey = (iso: string) => iso.slice(0, 10);

export async function initWorkoutLog(
  uid: string,
  dayISO: string,
  meta: { name: string; setsTarget: number }[],
  dayIndex?: number,
  group?: string
): Promise<void> {
  const ref = doc(db, 'users', uid, 'workoutLogs', dayKey(dayISO));
  const snap = await getDoc(ref);
  if (!snap.exists()) {
    const log = {
      id: dayKey(dayISO),
      uid,
      dayISO,
      dayIndex,
      group,
      exercises: meta.map((m) => ({ name: m.name, setsCompleted: 0, setsTarget: m.setsTarget })),
      updatedAt: Date.now(),
    };
    await setDoc(ref, log as any);
  }
}

// Upsert a daily workout target (total sets planned) for dashboard
export async function upsertDailyWorkoutTarget(
  uid: string,
  dayISO: string,
  totalSets: number
) {
  const ref = doc(db, 'users', uid, 'dailyWorkoutTargets', dayKey(dayISO));
  await setDoc(
    ref,
    { id: dayKey(dayISO), uid, dayISO, totalSets, updatedAt: Date.now() },
    { merge: true }
  );
}

export function subscribeWorkoutLog(
  uid: string,
  dayISO: string,
  cb: (exercises: { name: string; setsCompleted: number; setsTarget: number }[] | null) => void
) {
  const ref = doc(db, 'users', uid, 'workoutLogs', dayKey(dayISO));
  return onSnapshot(ref, (snap) => {
    if (!snap.exists()) return cb(null);
    const data = snap.data() as any;
    cb(data.exercises ?? []);
  });
}

export async function incrementExerciseSet(
  uid: string,
  dayISO: string,
  index: number,
  setsTargets: number[],
  names: string[]
) {
  const ref = doc(db, 'users', uid, 'workoutLogs', dayKey(dayISO));
  const snap = await getDoc(ref);
  const total = setsTargets[index] ?? 0;
  if (snap.exists()) {
    const data = snap.data() as any;
    const ex = Array.isArray(data.exercises) ? data.exercises : [];
    while (ex.length < setsTargets.length) ex.push({ name: names[ex.length] ?? `E${ex.length+1}`, setsCompleted: 0, setsTarget: setsTargets[ex.length] ?? 0 });
    const curr = ex[index]?.setsCompleted ?? 0;
    const next = curr >= total ? 0 : Math.min(total, curr + 1);
    ex[index] = { ...(ex[index] ?? { name: names[index] ?? `E${index+1}`, setsTarget: total, setsCompleted: 0 }), setsCompleted: next, setsTarget: total };
    await updateDoc(ref, { exercises: ex, updatedAt: Date.now() });
  } else {
    const init = setsTargets.map((t, i) => ({ name: names[i] ?? `E${i+1}`, setsCompleted: i === index ? 1 : 0, setsTarget: t ?? 0 }));
    const log = { id: dayKey(dayISO), uid, dayISO, exercises: init, updatedAt: Date.now() };
    await setDoc(ref, log as any);
  }
}
