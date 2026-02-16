import { useEffect, useState } from 'react';
import { useStreams } from '@/context/StreamsContext';
import './Dashboard.css';

export function Dashboard() {
  const { signals, refreshSignals } = useStreams();
  const [autoRefresh, setAutoRefresh] = useState(true);

  useEffect(() => {
    if (!autoRefresh) return;
    const id = setInterval(refreshSignals, 5000);
    return () => clearInterval(id);
  }, [autoRefresh, refreshSignals]);

  const high = signals.filter((s) => s.threatLevel === 'high');
  const med = signals.filter((s) => s.threatLevel === 'med');

  return (
    <div className="dashboard">
      <div className="dashboard-toolbar">
        <h1>Signal Dashboard</h1>
        <label className="toggle-label">
          <input
            type="checkbox"
            checked={autoRefresh}
            onChange={(e) => setAutoRefresh(e.target.checked)}
          />
          Auto-refresh
        </label>
        <button type="button" className="btn-refresh" onClick={refreshSignals}>
          Refresh
        </button>
      </div>

      <div className="alerts-row">
        {high.length > 0 && (
          <div className="alert alert-high">
            <span className="alert-count">{high.length}</span>
            <span>High threat signals</span>
          </div>
        )}
        {med.length > 0 && (
          <div className="alert alert-med">
            <span className="alert-count">{med.length}</span>
            <span>Medium threat signals</span>
          </div>
        )}
        {high.length === 0 && med.length === 0 && (
          <div className="alert alert-ok">No active threats</div>
        )}
      </div>

      <div className="signals-table-wrap">
        <table className="signals-table">
          <thead>
            <tr>
              <th>Freq</th>
              <th>Type</th>
              <th>Strength</th>
              <th>Bearing</th>
              <th>Level</th>
            </tr>
          </thead>
          <tbody>
            {signals.slice(0, 20).map((s) => (
              <tr key={s.id} className={`threat-${s.threatLevel ?? 'low'}`}>
                <td className="mono">{s.frequency}</td>
                <td>{s.signalType}</td>
                <td>{s.strength}%</td>
                <td>{s.bearing != null ? `${s.bearing}°` : '—'}</td>
                <td>
                  {s.sourceId.startsWith('tp-') && (
                    <span className="source-tag" title="Third-party">3P</span>
                  )}
                  <span className={`classification-badge ${s.classification}`}>
                    {s.classification}
                  </span>
                  {s.threatLevel && (
                    <span className={`threat-badge ${s.threatLevel}`}>{s.threatLevel}</span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {signals.length === 0 && (
        <p className="empty-state">
          No signals. Add data streams in <strong>Streams</strong> and ensure your location
          authorizes the classification level.
        </p>
      )}
    </div>
  );
}
