import { OdometerNumber } from './OdometerNumber';

interface StatCounterProps {
  value: number;
  prefix?: string;
  suffix?: string;
  label: string;
  detail?: string;
  useGrouping?: boolean;
}

export function StatCounter({
  value,
  prefix = '',
  suffix = '',
  label,
  detail,
  useGrouping = true,
}: StatCounterProps) {
  return (
    <div className="rounded-2xl border border-white/10 bg-white/5 p-6 transition-colors hover:border-amber-500/40">
      <div className="font-heading text-3xl font-bold tracking-tight text-white sm:text-4xl">
        <OdometerNumber
          value={value}
          prefix={prefix}
          suffix={suffix}
          suffixClassName="text-amber-500"
          useGrouping={useGrouping}
        />
      </div>
      <div className="mt-2 text-sm font-semibold uppercase tracking-wider text-amber-400">
        {label}
      </div>
      {detail && <p className="mt-1 text-xs text-slate-300">{detail}</p>}
    </div>
  );
}
