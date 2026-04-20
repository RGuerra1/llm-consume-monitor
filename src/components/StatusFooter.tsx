interface Props {
  lastUpdate: Date | null;
  claudeLoggedIn: boolean;
  openaiLoggedIn: boolean;
  onLoginClaude: () => void;
  onLoginOpenAI: () => void;
}

export function StatusFooter({ lastUpdate, claudeLoggedIn, openaiLoggedIn, onLoginClaude, onLoginOpenAI }: Props) {
  const elapsed = lastUpdate ? formatElapsed(lastUpdate) : null;

  return (
    <div
      style={{
        borderTop: '1px solid #2a2a2a',
        padding: '8px 16px',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
      }}
    >
      <span style={{ fontSize: '11px', color: '#666' }}>
        {elapsed ? `Updated ${elapsed} ago` : 'Not yet fetched'}
      </span>
      <div style={{ display: 'flex', gap: '8px' }}>
        <StatusChip
          label="Claude"
          loggedIn={claudeLoggedIn}
          color="#e67e22"
          onLogin={onLoginClaude}
        />
        <StatusChip
          label="OpenAI"
          loggedIn={openaiLoggedIn}
          color="#27ae60"
          onLogin={onLoginOpenAI}
        />
      </div>
    </div>
  );
}

function StatusChip({ label, loggedIn, color, onLogin }: {
  label: string;
  loggedIn: boolean;
  color: string;
  onLogin: () => void;
}) {
  if (loggedIn) {
    return (
      <span style={{ fontSize: '10px', color, padding: '1px 6px', borderRadius: '3px', border: `1px solid ${color}33` }}>
        {label} ✓
      </span>
    );
  }
  return (
    <button
      onClick={onLogin}
      style={{
        fontSize: '10px',
        color: '#666',
        padding: '1px 6px',
        borderRadius: '3px',
        border: '1px solid #333',
        background: 'none',
        cursor: 'pointer',
      }}
    >
      {label}: Login
    </button>
  );
}

function formatElapsed(date: Date): string {
  const sec = Math.round((Date.now() - date.getTime()) / 1000);
  if (sec < 60) return `${sec}s`;
  const min = Math.round(sec / 60);
  if (min < 60) return `${min}m`;
  return `${Math.round(min / 60)}h`;
}
