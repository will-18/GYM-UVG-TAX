import React from 'react';
import { View } from 'react-native';
import { Button } from '../../../shared/ui/Button';
import { Text } from '../../../shared/ui/Text';
import { Screen } from '../../../shared/ui/Screen';
import { db } from '../../../shared/api/firebase';
import { doc, setDoc } from 'firebase/firestore';
import { useAuthStore } from '../../../shared/store';

export const LevelScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
  const user = useAuthStore((s) => s.user);

  const setLevel = async (level: 'beginner' | 'intermediate' | 'advanced') => {
    if (!user) return;
    await setDoc(doc(db, 'users', user.uid, 'profile', 'profile'), { level }, { merge: true });
    navigation.navigate('Preference');
  };

  return (
    <Screen>
      <Text variant="headlineMedium">Tu nivel</Text>
      <View style={{ height: 16 }} />
      <Button onPress={() => setLevel('beginner')}>Principiante</Button>
      <View style={{ height: 8 }} />
      <Button onPress={() => setLevel('intermediate')}>Intermedio</Button>
      <View style={{ height: 8 }} />
      <Button onPress={() => setLevel('advanced') as any}>Avanzado</Button>
    </Screen>
  );
};
