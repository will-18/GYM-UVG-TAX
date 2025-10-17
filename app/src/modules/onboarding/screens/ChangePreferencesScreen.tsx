import React from 'react';
import { View } from 'react-native';
import { Screen } from '../../../shared/ui/Screen';
import { Text } from '../../../shared/ui/Text';
import { Chip } from 'react-native-paper';
import { useAuthStore } from '../../../shared/store';
import { db } from '../../../shared/api/firebase';
import { doc, setDoc } from 'firebase/firestore';

export const ChangePreferencesScreen: React.FC = () => {
  const user = useAuthStore((s) => s.user);
  const profile = useAuthStore((s) => s.profile);

  const update = async (partial: Record<string, any>) => {
    if (!user) return;
    await setDoc(doc(db, 'users', user.uid, 'profile', 'profile'), partial, { merge: true });
  };

  const ChoiceRow: React.FC<{
    label: string;
    options: { value: string; text: string }[];
    value?: string | null;
    onSelect: (v: string) => void;
  }> = ({ label, options, value, onSelect }) => (
    <View style={{ marginBottom: 16 }}>
      <Text variant="titleMedium" style={{ marginBottom: 8 }}>{label}</Text>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
        {options.map((o) => (
          <Chip key={o.value} selected={value === o.value} onPress={() => onSelect(o.value)}>
            {o.text}
          </Chip>
        ))}
      </View>
    </View>
  );

  return (
    <Screen>
      <Text variant="headlineMedium" style={{ marginBottom: 16 }}>Preferencias</Text>
      <ChoiceRow
        label="Objetivo"
        value={profile?.goal ?? null}
        onSelect={(v) => update({ goal: v })}
        options={[
          { value: 'cut', text: 'Perder grasa' },
          { value: 'maintain', text: 'Mantener' },
          { value: 'bulk', text: 'Ganar músculo' },
        ]}
      />
      <ChoiceRow
        label="Nivel"
        value={profile?.level ?? null}
        onSelect={(v) => update({ level: v })}
        options={[
          { value: 'beginner', text: 'Principiante' },
          { value: 'intermediate', text: 'Intermedio' },
          { value: 'advanced', text: 'Avanzado' },
        ]}
      />
      <ChoiceRow
        label="Dónde entrenas"
        value={profile?.mode ?? null}
        onSelect={(v) => update({ mode: v })}
        options={[
          { value: 'home', text: 'Casa' },
          { value: 'gym', text: 'Gimnasio' },
        ]}
      />
      <Text variant="bodySmall" style={{ opacity: 0.7 }}>
        Los cambios se guardan automáticamente.
      </Text>
    </Screen>
  );
};
