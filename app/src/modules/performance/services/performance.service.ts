// CRUD de medidas + cache local básico
import AsyncStorage from '@react-native-async-storage/async-storage';
import NetInfo from '@react-native-community/netinfo';
import { addDoc, collection, deleteDoc, doc, getDocs, orderBy, query, Timestamp, updateDoc } from 'firebase/firestore';
import { db } from '../../../shared/api/firebase';
import { Measurement } from '../types/measurement';

const CACHE_KEY = 'cache:measurements';

export async function listMeasurements(uid: string): Promise<Measurement[]> {
  const state = await NetInfo.fetch();
  if (!state.isConnected) {
    const cached = await AsyncStorage.getItem(CACHE_KEY);
    return cached ? (JSON.parse(cached) as Measurement[]) : [];
  }
  const q = query(collection(db, 'users', uid, 'measurements'), orderBy('dateISO', 'desc'));
  const snap = await getDocs(q);
  const items = snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Measurement, 'id'>) }));
  await AsyncStorage.setItem(CACHE_KEY, JSON.stringify(items.slice(0, 90)));
  return items;
}

export async function createMeasurement(uid: string, payload: Omit<Measurement, 'id' | 'uid'>) {
  const ref = await addDoc(collection(db, 'users', uid, 'measurements'), {
    ...payload,
    uid,
    createdAt: Timestamp.now(),
  });
  return ref.id;
}

export async function updateMeasurement(uid: string, id: string, partial: Partial<Measurement>) {
  await updateDoc(doc(db, 'users', uid, 'measurements', id), partial);
}

export async function deleteMeasurement(uid: string, id: string) {
  await deleteDoc(doc(db, 'users', uid, 'measurements', id));
}

