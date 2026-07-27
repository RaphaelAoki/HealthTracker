import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import type { BloodMarker, MarkerStatus } from '../types';

export function getMarkerStatus(marker: BloodMarker): MarkerStatus {
  if (marker.reference_min == null && marker.reference_max == null) return 'unknown';
  if (marker.reference_min != null && marker.value < marker.reference_min) return 'low';
  if (marker.reference_max != null && marker.value > marker.reference_max) return 'high';
  return 'normal';
}

const statusConfig: Record<MarkerStatus, { color: string; label: string }> = {
  normal: { color: '#4ade80', label: 'Normal' },
  low: { color: '#60a5fa', label: 'Baixo' },
  high: { color: '#f87171', label: 'Alto' },
  unknown: { color: '#6b7280', label: '—' },
};

type Props = {
  marker: BloodMarker;
  onPress?: () => void;
};

export function MarkerRow({ marker, onPress }: Props) {
  const status = getMarkerStatus(marker);
  const { color, label } = statusConfig[status];

  return (
    <TouchableOpacity
      style={styles.row}
      onPress={onPress}
      disabled={!onPress}
      activeOpacity={onPress ? 0.7 : 1}
      accessibilityLabel={`${marker.name}: ${marker.value} ${marker.unit}, status ${label}`}
    >
      <View style={styles.left}>
        <Text style={styles.name}>{marker.name}</Text>
        {(marker.reference_min != null || marker.reference_max != null) && (
          <Text style={styles.ref}>
            Ref:{' '}
            {marker.reference_min != null ? marker.reference_min : '—'}
            {' – '}
            {marker.reference_max != null ? marker.reference_max : '—'}
            {'  '}
            {marker.unit}
          </Text>
        )}
      </View>
      <View style={styles.right}>
        <Text style={[styles.value, { color }]}>
          {marker.value} {marker.unit}
        </Text>
        <View style={[styles.badge, { backgroundColor: color + '22', borderColor: color }]}>
          <Text style={[styles.badgeText, { color }]}>{label}</Text>
        </View>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#2a2a2a',
  },
  left: {
    flex: 1,
    gap: 3,
    paddingRight: 12,
  },
  right: {
    alignItems: 'flex-end',
    gap: 4,
  },
  name: {
    color: '#e5e7eb',
    fontSize: 14,
    fontWeight: '500',
  },
  ref: {
    color: '#6b7280',
    fontSize: 11,
  },
  value: {
    fontSize: 15,
    fontWeight: '700',
  },
  badge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 12,
    borderWidth: 1,
  },
  badgeText: {
    fontSize: 11,
    fontWeight: '600',
  },
});
