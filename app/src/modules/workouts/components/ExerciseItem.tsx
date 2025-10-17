import React from 'react';
import { List, Checkbox } from 'react-native-paper';
import { Exercise } from '../types/workout';

type Props = {
  ex: Exercise;
  setsCompleted?: number;
  onIncrement?: () => void;
};

export const ExerciseItem: React.FC<Props> = ({ ex, setsCompleted = 0, onIncrement }) => {
  const subtitleParts = [
    `${setsCompleted}/${ex.sets} series`,
    ex.equipment,
    ex.restSec ? `Descanso ${ex.restSec}s` : undefined,
    ex.intensity ? `${ex.intensity}` : undefined,
  ].filter(Boolean);
  const done = setsCompleted >= (ex.sets ?? 0);
  return (
    <List.Item
      title={`${ex.name} ${ex.sets}x${ex.reps}${ex.focus ? ' · ' + ex.focus : ''}`}
      description={subtitleParts.join(' · ')}
      onPress={onIncrement}
      left={() => <Checkbox status={done ? 'checked' : 'unchecked'} onPress={onIncrement} />}
    />
  );
};
