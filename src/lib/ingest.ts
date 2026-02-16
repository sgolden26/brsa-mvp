/**
 * Third-party data ingestion.
 * Vendors push data to a URL; we fetch and normalize to our SignalReading schema.
 * Supports flexible field names (freq/frequency, type/signalType, etc.).
 */

import type { SignalReading, ClassificationLevel } from '@/types';

/** Expected schema from third parties - we accept variants */
interface RawSignalInput {
  id?: string;
  frequency?: string;
  freq?: string | number;
  signalType?: string;
  type?: string;
  strength?: number;
  signal_strength?: number;
  bearing?: number;
  timestamp?: number;
  sourceId?: string;
  source?: string;
  classification?: ClassificationLevel;
  threatLevel?: 'high' | 'med' | 'low';
  threat_level?: string;
}

/** Normalize third-party payload to our SignalReading format */
export function normalizeThirdPartySignal(
  raw: RawSignalInput,
  sourceId: string,
  fallbackClassification: ClassificationLevel
): SignalReading | null {
  const freq = raw.frequency ?? raw.freq;
  const type = raw.signalType ?? raw.type;
  const strength = raw.strength ?? raw.signal_strength;
  const bearing = raw.bearing;
  const ts = raw.timestamp ?? Date.now();
  const threat = raw.threatLevel ?? (raw.threat_level as 'high' | 'med' | 'low' | undefined);

  if (freq == null || type == null || strength == null) return null;

  const id = raw.id ?? `ext-${sourceId}-${ts}-${Math.random().toString(36).slice(2, 9)}`;
  const classification =
    (raw.classification as ClassificationLevel) ?? fallbackClassification;

  return {
    id: String(id),
    frequency: typeof freq === 'number' ? `${freq} MHz` : String(freq),
    signalType: String(type),
    strength: Number(strength),
    bearing: bearing != null ? Number(bearing) : undefined,
    timestamp: Number(ts),
    sourceId,
    classification,
    threatLevel: threat,
  };
}

/** Fetch signals from a third-party URL. Returns empty array on error. */
export async function fetchFromThirdParty(
  url: string,
  sourceId: string,
  fallbackClassification: ClassificationLevel
): Promise<SignalReading[]> {
  try {
    const res = await fetch(url, {
      headers: { Accept: 'application/json' },
      signal: AbortSignal.timeout(10000),
    });
    if (!res.ok) return [];

    const data = await res.json();
    const rawArray = Array.isArray(data) ? data : data?.signals ?? data?.data ?? [];
    if (!Array.isArray(rawArray)) return [];

    const normalized: SignalReading[] = [];
    for (const raw of rawArray) {
      if (raw && typeof raw === 'object') {
        const sig = normalizeThirdPartySignal(raw, sourceId, fallbackClassification);
        if (sig) normalized.push(sig);
      }
    }
    return normalized;
  } catch {
    return [];
  }
}
