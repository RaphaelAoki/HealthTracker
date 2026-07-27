import { useEffect, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, FlatList, Modal } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useBloodTestStore } from '@/src/features/blood-tests/store';
import { BloodTestCard } from '@/src/features/blood-tests/components/BloodTestCard';
import { BloodTestForm } from '@/src/features/blood-tests/components/BloodTestForm';
import { MarkerTrendChart } from '@/src/features/blood-tests/components/MarkerTrendChart';
import type { BloodTestInput } from '@/src/features/blood-tests/schema';

export default function BloodTestsScreen() {
  const { tests, loadTests, addTest, deleteTest } = useBloodTestStore();
  const [showForm, setShowForm] = useState(false);
  const [trendMarker, setTrendMarker] = useState<string | null>(null);

  useEffect(() => {
    loadTests();
  }, [loadTests]);

  const handleAddTest = (data: BloodTestInput) => {
    addTest(data);
    setShowForm(false);
  };

  return (
    <SafeAreaView style={styles.safe} edges={['bottom']}>
      <FlatList
        data={tests}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        ListHeaderComponent={
          <View style={styles.header}>
            <View>
              <Text style={styles.headerTitle}>Exames de Sangue</Text>
              <Text style={styles.headerSub}>
                {tests.length === 0
                  ? 'Nenhum exame registrado'
                  : `${tests.length} exame${tests.length !== 1 ? 's' : ''} registrado${tests.length !== 1 ? 's' : ''}`}
              </Text>
            </View>
            <TouchableOpacity style={styles.addBtn} onPress={() => setShowForm(true)}>
              <Text style={styles.addBtnText}>+ Novo Exame</Text>
            </TouchableOpacity>
          </View>
        }
        renderItem={({ item }) => (
          <BloodTestCard
            test={item}
            onDelete={deleteTest}
            onMarkerPress={setTrendMarker}
          />
        )}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Text style={styles.emptyEmoji}>🩸</Text>
            <Text style={styles.emptyTitle}>Nenhum exame registrado</Text>
            <Text style={styles.emptySub}>
              Toque em + Novo Exame para adicionar seu primeiro resultado.
            </Text>
          </View>
        }
      />

      {/* Form modal */}
      <Modal visible={showForm} animationType="slide" presentationStyle="pageSheet">
        <SafeAreaView style={styles.modalSafe} edges={['top', 'bottom']}>
          <BloodTestForm onSubmit={handleAddTest} onCancel={() => setShowForm(false)} />
        </SafeAreaView>
      </Modal>

      {/* Trend chart modal */}
      <Modal visible={trendMarker !== null} animationType="fade" transparent>
        <View style={styles.trendOverlay}>
          <View style={styles.trendSheet}>
            <View style={styles.trendHeader}>
              <Text style={styles.trendTitle}>{trendMarker}</Text>
              <TouchableOpacity
                onPress={() => setTrendMarker(null)}
                accessibilityLabel="Fechar gráfico"
              >
                <Text style={styles.trendClose}>✕</Text>
              </TouchableOpacity>
            </View>
            {trendMarker !== null && (
              <MarkerTrendChart markerName={trendMarker} tests={tests} />
            )}
            <Text style={styles.trendHint}>Tendência ao longo dos exames registrados</Text>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: '#121212',
  },
  list: {
    padding: 16,
    paddingBottom: 32,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 20,
  },
  headerTitle: {
    color: '#ffffff',
    fontSize: 22,
    fontWeight: '800',
  },
  headerSub: {
    color: '#6b7280',
    fontSize: 13,
    marginTop: 2,
  },
  addBtn: {
    backgroundColor: '#7c3aed',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 10,
  },
  addBtnText: {
    color: '#ffffff',
    fontWeight: '700',
    fontSize: 14,
  },
  empty: {
    alignItems: 'center',
    paddingTop: 60,
    gap: 8,
  },
  emptyEmoji: {
    fontSize: 48,
    marginBottom: 8,
  },
  emptyTitle: {
    color: '#ffffff',
    fontSize: 18,
    fontWeight: '700',
  },
  emptySub: {
    color: '#6b7280',
    fontSize: 14,
    textAlign: 'center',
    paddingHorizontal: 20,
  },
  modalSafe: {
    flex: 1,
    backgroundColor: '#121212',
  },
  trendOverlay: {
    flex: 1,
    backgroundColor: '#000000bb',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 16,
  },
  trendSheet: {
    backgroundColor: '#1e1e1e',
    borderRadius: 16,
    padding: 16,
    width: '100%',
  },
  trendHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  trendTitle: {
    color: '#ffffff',
    fontSize: 18,
    fontWeight: '700',
    flex: 1,
    paddingRight: 8,
  },
  trendClose: {
    color: '#6b7280',
    fontSize: 18,
    padding: 4,
  },
  trendHint: {
    color: '#374151',
    fontSize: 11,
    textAlign: 'center',
    marginTop: 8,
  },
});
