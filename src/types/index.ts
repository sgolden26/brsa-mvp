/**
 * Classification levels: TS (Top Secret), S (Secret), C (Confidential), U (Unclassified)
 * Permissions flow: TS can see S,C,U; S can see C,U; C can see U; U only.
 */
export type ClassificationLevel = 'TS' | 'S' | 'C' | 'U';

export const CLASSIFICATION_ORDER: Record<ClassificationLevel, number> = {
  TS: 4,
  S: 3,
  C: 2,
  U: 1,
};

export function canAccess(
  userLevel: ClassificationLevel,
  dataLevel: ClassificationLevel
): boolean {
  return CLASSIFICATION_ORDER[userLevel] >= CLASSIFICATION_ORDER[dataLevel];
}

/**
 * Row/Column level permissions - cells can be restricted by classification.
 * For joins: result row gets MAX of participating row levels.
 * For unions: each row retains its level.
 */
export interface DataCellPermission {
  rowLevel?: ClassificationLevel;
  colLevel?: ClassificationLevel;
  /** Effective level = max(rowLevel, colLevel) for that cell */
}

export interface AuthorizedLocation {
  id: string;
  name: string;
  /** Geo fence or facility ID - simplified as string for MVP */
  zoneId: string;
  /** Max classification viewable at this location */
  maxClassification: ClassificationLevel;
}

export interface User {
  id: string;
  role: string;
  clearance: ClassificationLevel;
  authorizedLocations: string[]; // zoneIds
}

export interface DataStream {
  id: string;
  name: string;
  source: string; // e.g. "Beast Plus", "Tiger Pod"
  classification: ClassificationLevel;
  /** Column-level: which fields in this stream have which levels */
  columnLevels?: Record<string, ClassificationLevel>;
}

export interface SignalReading {
  id: string;
  frequency: string;
  signalType: string;
  strength: number;
  bearing?: number;
  timestamp: number;
  sourceId: string;
  classification: ClassificationLevel;
  threatLevel?: 'high' | 'med' | 'low';
}

/** Third-party data source - URL that returns signal data in our schema */
export interface ThirdPartyDataSource {
  id: string;
  name: string;
  url: string;
  /** Poll interval in ms. Default 5000. */
  pollIntervalMs?: number;
  /** Classification of data from this source */
  classification: ClassificationLevel;
  /** Enable/disable this source */
  enabled: boolean;
}
