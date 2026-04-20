interface Props {
  onRefresh: () => void;
  onSettingsToggle: () => void;
}

export function Header({ onRefresh, onSettingsToggle }: Props) {
  return (
    <div
      style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: '10px 16px',
        borderBottom: '1px solid #2a2a2a',
      }}
    >
      <span style={{ fontSize: '13px', fontWeight: 700, color: '#e0e0e0', letterSpacing: '0.02em' }}>
        Usage Monitor
      </span>
      <div style={{ display: 'flex', gap: '8px' }}>
        <IconButton onClick={onRefresh} title="Refresh">⟳</IconButton>
        <IconButton onClick={onSettingsToggle} title="Settings">⚙</IconButton>
      </div>
    </div>
  );
}

function IconButton({ onClick, title, children }: {
  onClick: () => void;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <button
      onClick={onClick}
      title={title}
      style={{
        background: 'none',
        border: 'none',
        color: '#888',
        fontSize: '16px',
        cursor: 'pointer',
        padding: '2px 4px',
        borderRadius: '4px',
        lineHeight: 1,
      }}
      onMouseEnter={e => (e.currentTarget.style.color = '#e0e0e0')}
      onMouseLeave={e => (e.currentTarget.style.color = '#888')}
    >
      {children}
    </button>
  );
}
