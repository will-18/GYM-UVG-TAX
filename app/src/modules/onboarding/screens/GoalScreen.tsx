import React from 'react';
import { View } from 'react-native';
import { Button } from '../../../shared/ui/Button';
import { Text } from '../../../shared/ui/Text';
import { Screen } from '../../../shared/ui/Screen';
import { db } from '../../../shared/api/firebase';
import { doc, setDoc } from 'firebase/firestore';
import { useAuthStore } from '../../../shared/store';

export const GoalScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
  const user = useAuthStore((s) => s.user);

  const setGoal = async (goal: 'cut' | 'maintain' | 'bulk') => {
    if (!user) return;
    await setDoc(doc(db, 'users', user.uid, 'profile', 'profile'), { goal }, { merge: true });
    navigation.navigate('Level');
  };

  return (
    <Screen>
      <Text variant="headlineMedium">Tu objetivo</Text>
      <View style={{ height: 16 }} />
      <Button onPress={() => setGoal('cut')}>Perder grasa</Button>
      <View style={{ height: 8 }} />
      <Button onPress={() => setGoal('maintain')}>Mantener</Button>
      <View style={{ height: 8 }} />
      <Button onPress={() => setGoal('bulk')}>Ganar músculo</Button>
    </Screen>
  );
};

