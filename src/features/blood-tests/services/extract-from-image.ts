import type { BloodMarkerInput } from '../schema';

export type ExtractResult = {
  date: string | null;
  markers: BloodMarkerInput[];
};

export async function extractFromImage(base64String: string): Promise<ExtractResult> {
  const res = await fetch(
    `${process.env.EXPO_PUBLIC_API_BASE_URL}/api/blood-tests/extract-from-image`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ image_base64: base64String, mime_type: 'image/jpeg' }),
    },
  );

  if (!res.ok) {
    const body = await res.json().catch(() => ({})) as Record<string, string>;
    throw new Error(body?.detail ?? 'Falha ao analisar o exame');
  }

  const data = await res.json() as { date?: string | null; markers?: unknown[] };
  return {
    date: data.date ?? null,
    markers: ((data.markers ?? []) as Array<Record<string, unknown>>).map((m) => ({
      name: String(m.name ?? ''),
      value: Number(m.value),
      unit: String(m.unit ?? ''),
      reference_min: m.reference_min != null ? Number(m.reference_min) : undefined,
      reference_max: m.reference_max != null ? Number(m.reference_max) : undefined,
    })),
  };
}
