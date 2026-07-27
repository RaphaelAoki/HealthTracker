import { bloodMarkerSchema, bloodTestSchema } from '../schema';

const VALID_MARKER = { name: 'Glicose', value: 95, unit: 'mg/dL' };
const VALID_TEST = {
  recorded_at: new Date().toISOString(),
  markers: [VALID_MARKER],
};

describe('bloodMarkerSchema', () => {
  it('accepts a valid marker', () => {
    expect(bloodMarkerSchema.safeParse(VALID_MARKER).success).toBe(true);
  });

  it('accepts marker with optional reference range', () => {
    expect(
      bloodMarkerSchema.safeParse({ ...VALID_MARKER, reference_min: 70, reference_max: 99 }).success,
    ).toBe(true);
  });

  it('rejects empty name', () => {
    expect(bloodMarkerSchema.safeParse({ ...VALID_MARKER, name: '' }).success).toBe(false);
  });

  it('rejects missing value', () => {
    const { value: _, ...noValue } = VALID_MARKER;
    expect(bloodMarkerSchema.safeParse(noValue).success).toBe(false);
  });

  it('rejects empty unit', () => {
    expect(bloodMarkerSchema.safeParse({ ...VALID_MARKER, unit: '' }).success).toBe(false);
  });

  it('rejects name longer than 100 characters', () => {
    expect(
      bloodMarkerSchema.safeParse({ ...VALID_MARKER, name: 'a'.repeat(101) }).success,
    ).toBe(false);
  });
});

describe('bloodTestSchema', () => {
  it('accepts a valid test with one marker', () => {
    expect(bloodTestSchema.safeParse(VALID_TEST).success).toBe(true);
  });

  it('accepts a test with multiple markers', () => {
    expect(
      bloodTestSchema.safeParse({
        ...VALID_TEST,
        markers: [VALID_MARKER, { name: 'Colesterol Total', value: 185, unit: 'mg/dL' }],
      }).success,
    ).toBe(true);
  });

  it('rejects test with no markers', () => {
    expect(bloodTestSchema.safeParse({ ...VALID_TEST, markers: [] }).success).toBe(false);
  });

  it('accepts test with optional notes', () => {
    expect(bloodTestSchema.safeParse({ ...VALID_TEST, notes: 'Jejum de 12h' }).success).toBe(true);
  });

  it('rejects notes longer than 500 characters', () => {
    expect(
      bloodTestSchema.safeParse({ ...VALID_TEST, notes: 'a'.repeat(501) }).success,
    ).toBe(false);
  });

  it('rejects test with invalid marker inside', () => {
    expect(
      bloodTestSchema.safeParse({ ...VALID_TEST, markers: [{ name: '', value: 95, unit: 'mg/dL' }] }).success,
    ).toBe(false);
  });
});
