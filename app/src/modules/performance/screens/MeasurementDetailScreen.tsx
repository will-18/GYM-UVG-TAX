import React from 'react';
import { Screen } from '../../../shared/ui/Screen';
import { MeasurementForm } from '../components/MeasurementForm';
import { useAuthStore } from '../../../shared/store';
import { createMeasurement, updateMeasurement } from '../services/performance.service';

export const MeasurementDetailScreen: React.FC<{ route: any; navigation: any }> = ({ route, navigation }) => {
  const user = useAuthStore((s) => s.user);
  const { id } = route.params ?? { id: 'new' };
  const [values, setValues] = React.useState<Record<string, string>>({});

  const onSubmit = async () => {
    if (!user) return;
    const payload = Object.fromEntries(
      Object.entries(values).map(([k, v]) => [k, v ? Number(v) : undefined])
    ) as any;
    if (id === 'new') {
      await createMeasurement(user.uid, { ...payload, uid: user.uid, dateISO: new Date().toISOString() });
    } else {
      await updateMeasurement(user.uid, id, payload);
    }
    navigation.goBack();
  };

  return <Screen><MeasurementForm values={values} onChange={(k, v) => setValues((s) => ({ ...s, [k]: v }))} onSubmit={onSubmit} /></Screen>;
};

