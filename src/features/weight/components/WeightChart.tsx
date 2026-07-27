import { View, Text, StyleSheet, Dimensions } from 'react-native';
import { VictoryChart, VictoryLine, VictoryAxis, VictoryScatter, VictoryTheme } from 'victory-native';
import type { WeightEntry } from '../types';

const SCREEN_WIDTH = Dimensions.get('window').width;

type Props = {
  entries: WeightEntry[];
};

export function WeightChart({ entries }: Props) {
  if (entries.length < 2) {
    return (
      <View style={styles.empty}>
        <Text style={styles.emptyText}>Adicione pelo menos 2 registros para ver o gráfico.</Text>
      </View>
    );
  }

  // últimas 30 entradas, ordem cronológica para o gráfico
  const data = [...entries]
    .slice(0, 30)
    .reverse()
    .map((e, i) => ({ x: i + 1, y: e.weight_kg }));

  const weights = data.map((d) => d.y);
  const min = Math.min(...weights) - 2;
  const max = Math.max(...weights) + 2;

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Histórico de peso (kg)</Text>
      <VictoryChart
        width={SCREEN_WIDTH - 32}
        height={220}
        theme={VictoryTheme.material}
        padding={{ top: 16, bottom: 40, left: 50, right: 20 }}
        domain={{ y: [min, max] }}>
        <VictoryAxis
          style={{
            axis: { stroke: '#374151' },
            tickLabels: { fill: '#6b7280', fontSize: 10 },
            grid: { stroke: 'transparent' },
          }}
          tickFormat={() => ''}
        />
        <VictoryAxis
          dependentAxis
          style={{
            axis: { stroke: '#374151' },
            tickLabels: { fill: '#9ca3af', fontSize: 11 },
            grid: { stroke: '#1f2937', strokeDasharray: '4' },
          }}
        />
        <VictoryLine
          data={data}
          style={{ data: { stroke: '#3b82f6', strokeWidth: 2 } }}
          interpolation="monotoneX"
        />
        <VictoryScatter
          data={data}
          size={4}
          style={{ data: { fill: '#3b82f6', stroke: '#1e3a5f', strokeWidth: 1.5 } }}
        />
      </VictoryChart>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginVertical: 8,
  },
  title: {
    color: '#9ca3af',
    fontSize: 13,
    marginBottom: 4,
    marginLeft: 4,
  },
  empty: {
    padding: 20,
    alignItems: 'center',
  },
  emptyText: {
    color: '#6b7280',
    fontSize: 13,
    textAlign: 'center',
  },
});
