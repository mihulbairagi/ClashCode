const STATUS_STYLES = {
  Queued: { color: 'var(--text-muted)', bg: 'var(--panel-raised)', label: 'Queued' },
  Judging: { color: 'var(--accent)', bg: 'var(--accent-soft)', label: 'Judging', pulse: true },
  Accepted: { color: 'var(--success)', bg: 'var(--success-soft)', label: 'Accepted' },
  'Wrong Answer': { color: 'var(--error)', bg: 'var(--error-soft)', label: 'Wrong Answer' },
  'Time Limit Exceeded': { color: 'var(--warning)', bg: 'var(--warning-soft)', label: 'Time Limit Exceeded' },
  'Runtime Error': { color: 'var(--error)', bg: 'var(--error-soft)', label: 'Runtime Error' },
  'Compilation Error': { color: 'var(--error)', bg: 'var(--error-soft)', label: 'Compilation Error' },
}

export default function VerdictPill({ status }) {
  const style = STATUS_STYLES[status] || STATUS_STYLES.Queued

  return (
    <span className="verdict-pill" style={{ color: style.color, background: style.bg }}>
      <span className={`dot ${style.pulse ? 'pulse' : ''}`} style={{ background: style.color }} />
      {style.label}

      <style>{`
        .verdict-pill {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          font-family: var(--font-mono);
          font-size: 13px;
          font-weight: 600;
          padding: 6px 14px;
          border-radius: 999px;
        }
        .dot {
          width: 8px;
          height: 8px;
          border-radius: 50%;
        }
        .dot.pulse {
          animation: dot-pulse 1s ease-in-out infinite;
        }
        @keyframes dot-pulse {
          0%, 100% { opacity: 1; transform: scale(1); }
          50% { opacity: 0.4; transform: scale(1.3); }
        }
      `}</style>
    </span>
  )
}
