import React from 'react';
import { View } from 'react-native';
import { TextInput } from 'react-native-paper';
import { Button } from '../../../shared/ui/Button';

type Props = {
  values: Record<string, string>;
  onChange: (k: string, v: string) => void;
  onSubmit: () => void;
};

export const MeasurementForm: React.FC<Props> = ({ values, onChange, onSubmit }) => {
  const field = (k: string, label: string) => (
    <>
      <TextInput label={label} value={values[k] || ''} onChangeText={(v) => onChange(k, v)} keyboardType="numeric" />
      <View style={{ height: 8 }} />
    </>
  );
  return (
    <View>
      {field('chest', 'Pecho (cm)')}
      {field('back', 'Espalda (cm)')}
      {field('arm', 'Brazo (cm)')}
      {field('leg', 'Pierna (cm)')}
      {field('waist', 'Cintura (cm)')}
      {field('weight', 'Peso (kg)')}
      {field('bodyFat', '% Grasa (opcional)')}
      <Button onPress={onSubmit}>Guardar</Button>
    </View>
  );
};

