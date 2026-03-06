import { useEffect, useRef } from 'react';
import type { LogEntry } from '../lib/types';

interface Props {
  log: LogEntry[];
}

export function ActionLog({ log }: Props) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (ref.current) ref.current.scrollTop = ref.current.scrollHeight;
  }, [log.length]);

  return (
    <div className="log-panel" ref={ref}>
      <div className="log-title">Action Log</div>
      {log.map((entry, i) => (
        <div
          key={i}
          className={
            entry.isStreet
              ? 'log-entry log-street'
              : i === log.length - 1
                ? 'log-entry current'
                : 'log-entry'
          }
        >
          {entry.text}
        </div>
      ))}
    </div>
  );
}
