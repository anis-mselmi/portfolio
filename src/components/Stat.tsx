import { useRef } from 'react';
import { useCountUp } from '../hooks/useCountUp';
import { keyDown, keyUp } from '../lib/keyclick';

interface StatProps {
  end: number;
  suffix?: string;
  label: string;
}

/**
 * A beige Mac keyboard key: the count is the main legend, the label the small one.
 * Pressing it plays a mechanical click; letting go plays the lighter return tick.
 */
export function Stat({ end, suffix = '', label }: StatProps) {
  const { value, ref } = useCountUp(end);
  const held = useRef(false);

  const release = () => {
    if (!held.current) return;
    held.current = false;
    keyUp();
  };

  return (
    <div
      className="keycap"
      onPointerDown={() => {
        held.current = true;
        keyDown();
      }}
      onPointerUp={release}
      onPointerLeave={release}
      onPointerCancel={release}
    >
      <div className="keycap-face">
        <span className="keycap-main">
          <span ref={ref}>{value}</span>
          {suffix}
        </span>
        <span className="keycap-sub">{label}</span>
      </div>
    </div>
  );
}
