import React from 'react';
import { Card, Chip } from 'react-native-paper';
import { SplitDay } from '../types/workout';
import { View } from 'react-native';

const groupEmoji: Record<string, string> = {
  Pecho: '💪',
  Espalda: '🏋️',
  Piernas: '🦵',
  Hombros: '🏋️‍♂️',
  Brazos: '🛠️',
  'Core/Cardio': '🔥',
};

export const WorkoutDayCard: React.FC<{ day: SplitDay; onPress?: () => void; goalLabel?: string }> = ({ day, onPress, goalLabel }) => (
  <Card style={{ marginBottom: 10 }} onPress={onPress}>
    <Card.Title title={`Día ${day.day}: ${day.muscleGroup} ${groupEmoji[day.muscleGroup] ?? ''}`} subtitle={`${day.exercises.length} ejercicios${goalLabel ? ' · objetivo: ' + goalLabel : ''}`} />
    <Card.Content>
      <View style={{ flexDirection: 'row', gap: 8, flexWrap: 'wrap' }}>
        {day.exercises.slice(0, 3).map((e, i) => (
          <Chip key={i} compact>{e.name}</Chip>
        ))}
      </View>
    </Card.Content>
  </Card>
);
