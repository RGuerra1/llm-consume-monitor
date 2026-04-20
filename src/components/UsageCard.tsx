import { UsageBar } from './UsageBar';
import type { ProviderUsage } from '../types/usage';

interface Props {
  usage: ProviderUsage;
  accentColor: string;
  warningThreshold: number;
  onLogin: () => void;
}

export function UsageCard({ usage, accentColor, warningThreshold, onLogin }: Props) {
  const title = usage.provider === 'claude' ? 'Claude' : 'OpenAI / Codex';

  return (
    <div style={{ padding: '12px 16px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
        <span style={{ fontSize: '13px', fontWeight: 600, color: '#e0e0e0' }}>{title}</span>
        {!usage.isLoggedIn && (
          <button onClick={onLogin} style={loginBtnStyle(accentColor)}>
            Login ▸
          </button>
        )}
      </div>

      {usage.error && !usage.isLoggedIn ? (
        <p style={{ fontSize: '11px', color: '#888', margin: '4px 0 0' }}>
          Not logged in — click Login to authenticate
        </p>
      ) : usage.error ? (
        <p style={{ fontSize: '11px', color: '#e74c3c', margin: '4px 0 0' }}>
          Error: {usage.error}
        </p>
      ) : usage.models.length === 0 ? (
        <p style={{ fontSize: '11px', color: '#888', margin: '4px 0 0' }}>
          Fetching data…
        </p>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
          {usage.models.map((m) => (
            <div key={m.name}>
              <div style={{ fontSize: '11px', color: '#aaa', marginBottom: '3px' }}>{m.name}</div>
              <UsageBar percentage={m.percentage} color={accentColor} warningThreshold={warningThreshold} />
            </div>
          ))}
          {usage.resetsIn && (
            <p style={{ fontSize: '11px', color: '#777', margin: '4px 0 0' }}>
              Resets in: {usage.resetsIn}
            </p>
          )}
        </div>
      )}
    </div>
  );
}

function loginBtnStyle(color: string): React.CSSProperties {
  return {
    fontSize: '11px',
    padding: '2px 8px',
    borderRadius: '4px',
    border: `1px solid ${color}`,
    background: 'transparent',
    color: color,
    cursor: 'pointer',
  };
}
