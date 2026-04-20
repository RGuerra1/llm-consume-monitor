interface Props {
  percentage: number;
  color: string;
  warningThreshold?: number;
}

export function UsageBar({ percentage, color, warningThreshold = 80 }: Props) {
  const capped = Math.min(100, Math.max(0, percentage));
  const isWarning = capped >= warningThreshold;
  const isHigh = capped >= 90;

  const barColor = isHigh ? '#e74c3c' : isWarning ? '#f39c12' : color;

  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
      <div
        style={{
          flex: 1,
          height: '8px',
          background: '#2a2a2a',
          borderRadius: '4px',
          overflow: 'hidden',
        }}
      >
        <div
          style={{
            width: `${capped}%`,
            height: '100%',
            background: barColor,
            borderRadius: '4px',
            transition: 'width 0.4s ease',
          }}
        />
      </div>
      <span style={{ fontSize: '12px', color: barColor, minWidth: '34px', textAlign: 'right' }}>
        {capped}%
      </span>
    </div>
  );
}
