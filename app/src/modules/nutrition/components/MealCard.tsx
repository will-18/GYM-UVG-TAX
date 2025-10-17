import React from 'react';
import { Card, Checkbox } from 'react-native-paper';
import { Meal } from '../types/meal';
import { View } from 'react-native';
import { MacroBadge } from './MacroBadge';
import { sumMacros } from '../../../shared/utils/macros';
import { Text } from '../../../shared/ui/Text';

export const MealCard: React.FC<{ meal: Meal; index?: number; completed?: boolean; onToggle?: () => void }> = ({ meal, index, completed, onToggle }) => {
  const macros = sumMacros(meal.items);
  return (
    <Card style={{ marginBottom: 12 }}>
      <Card.Title
        title={meal.name}
        subtitle={`${Math.round(macros.kcal)} kcal`}
        right={() => (
          <Checkbox status={completed ? 'checked' : 'unchecked'} onPress={onToggle} />
        )}
      />
      <Card.Content>
        <View style={{ flexDirection: 'row', gap: 8, marginBottom: 8 }}>
          <MacroBadge label="Proteínas" value={macros.protein} unit="g" />
          <MacroBadge label="Carbohidratos" value={macros.carbs} unit="g" />
          <MacroBadge label="Grasas" value={macros.fats} unit="g" />
        </View>
        {meal.items.map((it, idx) => (
          <Text key={idx} variant="bodyMedium">{`• ${it.qty} ${it.unit} ${it.food} (${Math.round(it.kcal)} kcal)`}</Text>
        ))}
      </Card.Content>
    </Card>
  );
};
