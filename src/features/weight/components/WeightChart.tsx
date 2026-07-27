import { View, Text, StyleSheet, Dimensions } from 'react-native';
import Svg, { Polyline, Circle, Line as SvgLine, Text as SvgText } from 'react-native-svg';
import type { WeightEntry } from '../types';

const SCREEN_WIDTH = Dimensions.get('window').width;
const W = SCREEN_WIDTH - 32;
const H = 200;
const PAD = { top: 16, bottom: 32, left: 52, right: 16 };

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

  const data = [...entries]
    .slice(0, 30)
    .reverse()
    .map((e, i) => ({ x: i, y: e.weight_kg }));

  const weights = data.map((d) => d.y);
  const minW = Math.min(...weights);
  const maxW = Math.max(...weights);
  const range = maxW - minW || 1;

  const plotW = W - PAD.left - PAD.right;
  const plotH = H - PAD.top - PAD.bottom;

  const toX = (i: number) => PAD.left + (i / Math.max(data.length - 1, 1)) * plotW;
  const toY = (w: number) => PAD.top + plotH - ((w - minW) / range) * plotH;

  const polyPoints = data.map((d, i) => `${toX(i)},${toY(d.y)}`).join(' ');

  const yTicks = [minW, minW + range * 0.25, minW + range * 0.5, minW + range * 0.75, maxW];

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Histórico de peso (kg)</Text>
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
          <SvgText
            key={i}
            x={PAD.left - 6}
            y={toY(val) + 4}
            textAnchor="end"
            fontSize={10}
            fill="#9ca3af"
          >
            {val.toFixed(1)}
          </SvgText>
        ))}
        <Polyline points={polyPoints} fill="none" stroke="#3b82f6" strokeWidth={2} />
        {data.map((d, i) => (
          <Circle
            key={i}
            cx={toX(i)}
            cy={toY(d.y)}
            r={4}
            fill="#3b82f6"
            stroke="#1e3a5f"
            strokeWidth={1.5}
          />
        ))}
      </Svg>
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
