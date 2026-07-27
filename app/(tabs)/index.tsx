import { useEffect, useState, useCallback } from 'react';
import { View, Text, FlatList, TouchableOpacity, Modal, StyleSheet, ScrollView, Keyboard, TouchableWithoutFeedback, Platform } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useWeightStore } from '@/src/features/weight/store';
import { WeightCard } from '@/src/features/weight/components/WeightCard';
import { WeightForm } from '@/src/features/weight/components/WeightForm';
import { WeightChart } from '@/src/features/weight/components/WeightChart';
import { BMIBadge } from '@/src/features/weight/components/BMIBadge';
import { useBMI } from '@/src/features/weight/hooks/use-bmi';
import type { WeightEntryInput } from '@/src/features/weight/schema';

export default function WeightScreen() {
  const { entries, loadEntries, addEntry, deleteEntry } = useWeightStore();
  const [showForm, setShowForm] = useState(false);
  const [showChart, setShowChart] = useState(false);

  useEffect(() => {
    loadEntries();
  }, [loadEntries]);

  const latest = entries[0];
  const bmi = useBMI(latest?.weight_kg, latest?.height_cm);

  const handleSubmit = useCallback(
    (data: Omit<WeightEntryInput, 'recorded_at'> & { recorded_at?: string }) => {
      addEntry(data);
      setShowForm(false);
    },
    [addEntry],
  );

  return (
    <SafeAreaView style={styles.safe}>
      {/* Header com último registro */}
      <View style={styles.header}>
        {latest ? (
          <View style={styles.headerContent}>
            <View>
              <Text style={styles.headerLabel}>Último registro</Text>
              <Text style={styles.headerWeight}>{latest.weight_kg} kg</Text>
            </View>
            {bmi && <BMIBadge bmi={bmi} />}
          </View>
        ) : (
          <Text style={styles.headerEmpty}>Nenhum registro ainda</Text>
        )}
      </View>

      {/* Ações */}
      <View style={styles.actions}>
        <TouchableOpacity style={styles.addBtn} onPress={() => setShowForm(true)}>
          <Text style={styles.addBtnText}>+ Registrar</Text>
        </TouchableOpacity>
        {entries.length >= 2 && (
          <TouchableOpacity style={styles.chartBtn} onPress={() => setShowChart((v) => !v)}>
            <Text style={styles.chartBtnText}>{showChart ? 'Ocultar gráfico' : 'Ver gráfico'}</Text>
          </TouchableOpacity>
        )}
      </View>

      {/* Gráfico */}
      {showChart && entries.length >= 2 && (
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          <WeightChart entries={entries} />
        </ScrollView>
      )}

      {/* Lista */}
      <FlatList
        data={entries}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => <WeightCard entry={item} onDelete={deleteEntry} />}
        contentContainerStyle={styles.list}
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <Text style={styles.emptyIcon}>⚖️</Text>
            <Text style={styles.emptyTitle}>Sem registros</Text>
            <Text style={styles.emptySubtitle}>
              Toque em + Registrar para adicionar seu primeiro peso.
            </Text>
          </View>
        }
      />

      {/* Modal de formulário */}
      <Modal visible={showForm} animationType="slide" presentationStyle="pageSheet">
        <SafeAreaView style={styles.modal}>
          <ScrollView contentContainerStyle={styles.modalScroll} keyboardDismissMode="on-drag">
            {Platform.OS === 'web' ? (
              <View>
                <WeightForm onSubmit={handleSubmit} onCancel={() => setShowForm(false)} />
              </View>
            ) : (
              <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
                <View>
                  <WeightForm onSubmit={handleSubmit} onCancel={() => setShowForm(false)} />
                </View>
              </TouchableWithoutFeedback>
            )}
          </ScrollView>
        </SafeAreaView>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: '#111111',
  },
  header: {
    backgroundColor: '#1a1a1a',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#222222',
  },
  headerContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  headerLabel: {
    color: '#6b7280',
    fontSize: 12,
    marginBottom: 4,
  },
  headerWeight: {
    color: '#ffffff',
    fontSize: 32,
    fontWeight: '800',
  },
  headerEmpty: {
    color: '#6b7280',
    fontSize: 15,
  },
  actions: {
    flexDirection: 'row',
    gap: 10,
    padding: 16,
  },
  addBtn: {
    flex: 1,
    backgroundColor: '#3b82f6',
    paddingVertical: 12,
    borderRadius: 10,
    alignItems: 'center',
  },
  addBtnText: {
    color: '#ffffff',
    fontWeight: '700',
    fontSize: 15,
  },
  chartBtn: {
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#374151',
    alignItems: 'center',
  },
  chartBtnText: {
    color: '#9ca3af',
    fontWeight: '600',
    fontSize: 14,
  },
  list: {
    paddingHorizontal: 16,
    paddingBottom: 32,
  },
  emptyState: {
    alignItems: 'center',
    paddingTop: 60,
    gap: 8,
  },
  emptyIcon: {
    fontSize: 48,
    marginBottom: 8,
  },
  emptyTitle: {
    color: '#ffffff',
    fontSize: 18,
    fontWeight: '700',
  },
  emptySubtitle: {
    color: '#6b7280',
    fontSize: 14,
    textAlign: 'center',
    paddingHorizontal: 32,
  },
  modal: {
    flex: 1,
    backgroundColor: '#111111',
  },
  modalScroll: {
    padding: 24,
  },
});
