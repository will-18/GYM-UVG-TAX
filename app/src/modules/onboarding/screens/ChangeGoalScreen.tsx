import React from 'react';
import { View } from 'react-native';
import { Screen } from '../../../shared/ui/Screen';
import { Text } from '../../../shared/ui/Text';
import { Button } from '../../../shared/ui/Button';
import { useAuthStore } from '../../../shared/store';
import { db } from '../../../shared/api/firebase';
import { doc, setDoc } from 'firebase/firestore';

export const ChangeGoalScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
  const user = useAuthStore((s) => s.user);

  const updateGoal = async (goal: 'cut' | 'maintain' | 'bulk') => {
    if (!user) return;
    await setDoc(doc(db, 'users', user.uid, 'profile', 'profile'), { goal }, { merge: true });
    navigation.goBack();
  };

  return (
    <Screen>
      <Text variant="headlineMedium">Cambiar objetivo</Text>
      <View style={{ height: 16 }} />
      <Button onPress={() => updateGoal('cut')}>Perder grasa</Button>
      <View style={{ height: 8 }} />
      <Button onPress={() => updateGoal('maintain')}>Mantener</Button>
      <View style={{ height: 8 }} />
      <Button onPress={() => updateGoal('bulk')}>Ganar músculo</Button>
    </Screen>
  );
};

