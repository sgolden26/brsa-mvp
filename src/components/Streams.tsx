import { useStreams } from '@/context/StreamsContext';
import './Streams.css';
import { useApp } from '@/context/AppContext';

export function Streams() {
  const { availableStreams, activeStreamIds, toggleStream } = useStreams();
  const { canViewAtLocation } = useApp();

  return (
    <div className="streams-page">
      <h1>Data Streams</h1>
      <p className="subtitle">
        Configure which sensor feeds to ingest. Organization controls available streams; you
        select inputs based on your clearance and location.
      </p>

      <div className="streams-grid">
        {availableStreams.map((stream) => {
          const isActive = activeStreamIds.includes(stream.id);
          const locationAllows = canViewAtLocation(stream.classification);

          return (
            <div
              key={stream.id}
              className={`stream-card ${isActive ? 'active' : ''} ${
                !locationAllows ? 'restricted' : ''
              }`}
            >
              <div className="stream-header">
                <span className="stream-name">{stream.name}</span>
                <span className={`classification-badge ${stream.classification}`}>
                  {stream.classification}
                </span>
              </div>
              <div className="stream-source">{stream.source}</div>
              {!locationAllows ? (
                <p className="stream-restricted">
                  Move to authorized location (e.g. SCIF for TS) to enable.
                </p>
              ) : (
                <button
                  type="button"
                  className={`btn-toggle ${isActive ? 'on' : 'off'}`}
                  onClick={() => toggleStream(stream.id)}
                >
                  {isActive ? 'Enabled' : 'Enable'}
                </button>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
