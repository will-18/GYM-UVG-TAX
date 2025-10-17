import React from 'react';
import { View, Image } from 'react-native';
import { Card, Chip, ProgressBar } from 'react-native-paper';
import { Exercise } from '../types/workout';

type Props = {
  ex: Exercise;
  setsCompleted: number;
  onIncrement: () => void;
};

export const ExerciseCard: React.FC<Props> = ({ ex, setsCompleted, onIncrement }) => {
  const chips: string[] = [];
  if (ex.equipment) chips.push(ex.equipment);
  if (ex.focus) chips.push(
    ex.focus === 'strength' ? 'Fuerza' : ex.focus === 'hypertrophy' ? 'Hipertrofia' : 'Resistencia'
  );
  if (ex.restSec) chips.push(`Descanso ${ex.restSec}s`);
  if (ex.intensity) chips.push(ex.intensity);

  const totalSets = ex.sets ?? 0;
  const progress = totalSets > 0 ? Math.min(1, setsCompleted / totalSets) : 0;

  // Simple placeholder based on the exercise name if no image provided
  const uri = ex.imageUrl || `https://picsum.photos/seed/${encodeURIComponent(ex.name)}/800/450`;

  return (
    <Card style={{ marginBottom: 12 }}>
      <Card.Title title={ex.name} subtitle={`${ex.sets} x ${ex.reps}`} />
      <Image source={{ uri }} style={{ width: '100%', height: 160, backgroundColor: '#f2f2f2' }} resizeMode="cover" />
      <Card.Content>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 8 }}>
          {chips.map((c, i) => (
            <Chip key={i} compact>{c}</Chip>
          ))}
        </View>
        <ProgressBar progress={progress} style={{ marginBottom: 8 }} />
        <View style={{ flexDirection: 'row', gap: 8, flexWrap: 'wrap' }}>
          {Array.from({ length: totalSets }).map((_, i) => (
            <Chip
              key={i}
              selected={i < setsCompleted}
              onPress={onIncrement}
            >
              Serie {i + 1}
            </Chip>
          ))}
        </View>
      </Card.Content>
    </Card>
  );
};
