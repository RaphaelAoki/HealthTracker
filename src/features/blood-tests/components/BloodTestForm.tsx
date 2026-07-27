import { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Modal,
  FlatList,
  ActivityIndicator,
} from 'react-native';
import { useForm, useFieldArray, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { bloodMarkerSchema, type BloodTestInput } from '../schema';
import { COMMON_MARKERS, type MarkerPreset } from '../presets';

const formSchema = z.object({
  recorded_at: z
    .string()
    .min(1, 'Data obrigatória')
    .regex(/^\d{4}-\d{2}-\d{2}$/, 'Formato: AAAA-MM-DD'),
  notes: z.string().max(500).optional(),
  markers: z.array(bloodMarkerSchema).min(1, 'Adicione ao menos um marcador'),
});
type FormInput = z.infer<typeof formSchema>;

type Props = {
  onSubmit: (data: BloodTestInput) => void;
  onCancel: () => void;
};

export function BloodTestForm({ onSubmit, onCancel }: Props) {
  const [showPresets, setShowPresets] = useState(false);
  const [selectedPresets, setSelectedPresets] = useState<Set<string>>(new Set());

  const {
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormInput>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      recorded_at: new Date().toISOString().split('T')[0],
      notes: '',
      markers: [],
    },
  });

  const { fields, append, remove } = useFieldArray({ control, name: 'markers' });

  const closePresets = () => {
    setSelectedPresets(new Set());
    setShowPresets(false);
  };

  const togglePreset = (name: string) => {
    setSelectedPresets((prev) => {
      const next = new Set(prev);
      if (next.has(name)) next.delete(name);
      else next.add(name);
      return next;
    });
  };

  const addSelectedPresets = () => {
    COMMON_MARKERS.filter((p) => selectedPresets.has(p.name)).forEach((p) =>
      append({
        name: p.name,
        unit: p.unit,
        value: undefined as unknown as number,
        reference_min: p.reference_min,
        reference_max: p.reference_max,
      }),
    );
    closePresets();
  };

  const addCustom = () => {
    append({ name: '', unit: '', value: undefined as unknown as number });
    closePresets();
  };

  const submit = handleSubmit((data) => {
    const recorded_at = new Date(data.recorded_at + 'T12:00:00').toISOString();
    onSubmit({ ...data, recorded_at });
  });

  return (
    <>
      <ScrollView
        style={styles.container}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
      >
        <Text style={styles.title}>Novo Exame</Text>

        <View style={styles.field}>
          <Text style={styles.label}>Data *</Text>
          <Controller
            control={control}
            name="recorded_at"
            render={({ field: { onChange, value } }) => (
              <TextInput
                style={[styles.input, errors.recorded_at && styles.inputError]}
                placeholder="AAAA-MM-DD"
                placeholderTextColor="#6b7280"
                value={value}
                onChangeText={onChange}
                accessibilityLabel="Data do exame"
              />
            )}
          />
          {errors.recorded_at && (
            <Text style={styles.error}>{errors.recorded_at.message}</Text>
          )}
        </View>

        <View style={styles.field}>
          <Text style={styles.label}>Observações</Text>
          <Controller
            control={control}
            name="notes"
            render={({ field: { onChange, value } }) => (
              <TextInput
                style={[styles.input, styles.inputMultiline]}
                placeholder="Opcional"
                placeholderTextColor="#6b7280"
                multiline
                numberOfLines={3}
                value={value ?? ''}
                onChangeText={onChange}
                accessibilityLabel="Observações"
              />
            )}
          />
        </View>

        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Marcadores</Text>
            <TouchableOpacity style={styles.addMarkerBtn} onPress={() => setShowPresets(true)}>
              <Text style={styles.addMarkerBtnText}>+ Adicionar</Text>
            </TouchableOpacity>
          </View>

          {errors.markers && typeof errors.markers.message === 'string' && (
            <Text style={[styles.error, { marginBottom: 8 }]}>{errors.markers.message}</Text>
          )}

          {fields.map((field, index) => (
            <View key={field.id} style={styles.markerField}>
              <View style={styles.markerHeader}>
                <Controller
                  control={control}
                  name={`markers.${index}.name`}
                  render={({ field: { onChange, value } }) => (
                    <TextInput
                      style={[
                        styles.input,
                        styles.markerNameInput,
                        errors.markers?.[index]?.name && styles.inputError,
                      ]}
                      placeholder="Nome do marcador"
                      placeholderTextColor="#6b7280"
                      value={value}
                      onChangeText={onChange}
                    />
                  )}
                />
                <TouchableOpacity
                  onPress={() => remove(index)}
                  style={styles.removeBtn}
                  accessibilityLabel="Remover marcador"
                >
                  <Text style={styles.removeBtnText}>✕</Text>
                </TouchableOpacity>
              </View>
              {errors.markers?.[index]?.name && (
                <Text style={styles.error}>{errors.markers[index].name?.message}</Text>
              )}

              <View style={styles.markerValueRow}>
                <Controller
                  control={control}
                  name={`markers.${index}.value`}
                  render={({ field: { onChange, value } }) => (
                    <TextInput
                      style={[
                        styles.input,
                        styles.markerValueInput,
                        errors.markers?.[index]?.value && styles.inputError,
                      ]}
                      placeholder="Valor"
                      placeholderTextColor="#6b7280"
                      keyboardType="decimal-pad"
                      value={value?.toString() ?? ''}
                      onChangeText={(v) =>
                        onChange(parseFloat(v.replace(',', '.')) || undefined)
                      }
                    />
                  )}
                />
                <Controller
                  control={control}
                  name={`markers.${index}.unit`}
                  render={({ field: { onChange, value } }) => (
                    <TextInput
                      style={[
                        styles.input,
                        styles.markerUnitInput,
                        errors.markers?.[index]?.unit && styles.inputError,
                      ]}
                      placeholder="Unidade"
                      placeholderTextColor="#6b7280"
                      value={value}
                      onChangeText={onChange}
                    />
                  )}
                />
              </View>
              {(errors.markers?.[index]?.value || errors.markers?.[index]?.unit) && (
                <Text style={styles.error}>
                  {errors.markers[index].value?.message ?? errors.markers[index].unit?.message}
                </Text>
              )}
            </View>
          ))}

          {fields.length === 0 && (
            <View style={styles.emptyMarkers}>
              <Text style={styles.emptyMarkersText}>Nenhum marcador adicionado ainda.</Text>
            </View>
          )}
        </View>

        <View style={styles.actions}>
          <TouchableOpacity style={styles.cancelBtn} onPress={onCancel}>
            <Text style={styles.cancelText}>Cancelar</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.submitBtn} onPress={submit} disabled={isSubmitting}>
            {isSubmitting ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={styles.submitText}>Salvar</Text>
            )}
          </TouchableOpacity>
        </View>
      </ScrollView>

      <Modal visible={showPresets} transparent animationType="slide" onRequestClose={closePresets}>
        <View style={styles.presetOverlay}>
          <View style={styles.presetSheet}>
            <View style={styles.presetHeader}>
              <Text style={styles.presetTitle}>Selecionar marcadores</Text>
              <TouchableOpacity onPress={closePresets}>
                <Text style={styles.presetClose}>✕</Text>
              </TouchableOpacity>
            </View>
            <TouchableOpacity style={styles.customOption} onPress={addCustom}>
              <Text style={styles.customOptionText}>+ Marcador personalizado</Text>
            </TouchableOpacity>
            <FlatList
              data={COMMON_MARKERS}
              keyExtractor={(item) => item.name}
              renderItem={({ item }: { item: MarkerPreset }) => {
                const isSelected = selectedPresets.has(item.name);
                return (
                  <TouchableOpacity
                    style={[styles.presetItem, isSelected && styles.presetItemSelected]}
                    onPress={() => togglePreset(item.name)}
                  >
                    <View style={styles.presetInfo}>
                      <Text style={styles.presetName}>{item.name}</Text>
                      <Text style={styles.presetMeta}>
                        {item.unit}
                        {(item.reference_min != null || item.reference_max != null) &&
                          `  ·  Ref: ${item.reference_min ?? '—'} – ${item.reference_max ?? '—'}`}
                      </Text>
                    </View>
                    <View style={[styles.presetCheckbox, isSelected && styles.presetCheckboxSelected]}>
                      {isSelected && <Text style={styles.presetCheckmark}>✓</Text>}
                    </View>
                  </TouchableOpacity>
                );
              }}
              ListFooterComponent={() => (
                <View style={styles.confirmBtnContainer}>
                  <TouchableOpacity
                    style={[
                      styles.confirmBtn,
                      selectedPresets.size === 0 && styles.confirmBtnDisabled,
                    ]}
                    onPress={addSelectedPresets}
                    disabled={selectedPresets.size === 0}
                  >
                    <Text style={styles.confirmBtnText}>
                      {selectedPresets.size > 0
                        ? `Confirmar (${selectedPresets.size})`
                        : 'Selecione os marcadores'}
                    </Text>
                  </TouchableOpacity>
                </View>
              )}
            />
          </View>
        </View>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
  },
  title: {
    color: '#ffffff',
    fontSize: 20,
    fontWeight: '800',
    marginBottom: 20,
  },
  field: {
    marginBottom: 16,
    gap: 6,
  },
  label: {
    color: '#d1d5db',
    fontSize: 14,
    fontWeight: '500',
  },
  input: {
    backgroundColor: '#2a2a2a',
    borderWidth: 1,
    borderColor: '#374151',
    borderRadius: 10,
    padding: 12,
    color: '#ffffff',
    fontSize: 15,
  },
  inputMultiline: {
    height: 80,
    textAlignVertical: 'top',
  },
  inputError: {
    borderColor: '#f87171',
  },
  error: {
    color: '#f87171',
    fontSize: 12,
  },
  section: {
    marginBottom: 20,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  sectionTitle: {
    color: '#d1d5db',
    fontSize: 16,
    fontWeight: '700',
  },
  addMarkerBtn: {
    backgroundColor: '#7c3aed22',
    borderColor: '#7c3aed',
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
  },
  addMarkerBtnText: {
    color: '#a78bfa',
    fontWeight: '700',
    fontSize: 13,
  },
  markerField: {
    backgroundColor: '#252525',
    borderRadius: 10,
    padding: 12,
    marginBottom: 10,
    gap: 8,
    borderWidth: 1,
    borderColor: '#2f2f2f',
  },
  markerHeader: {
    flexDirection: 'row',
    gap: 8,
    alignItems: 'center',
  },
  markerNameInput: {
    flex: 1,
  },
  markerValueRow: {
    flexDirection: 'row',
    gap: 8,
  },
  markerValueInput: {
    flex: 3,
  },
  markerUnitInput: {
    flex: 2,
  },
  removeBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: '#374151',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  removeBtnText: {
    color: '#9ca3af',
    fontSize: 13,
    fontWeight: '700',
  },
  emptyMarkers: {
    padding: 20,
    alignItems: 'center',
    backgroundColor: '#1e1e1e',
    borderRadius: 10,
  },
  emptyMarkersText: {
    color: '#4b5563',
    fontSize: 13,
  },
  actions: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 8,
    marginBottom: 40,
  },
  cancelBtn: {
    flex: 1,
    padding: 14,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#374151',
    alignItems: 'center',
  },
  cancelText: {
    color: '#9ca3af',
    fontWeight: '600',
  },
  submitBtn: {
    flex: 1,
    padding: 14,
    borderRadius: 10,
    backgroundColor: '#7c3aed',
    alignItems: 'center',
  },
  submitText: {
    color: '#ffffff',
    fontWeight: '700',
  },
  presetOverlay: {
    flex: 1,
    backgroundColor: '#000000aa',
    justifyContent: 'flex-end',
  },
  presetSheet: {
    backgroundColor: '#1e1e1e',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    maxHeight: '80%',
    paddingBottom: 32,
  },
  presetHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#2a2a2a',
  },
  presetTitle: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '700',
  },
  presetClose: {
    color: '#6b7280',
    fontSize: 18,
    padding: 4,
  },
  customOption: {
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#2a2a2a',
  },
  customOptionText: {
    color: '#a78bfa',
    fontWeight: '600',
    fontSize: 15,
  },
  presetItem: {
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#2a2a2a',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  presetItemSelected: {
    backgroundColor: '#7c3aed22',
    borderBottomColor: '#7c3aed44',
  },
  presetInfo: {
    flex: 1,
    gap: 3,
  },
  presetName: {
    color: '#e5e7eb',
    fontSize: 15,
    fontWeight: '500',
  },
  presetMeta: {
    color: '#6b7280',
    fontSize: 12,
  },
  presetCheckbox: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#4b5563',
    alignItems: 'center',
    justifyContent: 'center',
  },
  presetCheckboxSelected: {
    backgroundColor: '#7c3aed',
    borderColor: '#7c3aed',
  },
  presetCheckmark: {
    color: '#ffffff',
    fontSize: 12,
    fontWeight: '700',
  },
  confirmBtnContainer: {
    padding: 16,
    paddingTop: 12,
  },
  confirmBtn: {
    backgroundColor: '#7c3aed',
    padding: 14,
    borderRadius: 10,
    alignItems: 'center',
  },
  confirmBtnDisabled: {
    backgroundColor: '#374151',
  },
  confirmBtnText: {
    color: '#ffffff',
    fontWeight: '700',
    fontSize: 15,
  },
});
