import React from 'react';
import { Chip } from 'react-native-paper';

type Props = { label: string; value: number; unit?: string };

export const MacroBadge: React.FC<Props> = ({ label, value, unit }) => (
  <Chip>{`${label}: ${Math.round(value)}${unit ?? ''}`}</Chip>
);
