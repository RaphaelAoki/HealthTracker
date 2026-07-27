import { View, Text, TextInput, TouchableOpacity, StyleSheet, ActivityIndicator } from 'react-native';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';

const formSchema = z.object({
  recorded_at: z
    .string()
    .min(1, 'Data obrigatória')
    .regex(/^\d{4}-\d{2}-\d{2}$/, 'Formato: AAAA-MM-DD'),
  weight_kg: z.number({ invalid_type_error: 'Peso inválido' }).min(20).max(300),
  height_cm: z.number().min(50).max(300).optional(),
  notes: z.string().max(200).optional(),
});
type FormInput = z.infer<typeof formSchema>;

type WeightFormData = {
  weight_kg: number;
  height_cm?: number;
  notes?: string;
  recorded_at: string;
};

type Props = {
  onSubmit: (data: WeightFormData) => void;
  onCancel: () => void;
};

export function WeightForm({ onSubmit, onCancel }: Props) {
  const {
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormInput>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      recorded_at: new Date().toISOString().split('T')[0],
    },
  });

  const submit = handleSubmit((data) => {
    onSubmit({
      weight_kg: data.weight_kg,
      height_cm: data.height_cm,
      notes: data.notes,
      recorded_at: new Date(data.recorded_at + 'T12:00:00').toISOString(),
    });
  });

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Registrar peso</Text>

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
              value={value ?? ''}
              onChangeText={onChange}
              maxLength={10}
              accessibilityLabel="Data do registro"
            />
          )}
        />
        {errors.recorded_at && <Text style={styles.error}>{errors.recorded_at.message}</Text>}
      </View>

      <View style={styles.field}>
        <Text style={styles.label}>Peso (kg) *</Text>
        <Controller
          control={control}
          name="weight_kg"
          render={({ field: { onChange, value } }) => (
            <TextInput
              style={[styles.input, errors.weight_kg && styles.inputError]}
              keyboardType="decimal-pad"
              placeholder="Ex: 75.5"
              placeholderTextColor="#6b7280"
              value={value?.toString() ?? ''}
              onChangeText={(v) => onChange(parseFloat(v.replace(',', '.')) || undefined)}
              accessibilityLabel="Peso em quilogramas"
            />
          )}
        />
        {errors.weight_kg && <Text style={styles.error}>{errors.weight_kg.message}</Text>}
      </View>

      <View style={styles.field}>
        <Text style={styles.label}>Altura (cm)</Text>
        <Controller
          control={control}
          name="height_cm"
          render={({ field: { onChange, value } }) => (
            <TextInput
              style={[styles.input, errors.height_cm && styles.inputError]}
              keyboardType="decimal-pad"
              placeholder="Ex: 175"
              placeholderTextColor="#6b7280"
              value={value?.toString() ?? ''}
              onChangeText={(v) => onChange(v ? parseFloat(v) : undefined)}
              accessibilityLabel="Altura em centímetros"
            />
          )}
        />
        {errors.height_cm && <Text style={styles.error}>{errors.height_cm.message}</Text>}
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
              accessibilityLabel="Observações opcionais"
            />
          )}
        />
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
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 16,
  },
  title: {
    color: '#ffffff',
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 4,
  },
  field: {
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
    fontSize: 16,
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
  actions: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 8,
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
    backgroundColor: '#3b82f6',
    alignItems: 'center',
  },
  submitText: {
    color: '#ffffff',
    fontWeight: '700',
  },
});
