import { View, Text, StyleSheet } from 'react-native';
import type { BloodTest } from '../types';

type Props = {
  markerName: string;
  tests: BloodTest[];
};

export function MarkerTrendChart({ markerName, tests }: Props) {
  const points = tests
    .flatMap((test) =>
      test.markers
        .filter((m) => m.name === markerName)
        .map((m) => ({ date: test.recorded_at, value: m.value, unit: m.unit })),
    )
    .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

  return (
    <View style={styles.container}>
      <Text style={styles.notice}>Gráfico disponível apenas no app mobile.</Text>
      {points.map((p, i) => (
        <View key={i} style={styles.row}>
          <Text style={styles.date}>
            {new Date(p.date).toLocaleDateString('pt-BR', {
              day: '2-digit',
              month: 'short',
              year: 'numeric',
            })}
          </Text>
          <Text style={styles.value}>
            {p.value} {p.unit}
          </Text>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 16,
    gap: 8,
  },
  notice: {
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
