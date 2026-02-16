import type { ReactNode } from 'react';
import { createContext, useContext, useState, useCallback } from 'react';
import type { User, AuthorizedLocation, ClassificationLevel } from '@/types';
import { CLASSIFICATION_ORDER } from '@/types';

interface AppState {
  user: User;
  currentLocation: string | null;
  setCurrentLocation: (zoneId: string | null) => void;
  authorizedLocations: AuthorizedLocation[];
  canViewAtLocation: (level: ClassificationLevel) => boolean;
}

const AppContext = createContext<AppState | null>(null);

const DEFAULT_USER: User = {
  id: 'u1',
  role: 'Operator',
  clearance: 'S',
  authorizedLocations: ['zone-tactical', 'zone-scif'],
};

const DEFAULT_LOCATIONS: AuthorizedLocation[] = [
  { id: 'loc1', name: 'Tactical Ops Center', zoneId: 'zone-tactical', maxClassification: 'S' },
  { id: 'loc2', name: 'SCIF Alpha', zoneId: 'zone-scif', maxClassification: 'TS' },
  { id: 'loc3', name: 'Field Command Post', zoneId: 'zone-field', maxClassification: 'C' },
];

export function AppProvider({ children }: { children: ReactNode }) {
  const [user] = useState<User>(DEFAULT_USER);
  const [currentLocation, setCurrentLocation] = useState<string | null>('zone-tactical');

  const canViewAtLocation = useCallback(
    (level: ClassificationLevel): boolean => {
      if (!currentLocation) return false;
      const loc = DEFAULT_LOCATIONS.find((l) => l.zoneId === currentLocation);
      if (!loc) return false;
      const userCanSee = CLASSIFICATION_ORDER[user.clearance] >= CLASSIFICATION_ORDER[level];
      const locAllows = CLASSIFICATION_ORDER[loc.maxClassification] >= CLASSIFICATION_ORDER[level];
      return userCanSee && locAllows;
    },
    [currentLocation, user.clearance]
  );

  return (
    <AppContext.Provider
      value={{
        user,
        currentLocation,
        setCurrentLocation,
        authorizedLocations: DEFAULT_LOCATIONS,
        canViewAtLocation,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
}
