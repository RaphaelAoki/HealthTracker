import { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Alert } from 'react-native';
import type { BloodTest } from '../types';
import { MarkerRow, getMarkerStatus } from './MarkerRow';

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString('pt-BR', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

type Props = {
  test: BloodTest;
  onDelete: (id: string) => void;
  onMarkerPress: (markerName: string) => void;
};

export function BloodTestCard({ test, onDelete, onMarkerPress }: Props) {
  const [expanded, setExpanded] = useState(false);

  const alertCount = test.markers.filter((m) => {
    const s = getMarkerStatus(m);
    return s === 'low' || s === 'high';
  }).length;

  return (
    <View style={styles.card}>
      <TouchableOpacity
        style={styles.header}
        onPress={() => setExpanded((v) => !v)}
        activeOpacity={0.8}
        accessibilityLabel={`Exame de ${formatDate(test.recorded_at)}, ${expanded ? 'colapsar' : 'expandir'}`}
      >
        <View style={styles.headerLeft}>
          <Text style={styles.date}>{formatDate(test.recorded_at)}</Text>
          <View style={styles.headerMeta}>
            <Text style={styles.markerCount}>
              {test.markers.length} marcador{test.markers.length !== 1 ? 'es' : ''}
            </Text>
            {alertCount > 0 && (
              <View style={styles.alertBadge}>
                <Text style={styles.alertText}>{alertCount} fora do ref.</Text>
              </View>
            )}
          </View>
          {test.notes ? <Text style={styles.notes}>{test.notes}</Text> : null}
        </View>
        <View style={styles.headerRight}>
          <Text style={styles.chevron}>{expanded ? '▲' : '▼'}</Text>
          <TouchableOpacity
            onPress={() =>
              Alert.alert('Excluir exame', 'Tem certeza? Todos os marcadores serão removidos.', [
                { text: 'Cancelar', style: 'cancel' },
                { text: 'Excluir', style: 'destructive', onPress: () => onDelete(test.id) },
              ])
            }
            style={styles.deleteBtn}
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
            accessibilityLabel="Excluir exame"
          >
            <Text style={styles.deleteText}>✕</Text>
          </TouchableOpacity>
        </View>
      </TouchableOpacity>

      {expanded && (
        <View style={styles.markerList}>
          {test.markers.map((marker) => (
            <MarkerRow
              key={marker.id}
              marker={marker}
              onPress={() => onMarkerPress(marker.name)}
            />
          ))}
          <Text style={styles.tapHint}>Toque em um marcador para ver tendência</Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#1e1e1e',
    borderRadius: 12,
    marginBottom: 10,
    overflow: 'hidden',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    padding: 16,
  },
  headerLeft: {
    flex: 1,
    gap: 5,
  },
  headerRight: {
    alignItems: 'flex-end',
    gap: 12,
    paddingLeft: 8,
  },
  date: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '700',
  },
  headerMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flexWrap: 'wrap',
  },
  markerCount: {
    color: '#9ca3af',
    fontSize: 13,
  },
  alertBadge: {
    backgroundColor: '#f8717118',
    borderColor: '#f87171',
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 8,
    paddingVertical: 2,
  },
  alertText: {
    color: '#f87171',
    fontSize: 11,
    fontWeight: '600',
  },
  notes: {
    color: '#6b7280',
    fontSize: 12,
    fontStyle: 'italic',
  },
  chevron: {
    color: '#6b7280',
    fontSize: 11,
  },
  deleteBtn: {
    padding: 2,
  },
  deleteText: {
    color: '#6b7280',
    fontSize: 16,
  },
  markerList: {
    paddingHorizontal: 16,
    paddingBottom: 12,
  },
  tapHint: {
    color: '#374151',
    fontSize: 11,
    textAlign: 'center',
    marginTop: 8,
  },
});
