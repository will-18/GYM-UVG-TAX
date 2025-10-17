import React from 'react';
import { FlatList, View, Alert } from 'react-native';
import { Screen } from '../../../shared/ui/Screen';
import { Button } from '../../../shared/ui/Button';
import { MeasurementCard } from '../components/MeasurementCard';
import { listMeasurements } from '../services/performance.service';
import { useAuthStore } from '../../../shared/store';
import { Measurement } from '../types/measurement';
import { db } from '../../../shared/api/firebase';
import { collection, onSnapshot, orderBy, query } from 'firebase/firestore';

export const MeasurementsListScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
  const user = useAuthStore((s) => s.user);
  const [items, setItems] = React.useState<Measurement[]>([]);

  React.useEffect(() => {
    if (!user) return;
    // Suscripción en tiempo real para reflejar inmediatamente las nuevas medidas
    const q = query(collection(db, 'users', user.uid, 'measurements'), orderBy('dateISO', 'desc'));
    const unsub = onSnapshot(
      q,
      (snap) => {
        const docs = snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Measurement, 'id'>) }));
        setItems(docs as Measurement[]);
      },
      (err) => {
        console.error(err);
        // Fallback a lectura puntual si la suscripción falla
        listMeasurements(user.uid).then(setItems).catch(() => {
          Alert.alert('Error', 'No se pudieron cargar las medidas.');
        });
      }
    );
    return () => unsub();
  }, [user]);

  return (
    <Screen>
      <View style={{ marginBottom: 8 }}>
        <Button onPress={() => navigation.navigate('MeasurementDetail', { id: 'new' })}>Registrar medidas</Button>
      </View>
      <FlatList data={items} keyExtractor={(it) => it.id} renderItem={({ item }) => (
        <MeasurementCard item={item} onPress={() => navigation.navigate('MeasurementDetail', { id: item.id })} />
      )} />
    </Screen>
  );
};
