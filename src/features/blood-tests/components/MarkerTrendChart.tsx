import { View, Text, StyleSheet, Dimensions } from 'react-native';
import Svg, { Polyline, Circle, Line as SvgLine, Text as SvgText } from 'react-native-svg';
import type { BloodTest } from '../types';

const SCREEN_WIDTH = Dimensions.get('window').width;
const W = SCREEN_WIDTH - 48;
const H = 200;
const PAD = { top: 16, bottom: 32, left: 56, right: 16 };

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
  const pad = (rawMax - rawMin) * 0.15 || 1;
  const minY = rawMin - pad;
  const maxY = rawMax + pad;
  const range = maxY - minY;

  const plotW = W - PAD.left - PAD.right;
  const plotH = H - PAD.top - PAD.bottom;

  const toX = (i: number) => PAD.left + (i / Math.max(points.length - 1, 1)) * plotW;
  const toY = (v: number) => PAD.top + plotH - ((v - minY) / range) * plotH;

  const polyPoints = points.map((_, i) => `${toX(i)},${toY(points[i].y)}`).join(' ');

  const yTicks = [minY, minY + range * 0.25, minY + range * 0.5, minY + range * 0.75, maxY];

  return (
    <View style={styles.container}>
      <Svg width={W} height={H}>
        {yTicks.map((val, i) => (
          <SvgLine
            key={i}
            x1={PAD.left}
            y1={toY(val)}
            x2={W - PAD.right}
            y2={toY(val)}
            stroke="#1f2937"
            strokeWidth={1}
            strokeDasharray="4,4"
          />
        ))}
        {yTicks.map((val, i) => (
          <SvgText key={i} x={PAD.left - 6} y={toY(val) + 4} textAnchor="end" fontSize={10} fill="#9ca3af">
            {val.toFixed(1)}
          </SvgText>
        ))}
        {ref_min != null && (
          <SvgLine
            x1={PAD.left}
            y1={toY(ref_min)}
            x2={W - PAD.right}
            y2={toY(ref_min)}
            stroke="#60a5fa"
            strokeWidth={1.5}
            strokeDasharray="5,4"
          />
        )}
        {ref_max != null && (
          <SvgLine
            x1={PAD.left}
            y1={toY(ref_max)}
            x2={W - PAD.right}
            y2={toY(ref_max)}
            stroke="#f87171"
            strokeWidth={1.5}
            strokeDasharray="5,4"
          />
        )}
        <Polyline points={polyPoints} fill="none" stroke="#a78bfa" strokeWidth={2.5} />
        {points.map((_, i) => (
          <Circle
            key={i}
            cx={toX(i)}
            cy={toY(points[i].y)}
            r={5}
            fill="#a78bfa"
            stroke="#1e1e1e"
            strokeWidth={2}
          />
        ))}
      </Svg>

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
