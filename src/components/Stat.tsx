import { useCountUp } from '../hooks/useCountUp';

interface StatProps {
  end: number;
  suffix?: string;
  label: string;
  /** Bar length relative to the largest stat (0–1). */
  share?: number;
}

/** One row of an "About This Computer" usage chart: label, bar, count. */
export function Stat({ end, suffix = '', label, share = 1 }: StatProps) {
  const { value, ref } = useCountUp(end);
  return (
    <div className="grid grid-cols-[5.5rem_1fr_3rem] items-center gap-3 sm:grid-cols-[6.5rem_1fr_3.5rem]">
      <span className="pixel text-[0.95rem] font-semibold">{label}</span>
      <span className="meter" aria-hidden>
        <span style={{ width: `${Math.round(share * 100)}%` }} />
      </span>
      <span className="pixel text-right text-[1.05rem] font-bold tabular-nums">
        <span ref={ref}>{value}</span>
        {suffix}
      </span>
    </div>
  );
}
