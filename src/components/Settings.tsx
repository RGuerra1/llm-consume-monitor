import { useState, useEffect } from 'react';
import type { AppSettings } from '../types/usage';

interface Props {
  onClose: () => void;
}

const INTERVAL_OPTIONS = [
  { label: '30 seconds', value: 30_000 },
  { label: '1 minute', value: 60_000 },
  { label: '5 minutes', value: 300_000 },
  { label: '15 minutes', value: 900_000 },
];

export function Settings({ onClose }: Props) {
  const [settings, setSettings] = useState<AppSettings | null>(null);

  useEffect(() => {
    if (window.api) {
      window.api.getSettings().then(setSettings);
    } else {
      setSettings({ refreshIntervalMs: 60_000, launchAtLogin: false, showNotifications: true, warningThreshold: 80 });
    }
  }, []);

  if (!settings) {
    return (
      <div style={containerStyle}>
        <p style={{ color: '#888', fontSize: '13px' }}>Loading…</p>
      </div>
    );
  }

  const update = async (patch: Partial<AppSettings>) => {
    const merged = { ...settings!, ...patch };
    if (window.api) {
      const updated = await window.api.setSettings(patch);
      setSettings(updated);
    } else {
      setSettings(merged);
    }
  };

  return (
    <div style={containerStyle}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
        <span style={{ fontSize: '13px', fontWeight: 600, color: '#e0e0e0' }}>Settings</span>
        <button onClick={onClose} style={{ background: 'none', border: 'none', color: '#888', fontSize: '16px', cursor: 'pointer' }}>✕</button>
      </div>

      <label style={labelStyle}>Refresh interval</label>
      <select
        value={settings.refreshIntervalMs}
        onChange={e => update({ refreshIntervalMs: Number(e.target.value) })}
        style={selectStyle}
      >
        {INTERVAL_OPTIONS.map(o => (
          <option key={o.value} value={o.value}>{o.label}</option>
        ))}
      </select>

      <label style={labelStyle}>Warning threshold</label>
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px' }}>
        <input
          type="range"
          min={50}
          max={95}
          step={5}
          value={settings.warningThreshold}
          onChange={e => update({ warningThreshold: Number(e.target.value) })}
          style={{ flex: 1 }}
        />
        <span style={{ fontSize: '12px', color: '#aaa', minWidth: '30px' }}>{settings.warningThreshold}%</span>
      </div>

      <ToggleRow
        label="Show notifications"
        checked={settings.showNotifications}
        onChange={v => update({ showNotifications: v })}
      />
      <ToggleRow
        label="Launch at login"
        checked={settings.launchAtLogin}
        onChange={v => update({ launchAtLogin: v })}
      />
    </div>
  );
}

function ToggleRow({ label, checked, onChange }: { label: string; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
      <span style={{ fontSize: '12px', color: '#aaa' }}>{label}</span>
      <button
        onClick={() => onChange(!checked)}
        style={{
          width: '36px',
          height: '20px',
          borderRadius: '10px',
          border: 'none',
          background: checked ? '#27ae60' : '#444',
          cursor: 'pointer',
          position: 'relative',
          transition: 'background 0.2s',
        }}
      >
        <span style={{
          position: 'absolute',
          top: '2px',
          left: checked ? '18px' : '2px',
          width: '16px',
          height: '16px',
          borderRadius: '50%',
          background: '#fff',
          transition: 'left 0.2s',
        }} />
      </button>
    </div>
  );
}

const containerStyle: React.CSSProperties = {
  padding: '16px',
  flex: 1,
};

const labelStyle: React.CSSProperties = {
  display: 'block',
  fontSize: '11px',
  color: '#888',
  marginBottom: '4px',
  textTransform: 'uppercase',
  letterSpacing: '0.06em',
};

const selectStyle: React.CSSProperties = {
  width: '100%',
  marginBottom: '12px',
  padding: '5px 8px',
  background: '#2a2a2a',
  border: '1px solid #333',
  borderRadius: '4px',
  color: '#e0e0e0',
  fontSize: '12px',
};
