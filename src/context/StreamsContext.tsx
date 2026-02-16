import type { ReactNode } from 'react';
import { createContext, useContext, useState, useCallback, useEffect } from 'react';
import type { DataStream, SignalReading, ThirdPartyDataSource } from '@/types';
import { useApp } from './AppContext';
import { fetchFromThirdParty } from '@/lib/ingest';
import { loadDataSources, saveDataSources } from '@/lib/dataSourceStorage';

/** Vendor-agnostic data layer - org controls available streams, user configures which to ingest */
const AVAILABLE_STREAMS: DataStream[] = [
  { id: 's1', name: 'Beast Plus', source: 'Beast Plus', classification: 'S' },
  { id: 's2', name: 'Tiger Pod', source: 'Tiger Pod', classification: 'S' },
  { id: 's3', name: 'Low-end Freq Sensor', source: 'COTS', classification: 'C' },
  { id: 's4', name: 'SIGINT Feed Alpha', source: 'EWPMT', classification: 'TS' },
];

/** Mock/demo data - used when no third-party sources or as fallback. Disable in production. */
function generateMockSignals(activeStreamIds: string[]): SignalReading[] {
  const now = Date.now();
  const signals: SignalReading[] = [];
  const types = ['COMM', 'RADAR', 'GPS-Spoof', 'Unknown'];
  const streamMap: Record<string, DataStream> = Object.fromEntries(
    AVAILABLE_STREAMS.map((s) => [s.id, s])
  );

  activeStreamIds.forEach((streamId, i) => {
    const stream = streamMap[streamId];
    if (!stream) return;
    const count = 2 + (i % 3);
    for (let j = 0; j < count; j++) {
      const threatRoll = Math.random();
      const threatLevel: 'high' | 'med' | 'low' =
        threatRoll > 0.85 ? 'high' : threatRoll > 0.6 ? 'med' : 'low';
      signals.push({
        id: `sig-${streamId}-${j}-${now}`,
        frequency: `${(2400 + j * 50 + i * 20).toFixed(1)} MHz`,
        signalType: types[(i + j) % types.length],
        strength: 60 + Math.floor(Math.random() * 40),
        bearing: Math.floor(Math.random() * 360),
        timestamp: now - j * 5000,
        sourceId: streamId,
        classification: stream.classification,
        threatLevel,
      });
    }
  });

  return signals.sort((a, b) => b.timestamp - a.timestamp);
}

interface StreamsState {
  availableStreams: DataStream[];
  activeStreamIds: string[];
  toggleStream: (streamId: string) => void;
  signals: SignalReading[];
  refreshSignals: () => void;
  /** Third-party data sources */
  thirdPartySources: ThirdPartyDataSource[];
  addThirdPartySource: (source: Omit<ThirdPartyDataSource, 'id' | 'enabled'>) => void;
  removeThirdPartySource: (id: string) => void;
  toggleThirdPartySource: (id: string, enabled: boolean) => void;
  useDemoData: boolean;
  setUseDemoData: (value: boolean) => void;
}

const StreamsContext = createContext<StreamsState | null>(null);

function generateId(): string {
  return `tp-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

export function StreamsProvider({ children }: { children: ReactNode }) {
  const { canViewAtLocation } = useApp();
  const [activeStreamIds, setActiveStreamIds] = useState<string[]>(['s1', 's2']);
  const [thirdPartySources, setThirdPartySources] = useState<ThirdPartyDataSource[]>(
    loadDataSources
  );
  const [useDemoData, setUseDemoData] = useState(true);
  const [thirdPartySignals, setThirdPartySignals] = useState<SignalReading[]>([]);

  const toggleStream = useCallback(
    (streamId: string) => {
      const stream = AVAILABLE_STREAMS.find((s) => s.id === streamId);
      if (!stream) return;
      if (!canViewAtLocation(stream.classification)) return;

      setActiveStreamIds((prev) =>
        prev.includes(streamId) ? prev.filter((id) => id !== streamId) : [...prev, streamId]
      );
    },
    [canViewAtLocation]
  );

  const addThirdPartySource = useCallback(
    (source: Omit<ThirdPartyDataSource, 'id' | 'enabled'>) => {
      if (!canViewAtLocation(source.classification)) return;
      const newSource: ThirdPartyDataSource = {
        ...source,
        id: generateId(),
        enabled: true,
      };
      setThirdPartySources((prev) => {
        const next = [...prev, newSource];
        saveDataSources(next);
        return next;
      });
    },
    [canViewAtLocation]
  );

  const removeThirdPartySource = useCallback((id: string) => {
    setThirdPartySources((prev) => {
      const next = prev.filter((s) => s.id !== id);
      saveDataSources(next);
      return next;
    });
  }, []);

  const toggleThirdPartySource = useCallback((id: string, enabled: boolean) => {
    setThirdPartySources((prev) => {
      const next = prev.map((s) => (s.id === id ? { ...s, enabled } : s));
      saveDataSources(next);
      return next;
    });
  }, []);

  const [mockSignals, setMockSignals] = useState<SignalReading[]>(() =>
    generateMockSignals(['s1', 's2'])
  );

  const refreshSignals = useCallback(() => {
    setMockSignals(generateMockSignals(activeStreamIds));
  }, [activeStreamIds]);

  // Fetch from enabled third-party sources
  const fetchThirdParty = useCallback(async () => {
    const enabled = thirdPartySources.filter((s) => s.enabled && canViewAtLocation(s.classification));
    if (enabled.length === 0) {
      setThirdPartySignals([]);
      return;
    }
    const all: SignalReading[] = [];
    for (const src of enabled) {
      const sigs = await fetchFromThirdParty(src.url, src.id, src.classification);
      all.push(...sigs);
    }
    setThirdPartySignals(all.sort((a, b) => b.timestamp - a.timestamp));
  }, [thirdPartySources, canViewAtLocation]);

  // Poll third-party sources
  useEffect(() => {
    fetchThirdParty();
    const enabled = thirdPartySources.filter((s) => s.enabled);
    if (enabled.length === 0) return;
    const interval = Math.min(
      ...enabled.map((s) => s.pollIntervalMs ?? 5000),
      5000
    );
    const id = setInterval(fetchThirdParty, interval);
    return () => clearInterval(id);
  }, [fetchThirdParty, thirdPartySources]);

  // Merge mock + third-party
  const signals = (() => {
    const mock = useDemoData ? mockSignals : [];
    const combined = [...thirdPartySignals, ...mock];
    return combined.sort((a, b) => b.timestamp - a.timestamp);
  })();

  // Sync mock when streams or demo toggle changes
  useEffect(() => {
    if (useDemoData) setMockSignals(generateMockSignals(activeStreamIds));
  }, [activeStreamIds, useDemoData]);

  const filteredSignals = signals.filter((s) => canViewAtLocation(s.classification));

  return (
    <StreamsContext.Provider
      value={{
        availableStreams: AVAILABLE_STREAMS,
        activeStreamIds,
        toggleStream,
        signals: filteredSignals,
        refreshSignals,
        thirdPartySources,
        addThirdPartySource,
        removeThirdPartySource,
        toggleThirdPartySource,
        useDemoData,
        setUseDemoData,
      }}
    >
      {children}
    </StreamsContext.Provider>
  );
}

export function useStreams() {
  const ctx = useContext(StreamsContext);
  if (!ctx) throw new Error('useStreams must be used within StreamsProvider');
  return ctx;
}
