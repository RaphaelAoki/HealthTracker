import { View, Text, StyleSheet } from 'react-native';
import type { WeightEntry } from '../types';

type Props = {
  entries: WeightEntry[];
};

export function WeightChart({ entries }: Props) {
  const data = [...entries].slice(0, 30).reverse();

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Histórico de peso (kg) — gráfico disponível apenas no app mobile</Text>
      {data.map((e, i) => (
        <View key={e.id} style={styles.row}>
          <Text style={styles.date}>
            {new Date(e.recorded_at).toLocaleDateString('pt-BR', {
              day: '2-digit',
              month: 'short',
              year: 'numeric',
            })}
          </Text>
          <Text style={styles.value}>{e.weight_kg} kg</Text>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 16,
    gap: 6,
  },
  title: {
    color: '#6b7280',
    fontSize: 12,
    fontStyle: 'italic',
    marginBottom: 8,
    textAlign: 'center',
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 4,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#374151',
  },
  date: {
    color: '#9ca3af',
    fontSize: 13,
  },
  value: {
    color: '#e5e7eb',
    fontSize: 13,
    fontWeight: '600',
  },
});
