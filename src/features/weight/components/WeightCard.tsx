import { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import type { WeightEntry } from '../types';
import { useBMI } from '../hooks/use-bmi';
import { BMIBadge } from './BMIBadge';

type Props = {
  entry: WeightEntry;
  onDelete: (id: string) => void;
};

function formatDate(iso: string) {
  const d = new Date(iso);
  return d.toLocaleDateString('pt-BR', { day: '2-digit', month: 'short', year: 'numeric' });
}

export function WeightCard({ entry, onDelete }: Props) {
  const bmi = useBMI(entry.weight_kg, entry.height_cm);
  const [confirming, setConfirming] = useState(false);

  return (
    <View style={styles.card}>
      <View style={styles.row}>
        <View style={styles.left}>
          <Text style={styles.date}>{formatDate(entry.recorded_at)}</Text>
          <Text style={styles.weight}>{entry.weight_kg} kg</Text>
          {entry.height_cm && (
            <Text style={styles.height}>{entry.height_cm} cm</Text>
          )}
          {entry.notes ? <Text style={styles.notes}>{entry.notes}</Text> : null}
        </View>
        <View style={styles.right}>
          {bmi && <BMIBadge bmi={bmi} />}
          {confirming ? (
            <View style={styles.confirmRow}>
              <Text style={styles.confirmLabel}>Excluir?</Text>
              <TouchableOpacity onPress={() => setConfirming(false)} style={styles.noBtn}>
                <Text style={styles.noText}>Não</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={() => onDelete(entry.id)} style={styles.yesBtn}>
                <Text style={styles.yesText}>Sim</Text>
              </TouchableOpacity>
            </View>
          ) : (
            <TouchableOpacity
              onPress={() => setConfirming(true)}
              style={styles.deleteBtn}
              accessibilityLabel="Excluir registro"
            >
              <Text style={styles.deleteText}>✕</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#1e1e1e',
    borderRadius: 12,
    padding: 16,
    marginBottom: 10,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  left: {
    gap: 4,
    flex: 1,
  },
  right: {
    alignItems: 'flex-end',
    gap: 8,
  },
  date: {
    color: '#9ca3af',
    fontSize: 12,
  },
  weight: {
    color: '#ffffff',
    fontSize: 22,
    fontWeight: '700',
  },
  height: {
    color: '#6b7280',
    fontSize: 13,
  },
  notes: {
    color: '#9ca3af',
    fontSize: 13,
    fontStyle: 'italic',
    marginTop: 4,
  },
  deleteBtn: {
    padding: 4,
  },
  deleteText: {
    color: '#6b7280',
    fontSize: 16,
  },
  confirmRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  confirmLabel: {
    color: '#9ca3af',
    fontSize: 12,
  },
  noBtn: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#374151',
  },
  noText: {
    color: '#9ca3af',
    fontSize: 12,
    fontWeight: '600',
  },
  yesBtn: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    backgroundColor: '#7f1d1d',
  },
  yesText: {
    color: '#fca5a5',
    fontSize: 12,
    fontWeight: '700',
  },
});
