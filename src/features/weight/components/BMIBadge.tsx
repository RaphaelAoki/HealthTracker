import { View, Text, StyleSheet } from 'react-native';
import type { BMICategory, BMIResult } from '../types';

const categoryColors: Record<BMICategory, string> = {
  'Abaixo do peso': '#60a5fa',
  'Normal': '#4ade80',
  'Sobrepeso': '#facc15',
  'Obesidade': '#f87171',
};

type Props = {
  bmi: BMIResult;
};

export function BMIBadge({ bmi }: Props) {
  const color = categoryColors[bmi.category];
  return (
    <View style={[styles.badge, { backgroundColor: color + '22', borderColor: color }]}>
      <Text style={[styles.value, { color }]}>{bmi.value}</Text>
      <Text style={[styles.category, { color }]}>{bmi.category}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    borderWidth: 1,
  },
  value: {
    fontSize: 14,
    fontWeight: '700',
  },
  category: {
    fontSize: 13,
    fontWeight: '500',
  },
});
