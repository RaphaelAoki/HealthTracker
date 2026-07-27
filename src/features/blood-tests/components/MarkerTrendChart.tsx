import { View, Text, StyleSheet, Dimensions } from 'react-native';
import { VictoryChart, VictoryLine, VictoryAxis, VictoryScatter } from 'victory-native';
import type { BloodTest } from '../types';

const SCREEN_WIDTH = Dimensions.get('window').width;

type Props = {
  markerName: string;
  tests: BloodTest[];
};

export function MarkerTrendChart({ markerName, tests }: Props) {
  const points = tests
    .flatMap((test) =>
      test.markers
        .filter((m) => m.name === markerName)
        .map((m) => ({
          x: new Date(test.recorded_at).getTime(),
          y: m.value,
          ref_min: m.reference_min,
          ref_max: m.reference_max,
        })),
    )
    .sort((a, b) => a.x - b.x);

  if (points.length === 0) {
    return (
      <View style={styles.empty}>
        <Text style={styles.emptyText}>Sem dados registrados para este marcador.</Text>
      </View>
    );
  }

  const ref_min = points[0].ref_min;
  const ref_max = points[0].ref_max;
  const yValues = points.map((p) => p.y);
  const allY = [
    ...yValues,
    ...(ref_min != null ? [ref_min] : []),
    ...(ref_max != null ? [ref_max] : []),
  ];
  const rawMin = Math.min(...allY);
  const rawMax = Math.max(...allY);
  const padding = (rawMax - rawMin) * 0.15 || 1;
  const minY = rawMin - padding;
  const maxY = rawMax + padding;

  const data = points.map((p, i) => ({ x: i + 1, y: p.y }));
  const refData = data.map((d) => ({ x: d.x }));

  return (
    <View style={styles.container}>
      <VictoryChart
        width={SCREEN_WIDTH - 48}
        height={200}
        padding={{ top: 16, bottom: 32, left: 55, right: 20 }}
        domain={{ y: [minY, maxY] }}
      >
        <VictoryAxis
          style={{
            axis: { stroke: '#374151' },
            tickLabels: { fill: 'transparent', fontSize: 0 },
            grid: { stroke: 'transparent' },
          }}
        />
        <VictoryAxis
          dependentAxis
          style={{
            axis: { stroke: '#374151' },
            tickLabels: { fill: '#9ca3af', fontSize: 11 },
            grid: { stroke: '#1f2937', strokeDasharray: '4' },
          }}
        />
        {ref_min != null && (
          <VictoryLine
            data={refData.map((d) => ({ x: d.x, y: ref_min }))}
            style={{ data: { stroke: '#60a5fa', strokeWidth: 1.5, strokeDasharray: '5,4' } }}
          />
        )}
        {ref_max != null && (
          <VictoryLine
            data={refData.map((d) => ({ x: d.x, y: ref_max }))}
            style={{ data: { stroke: '#f87171', strokeWidth: 1.5, strokeDasharray: '5,4' } }}
          />
        )}
        <VictoryLine
          data={data}
          style={{ data: { stroke: '#a78bfa', strokeWidth: 2.5 } }}
          interpolation={data.length > 1 ? 'monotoneX' : 'linear'}
        />
        <VictoryScatter
          data={data}
          size={5}
          style={{ data: { fill: '#a78bfa', stroke: '#1e1e1e', strokeWidth: 2 } }}
        />
      </VictoryChart>

      {(ref_min != null || ref_max != null) && (
        <View style={styles.legend}>
          {ref_min != null && (
            <View style={styles.legendItem}>
              <View style={[styles.legendLine, { backgroundColor: '#60a5fa' }]} />
              <Text style={styles.legendText}>Mín: {ref_min}</Text>
            </View>
          )}
          {ref_max != null && (
            <View style={styles.legendItem}>
              <View style={[styles.legendLine, { backgroundColor: '#f87171' }]} />
              <Text style={styles.legendText}>Máx: {ref_max}</Text>
            </View>
          )}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginVertical: 8,
  },
  empty: {
    padding: 24,
    alignItems: 'center',
  },
  emptyText: {
    color: '#6b7280',
    fontSize: 13,
    textAlign: 'center',
  },
  legend: {
    flexDirection: 'row',
    gap: 20,
    paddingHorizontal: 12,
    marginTop: 4,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  legendLine: {
    width: 18,
    height: 2,
  },
  legendText: {
    color: '#9ca3af',
    fontSize: 12,
  },
});
