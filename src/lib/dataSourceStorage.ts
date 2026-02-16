/**
 * Persist third-party data source configs in localStorage.
 * Org/user controls which URLs to ingest (they have clearance to configure).
 */

import type { ThirdPartyDataSource } from '@/types';

const STORAGE_KEY = 'brsa-third-party-sources';

export function loadDataSources(): ThirdPartyDataSource[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveDataSources(sources: ThirdPartyDataSource[]): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(sources));
}
