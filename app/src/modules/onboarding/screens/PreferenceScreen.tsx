import React from 'react';
import { View } from 'react-native';
import { Button } from '../../../shared/ui/Button';
import { Text } from '../../../shared/ui/Text';
import { Screen } from '../../../shared/ui/Screen';
import { db } from '../../../shared/api/firebase';
import { doc, setDoc, Timestamp } from 'firebase/firestore';
import { useAuthStore } from '../../../shared/store';

export const PreferenceScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
  const user = useAuthStore((s) => s.user);

  const setMode = async (mode: 'home' | 'gym') => {
    if (!user) return;
    await setDoc(
      doc(db, 'users', user.uid, 'profile', 'profile'),
      { mode, createdAt: Timestamp.now() },
      { merge: true }
    );
    // No navigation reset here. Once the profile has mode, AppNavigator
    // re-evaluates and switches to the Home stack automatically.
  };

  return (
    <Screen>
      <Text variant="headlineMedium">¿Dónde entrenas?</Text>
      <View style={{ height: 16 }} />
      <Button onPress={() => setMode('home')}>Casa</Button>
      <View style={{ height: 8 }} />
      <Button onPress={() => setMode('gym')}>Gimnasio</Button>
    </Screen>
  );
};
