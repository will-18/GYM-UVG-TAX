import React from 'react';
// Using a lightweight placeholder to avoid type issues with victory-native
// If you decide to enable charts, install and import the correct API surface
// from 'victory-native' that matches your version.
import { View } from 'react-native';
import { Measurement } from '../types/measurement';

export const ProgressChart: React.FC<{ data: Measurement[]; metric: keyof Measurement }> = ({ data, metric }) => {
  const chartData = data
    .filter((d) => typeof d[metric] === 'number')
    .map((d) => ({ x: new Date(d.dateISO), y: Number(d[metric]) }));
  return <View />;
};
