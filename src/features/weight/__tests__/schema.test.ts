import { weightEntrySchema } from '../schema';

const VALID = {
  weight_kg: 75,
  recorded_at: new Date().toISOString(),
};

describe('weightEntrySchema', () => {
  it('accepts a minimal valid entry', () => {
    expect(weightEntrySchema.safeParse(VALID).success).toBe(true);
  });

  it('accepts entry with optional fields', () => {
    expect(
      weightEntrySchema.safeParse({
        ...VALID,
        height_cm: 175,
        notes: 'Manhã em jejum',
      }).success,
    ).toBe(true);
  });

  it('rejects weight below 20', () => {
    expect(weightEntrySchema.safeParse({ ...VALID, weight_kg: 19 }).success).toBe(false);
  });

  it('rejects weight above 300', () => {
    expect(weightEntrySchema.safeParse({ ...VALID, weight_kg: 301 }).success).toBe(false);
  });

  it('rejects height below 50', () => {
    expect(weightEntrySchema.safeParse({ ...VALID, height_cm: 49 }).success).toBe(false);
  });

  it('rejects height above 300', () => {
    expect(weightEntrySchema.safeParse({ ...VALID, height_cm: 301 }).success).toBe(false);
  });

  it('rejects notes longer than 200 characters', () => {
    expect(
      weightEntrySchema.safeParse({ ...VALID, notes: 'a'.repeat(201) }).success,
    ).toBe(false);
  });

  it('accepts notes exactly at 200 characters', () => {
    expect(
      weightEntrySchema.safeParse({ ...VALID, notes: 'a'.repeat(200) }).success,
    ).toBe(true);
  });

  it('rejects missing weight_kg', () => {
    const { weight_kg: _, ...withoutWeight } = VALID;
    expect(weightEntrySchema.safeParse(withoutWeight).success).toBe(false);
  });
});
