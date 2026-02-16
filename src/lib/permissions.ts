/**
 * Permission logic for joins and unions.
 * When data is combined:
 * - JOIN: Result row gets MAX classification of all contributing cells
 * - UNION: Each row retains its original classification
 */

import type { ClassificationLevel } from '@/types';
import { CLASSIFICATION_ORDER } from '@/types';

export function maxClassification(
  ...levels: (ClassificationLevel | undefined)[]
): ClassificationLevel {
  const defined = levels.filter((l): l is ClassificationLevel => !!l);
  if (defined.length === 0) return 'U';
  return defined.reduce((a, b) =>
    CLASSIFICATION_ORDER[a] >= CLASSIFICATION_ORDER[b] ? a : b
  );
}

/** For row concatenation (UNION): each row keeps its level - no change */
export function unionRowLevel(rowLevel: ClassificationLevel): ClassificationLevel {
  return rowLevel;
}

/** For column concatenation (JOIN): cell = max(rowLevel, colLevel) */
export function joinCellLevel(
  rowLevel: ClassificationLevel,
  colLevel?: ClassificationLevel
): ClassificationLevel {
  if (!colLevel) return rowLevel;
  return maxClassification(rowLevel, colLevel);
}
