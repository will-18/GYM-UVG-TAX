import React from 'react';
import { Card } from 'react-native-paper';
import { Measurement } from '../types/measurement';

export const MeasurementCard: React.FC<{ item: Measurement; onPress?: () => void }> = ({ item, onPress }) => (
  <Card onPress={onPress} style={{ marginBottom: 8 }}>
    <Card.Title title={new Date(item.dateISO).toLocaleDateString()} subtitle={`Peso: ${item.weight ?? '-'} kg | Cintura: ${item.waist ?? '-'} cm`} />
  </Card>
);

