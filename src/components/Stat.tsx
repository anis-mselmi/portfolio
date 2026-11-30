import { useCountUp } from '../hooks/useCountUp';

interface StatProps {
  end: number;
  suffix?: string;
  label: string;
}

/** A beige Mac keyboard key: the count is the main legend, the label the small one. */
export function Stat({ end, suffix = '', label }: StatProps) {
  const { value, ref } = useCountUp(end);
  return (
    <div className="keycap">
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
