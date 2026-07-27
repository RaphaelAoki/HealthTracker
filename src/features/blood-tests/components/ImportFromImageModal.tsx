import { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { Controller, useFieldArray, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { bloodMarkerSchema, type BloodTestInput } from '../schema';
import { extractFromImage } from '../services/extract-from-image';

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
  imageUri: string;
  imageBase64: string;
  onSubmit: (data: BloodTestInput) => void;
  onCancel: () => void;
};

export function ImportFromImageModal({ imageUri, imageBase64, onSubmit, onCancel }: Props) {
  const [state, setState] = useState<'loading' | 'form' | 'error'>('loading');
  const [errorMsg, setErrorMsg] = useState('');

  const {
    control,
    handleSubmit,
    reset,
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

  const runExtraction = useCallback(() => {
    setState('loading');
    extractFromImage(imageBase64)
      .then((result) => {
        reset({
          recorded_at: result.date ?? new Date().toISOString().split('T')[0],
          notes: '',
          markers: result.markers,
        });
        setState('form');
      })
      .catch((err: unknown) => {
        setErrorMsg(err instanceof Error ? err.message : 'Erro ao analisar a imagem');
        setState('error');
      });
  }, [imageBase64, reset]);

  useEffect(() => {
    runExtraction();
  }, [runExtraction]);

  const submit = handleSubmit((data) => {
    const recorded_at = new Date(data.recorded_at + 'T12:00:00').toISOString();
    onSubmit({ ...data, recorded_at });
  });

  if (state === 'loading') {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#7c3aed" />
        <Text style={styles.loadingText}>Analisando exame...</Text>
        <Text style={styles.loadingHint}>Isso pode levar alguns segundos</Text>
      </View>
    );
  }

  if (state === 'error') {
    return (
      <View style={styles.center}>
        <Text style={styles.errorIcon}>⚠️</Text>
        <Text style={styles.errorTitle}>Não foi possível analisar</Text>
        <Text style={styles.errorMsg}>{errorMsg}</Text>
        <View style={styles.errorActions}>
          <TouchableOpacity style={styles.cancelBtn} onPress={onCancel}>
            <Text style={styles.cancelText}>Cancelar</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.retryBtn} onPress={runExtraction}>
            <Text style={styles.retryText}>Tentar novamente</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  return (
    <ScrollView
      style={styles.container}
      showsVerticalScrollIndicator={false}
      keyboardShouldPersistTaps="handled"
      keyboardDismissMode="on-drag"
    >
      <Text style={styles.title}>Importar Exame</Text>

      <Image source={{ uri: imageUri }} style={styles.thumbnail} resizeMode="cover" />
      <Text style={styles.thumbnailHint}>Revise os dados extraídos da imagem</Text>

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
        {errors.recorded_at && <Text style={styles.error}>{errors.recorded_at.message}</Text>}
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
            />
          )}
        />
      </View>

      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Marcadores</Text>
          <TouchableOpacity
            style={styles.addMarkerBtn}
            onPress={() => append({ name: '', unit: '', value: undefined as unknown as number })}
          >
            <Text style={styles.addMarkerBtnText}>+ Adicionar</Text>
          </TouchableOpacity>
        </View>

        {errors.markers && typeof errors.markers.message === 'string' && (
          <Text style={[styles.error, { marginBottom: 8 }]}>{errors.markers.message}</Text>
        )}

        {fields.map((field, index) => (
          <View key={field.id} style={styles.markerField}>
            <View style={styles.markerRow}>
              <Controller
                control={control}
                name={`markers.${index}.name`}
                render={({ field: { onChange, value } }) => (
                  <TextInput
                    style={[
                      styles.input,
                      styles.markerName,
                      errors.markers?.[index]?.name && styles.inputError,
                    ]}
                    placeholder="Nome"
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

            <View style={styles.markerRow}>
              <Controller
                control={control}
                name={`markers.${index}.value`}
                render={({ field: { onChange, value } }) => (
                  <TextInput
                    style={[
                      styles.input,
                      styles.markerValue,
                      errors.markers?.[index]?.value && styles.inputError,
                    ]}
                    placeholder="Valor"
                    placeholderTextColor="#6b7280"
                    keyboardType="decimal-pad"
                    value={value?.toString() ?? ''}
                    onChangeText={(v) => onChange(parseFloat(v.replace(',', '.')) || undefined)}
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
                      styles.markerUnit,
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

            {(errors.markers?.[index]?.name ||
              errors.markers?.[index]?.value ||
              errors.markers?.[index]?.unit) && (
              <Text style={styles.error}>
                {errors.markers[index].name?.message ??
                  errors.markers[index].value?.message ??
                  errors.markers[index].unit?.message}
              </Text>
            )}
          </View>
        ))}

        {fields.length === 0 && (
          <View style={styles.emptyMarkers}>
            <Text style={styles.emptyMarkersText}>
              Nenhum marcador extraído. Adicione manualmente.
            </Text>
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
            <Text style={styles.submitText}>Confirmar</Text>
          )}
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 32,
    gap: 12,
  },
  loadingText: {
    color: '#ffffff',
    fontSize: 18,
    fontWeight: '700',
    marginTop: 8,
  },
  loadingHint: {
    color: '#6b7280',
    fontSize: 13,
  },
  errorIcon: {
    fontSize: 48,
  },
  errorTitle: {
    color: '#ffffff',
    fontSize: 18,
    fontWeight: '700',
  },
  errorMsg: {
    color: '#f87171',
    fontSize: 14,
    textAlign: 'center',
  },
  errorActions: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 16,
    width: '100%',
  },
  retryBtn: {
    flex: 1,
    padding: 14,
    borderRadius: 10,
    backgroundColor: '#7c3aed',
    alignItems: 'center',
  },
  retryText: {
    color: '#ffffff',
    fontWeight: '700',
  },
  container: {
    flex: 1,
    padding: 20,
  },
  title: {
    color: '#ffffff',
    fontSize: 20,
    fontWeight: '800',
    marginBottom: 16,
  },
  thumbnail: {
    width: '100%',
    height: 160,
    borderRadius: 10,
    marginBottom: 8,
    backgroundColor: '#2a2a2a',
  },
  thumbnailHint: {
    color: '#6b7280',
    fontSize: 12,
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
  markerRow: {
    flexDirection: 'row',
    gap: 8,
    alignItems: 'center',
  },
  markerName: {
    flex: 1,
  },
  markerValue: {
    flex: 3,
  },
  markerUnit: {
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
    textAlign: 'center',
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
});
