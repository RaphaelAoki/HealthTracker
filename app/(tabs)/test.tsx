import { useCallback } from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from 'expo-router';
import { useWeightStore } from '@/src/features/weight/store';
import { useBloodTestStore } from '@/src/features/blood-tests/store';
import { calculateBMI } from '@/src/features/weight/hooks/use-bmi';
import { BMIBadge } from '@/src/features/weight/components/BMIBadge';
import { getMarkerStatus } from '@/src/features/blood-tests/components/MarkerRow';
import type { BloodMarker } from '@/src/features/blood-tests/types';

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString('pt-BR', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

function formatToday() {
  return new Date().toLocaleDateString('pt-BR', {
    weekday: 'long',
    day: '2-digit',
    month: 'long',
  });
}

function WeightDelta({ current, previous }: { current: number; previous: number }) {
  const delta = parseFloat((current - previous).toFixed(1));
  if (delta === 0) {
    return <Text style={styles.trendNeutral}>→ Estável em relação ao registro anterior</Text>;
  }
  const up = delta > 0;
  return (
    <Text style={[styles.trend, up ? styles.trendUp : styles.trendDown]}>
      {up ? '↑' : '↓'} {Math.abs(delta).toFixed(1)} kg desde o registro anterior
    </Text>
  );
}

function AlertMarkerRow({ marker }: { marker: BloodMarker }) {
  const status = getMarkerStatus(marker);
  const color = status === 'high' ? '#f87171' : '#60a5fa';
  const label = status === 'high' ? 'Alto' : 'Baixo';
  return (
    <View style={styles.alertItem}>
      <Text style={styles.alertName}>{marker.name}</Text>
      <View style={styles.alertRight}>
        <Text style={[styles.alertValue, { color }]}>
          {marker.value} {marker.unit}
        </Text>
        <View style={[styles.alertBadge, { borderColor: color, backgroundColor: color + '18' }]}>
          <Text style={[styles.alertBadgeText, { color }]}>{label}</Text>
        </View>
      </View>
    </View>
  );
}

export default function SummaryScreen() {
  const { entries, loadEntries } = useWeightStore();
  const { tests, loadTests } = useBloodTestStore();

  useFocusEffect(
    useCallback(() => {
      loadEntries();
      loadTests();
    }, [loadEntries, loadTests]),
  );

  const latestWeight = entries[0];
  const previousWeight = entries[1];
  const bmi =
    latestWeight?.height_cm
      ? calculateBMI(latestWeight.weight_kg, latestWeight.height_cm)
      : null;

  const latestTest = tests[0];
  const alertMarkers =
    latestTest?.markers.filter((m) => {
      const s = getMarkerStatus(m);
      return s === 'low' || s === 'high';
    }) ?? [];

  const totalMarkers = tests.reduce((sum, t) => sum + t.markers.length, 0);

  return (
    <SafeAreaView style={styles.safe} edges={['bottom']}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Resumo</Text>
          <Text style={styles.headerDate}>{formatToday()}</Text>
        </View>

        {/* Weight section */}
        <View style={styles.card}>
          <View style={styles.cardTitleRow}>
            <Text style={styles.cardTitleIcon}>⚖️</Text>
            <Text style={styles.cardTitle}>Último peso registrado</Text>
          </View>

          {latestWeight ? (
            <View style={styles.cardBody}>
              <View style={styles.weightRow}>
                <Text style={styles.weightValue}>{latestWeight.weight_kg} kg</Text>
                {bmi && <BMIBadge bmi={bmi} />}
              </View>
              <Text style={styles.cardDate}>{formatDate(latestWeight.recorded_at)}</Text>
              {previousWeight && (
                <WeightDelta
                  current={latestWeight.weight_kg}
                  previous={previousWeight.weight_kg}
                />
              )}
            </View>
          ) : (
            <Text style={styles.emptyText}>
              Nenhum peso registrado ainda. Acesse a aba Peso para começar.
            </Text>
          )}
        </View>

        {/* Blood tests section */}
        <View style={styles.card}>
          <View style={styles.cardTitleRow}>
            <Text style={styles.cardTitleIcon}>🩸</Text>
            <Text style={styles.cardTitle}>Último exame de sangue</Text>
          </View>

          {latestTest ? (
            <View style={styles.cardBody}>
              <Text style={styles.cardDate}>Realizado em {formatDate(latestTest.recorded_at)}</Text>
              <Text style={styles.markerCountText}>
                {latestTest.markers.length} marcador{latestTest.markers.length !== 1 ? 'es' : ''} analisado{latestTest.markers.length !== 1 ? 's' : ''}
              </Text>

              {alertMarkers.length === 0 ? (
                <View style={styles.allClear}>
                  <Text style={styles.allClearText}>
                    ✓ Todos os marcadores dentro do intervalo de referência
                  </Text>
                </View>
              ) : (
                <View style={styles.alertSection}>
                  <Text style={styles.alertHeader}>
                    {alertMarkers.length} marcador{alertMarkers.length !== 1 ? 'es' : ''} fora do intervalo:
                  </Text>
                  {alertMarkers.map((m) => (
                    <AlertMarkerRow key={m.id} marker={m} />
                  ))}
                </View>
              )}
            </View>
          ) : (
            <Text style={styles.emptyText}>
              Nenhum exame registrado ainda. Acesse a aba Exames para começar.
            </Text>
          )}
        </View>

        {/* Stats row */}
        <View style={styles.statsRow}>
          <View style={styles.statCard}>
            <Text style={styles.statValue}>{entries.length}</Text>
            <Text style={styles.statLabel}>pesagens</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statCard}>
            <Text style={styles.statValue}>{tests.length}</Text>
            <Text style={styles.statLabel}>exames</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statCard}>
            <Text style={styles.statValue}>{totalMarkers}</Text>
            <Text style={styles.statLabel}>marcadores</Text>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: '#121212',
  },
  content: {
    padding: 16,
    paddingBottom: 40,
  },
  header: {
    marginBottom: 20,
  },
  headerTitle: {
    color: '#ffffff',
    fontSize: 26,
    fontWeight: '800',
  },
  headerDate: {
    color: '#6b7280',
    fontSize: 13,
    marginTop: 2,
    textTransform: 'capitalize',
  },
  card: {
    backgroundColor: '#1e1e1e',
    borderRadius: 16,
    padding: 16,
    marginBottom: 14,
  },
  cardTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 12,
  },
  cardTitleIcon: {
    fontSize: 18,
  },
  cardTitle: {
    color: '#9ca3af',
    fontSize: 13,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  cardBody: {
    gap: 8,
  },
  weightRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flexWrap: 'wrap',
  },
  weightValue: {
    color: '#ffffff',
    fontSize: 32,
    fontWeight: '800',
    letterSpacing: -0.5,
  },
  cardDate: {
    color: '#6b7280',
    fontSize: 13,
  },
  markerCountText: {
    color: '#6b7280',
    fontSize: 13,
  },
  trend: {
    fontSize: 13,
    fontWeight: '500',
    marginTop: 2,
  },
  trendUp: {
    color: '#f87171',
  },
  trendDown: {
    color: '#4ade80',
  },
  trendNeutral: {
    color: '#9ca3af',
    fontSize: 13,
    marginTop: 2,
  },
  emptyText: {
    color: '#4b5563',
    fontSize: 14,
    fontStyle: 'italic',
  },
  allClear: {
    backgroundColor: '#4ade8018',
    borderColor: '#4ade80',
    borderWidth: 1,
    borderRadius: 10,
    padding: 12,
    marginTop: 4,
  },
  allClearText: {
    color: '#4ade80',
    fontWeight: '600',
    fontSize: 14,
  },
  alertSection: {
    marginTop: 4,
    gap: 2,
  },
  alertHeader: {
    color: '#f87171',
    fontSize: 13,
    fontWeight: '600',
    marginBottom: 8,
  },
  alertItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#2a2a2a',
  },
  alertName: {
    color: '#e5e7eb',
    fontSize: 14,
    flex: 1,
  },
  alertRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  alertValue: {
    fontSize: 14,
    fontWeight: '700',
  },
  alertBadge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 10,
    borderWidth: 1,
  },
  alertBadgeText: {
    fontSize: 11,
    fontWeight: '600',
  },
  statsRow: {
    flexDirection: 'row',
    backgroundColor: '#1e1e1e',
    borderRadius: 16,
    padding: 20,
    alignItems: 'center',
    justifyContent: 'space-around',
    marginTop: 2,
  },
  statCard: {
    alignItems: 'center',
    flex: 1,
  },
  statDivider: {
    width: 1,
    height: 40,
    backgroundColor: '#2a2a2a',
  },
  statValue: {
    color: '#ffffff',
    fontSize: 28,
    fontWeight: '800',
  },
  statLabel: {
    color: '#6b7280',
    fontSize: 12,
    marginTop: 2,
    textAlign: 'center',
  },
});
