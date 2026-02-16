import { useState } from 'react';
import { useApp } from '@/context/AppContext';
import { useStreams } from '@/context/StreamsContext';
import type { ClassificationLevel } from '@/types';
import './Settings.css';

export function Settings() {
  const { user, currentLocation, authorizedLocations } = useApp();
  const {
    thirdPartySources,
    addThirdPartySource,
    removeThirdPartySource,
    toggleThirdPartySource,
    useDemoData,
    setUseDemoData,
  } = useStreams();

  const [newUrl, setNewUrl] = useState('');
  const [newName, setNewName] = useState('');
  const [newClass, setNewClass] = useState<ClassificationLevel>('S');

  const handleAddSource = () => {
    if (!newUrl.trim() || !newName.trim()) return;
    addThirdPartySource({
      name: newName.trim(),
      url: newUrl.trim(),
      classification: newClass,
      pollIntervalMs: 5000,
    });
    setNewUrl('');
    setNewName('');
  };

  return (
    <div className="settings-page">
      <h1>Settings</h1>

      <section className="settings-section">
        <h2>Your Access</h2>
        <ul className="settings-list">
          <li>
            <strong>Clearance:</strong> <span className={`classification-badge ${user.clearance}`}>{user.clearance}</span>
          </li>
          <li>
            <strong>Role:</strong> {user.role}
          </li>
          <li>
            <strong>Current Location:</strong>{' '}
            {currentLocation
              ? authorizedLocations.find((l) => l.zoneId === currentLocation)?.name ?? currentLocation
              : 'Not set'}
          </li>
        </ul>
      </section>

      <section className="settings-section">
        <h2>Authorized Locations</h2>
        <p className="hint">
          Physical location restricts what classification levels you can view. TS data
          requires a SCIF.
        </p>
        <div className="location-cards">
          {authorizedLocations.map((loc) => (
            <div key={loc.id} className="location-card">
              <div className="loc-name">{loc.name}</div>
              <div className="loc-max">Max: {loc.maxClassification}</div>
            </div>
          ))}
        </div>
      </section>

      <section className="settings-section">
        <h2>Third-Party Data Sources</h2>
        <p className="hint">
          Add URLs that return signal data in our schema. Vendors/EW systems push data to
          these endpoints; we fetch and display on the dashboard. Use{' '}
          <code>/sample-signals.json</code> to test.
        </p>
        <div className="add-source-form">
          <input
            type="text"
            placeholder="Source name (e.g. Beast API)"
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
          />
          <input
            type="url"
            placeholder="https://... or /sample-signals.json"
            value={newUrl}
            onChange={(e) => setNewUrl(e.target.value)}
          />
          <select value={newClass} onChange={(e) => setNewClass(e.target.value as ClassificationLevel)}>
            <option value="U">U</option>
            <option value="C">C</option>
            <option value="S">S</option>
            <option value="TS">TS</option>
          </select>
          <button type="button" onClick={handleAddSource}>
            Add Source
          </button>
        </div>
        <div className="sources-list">
          {thirdPartySources.map((src) => (
            <div key={src.id} className="source-row">
              <span className="source-name">{src.name}</span>
              <span className="source-url">{src.url}</span>
              <span className={`classification-badge ${src.classification}`}>{src.classification}</span>
              <label className="toggle-label">
                <input
                  type="checkbox"
                  checked={src.enabled}
                  onChange={(e) => toggleThirdPartySource(src.id, e.target.checked)}
                />
                Enabled
              </label>
              <button type="button" className="btn-remove" onClick={() => removeThirdPartySource(src.id)}>
                Remove
              </button>
            </div>
          ))}
        </div>
        <label className="toggle-label demo-toggle">
          <input
            type="checkbox"
            checked={useDemoData}
            onChange={(e) => setUseDemoData(e.target.checked)}
          />
          Use demo data (random signals when no third-party)
        </label>
      </section>

      <section className="settings-section">
        <h2>Permission Model</h2>
        <div className="permission-model">
          <p>
            <strong>Row/Column:</strong> Data cells inherit classification from rows and
            columns. Joins use MAX; unions retain per-row level.
          </p>
          <p>
            <strong>Location:</strong> Even with TS clearance, you cannot view TS data
            outside a SCIF—no shoulder surfing.
          </p>
          <p>
            <strong>User-Configured Inputs:</strong> Org defines available streams; users
            with clearance and location enable their own inputs.
          </p>
        </div>
      </section>
    </div>
  );
}
