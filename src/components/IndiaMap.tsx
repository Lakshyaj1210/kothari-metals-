import { Branch } from '../data/branches';
import { MapPin } from './MapPin';

interface IndiaMapProps {
  branches: Branch[];
  selectedId: string;
  onSelect: (branch: Branch) => void;
}

export function IndiaMap({ branches, selectedId, onSelect }: IndiaMapProps) {
  return (
    <div className="relative overflow-hidden rounded-3xl border border-white/10 bg-metallic-navy p-6 shadow-[var(--shadow-card)]">
      <div className="mb-4 flex items-center justify-between">
        <div>
          <span className="text-xs font-semibold uppercase tracking-widest text-amber-400">
            Pan-India Network
          </span>
          <h3 className="font-heading text-lg font-bold text-white">
            Head Office &amp; 6 Regional Branches
          </h3>
        </div>
        <span className="rounded-full border border-white/15 bg-white/5 px-3 py-1 text-xs text-slate-300">
          Hover or click a pin
        </span>
      </div>

      <svg
        viewBox="0 0 100 100"
        className="mx-auto h-auto w-full max-w-[440px]"
        role="img"
        aria-label="Interactive map of India showing Kothari Metals Limited branches"
      >
        {/* Subtle stylized India silhouette polygon */}
        <path
          d="M35 6 L43 9 L45 14 L51 17 L48 23 L57 27 L67 28 L77 25 L86 27 L89 32 L82 39 L74 37 L69 44 L71 51 L65 57 L58 61 L51 70 L48 80 L43 91 L38 94 L34 86 L31 74 L25 63 L21 53 L15 47 L13 41 L20 36 L25 27 L29 18 L31 11 Z"
          className="fill-navy-800/80 stroke-white/20"
          strokeWidth={0.6}
          strokeLinejoin="round"
        />

        {/* Subtle grid lines */}
        <line x1="10" y1="50" x2="90" y2="50" className="stroke-white/5" strokeWidth={0.3} />
        <line x1="50" y1="5" x2="50" y2="95" className="stroke-white/5" strokeWidth={0.3} />

        {/* Connection lines from Kolkata HQ */}
        {branches
          .filter((b) => !b.isHeadOffice)
          .map((b) => (
            <line
              key={`line-${b.id}`}
              x1={67}
              y1={49}
              x2={b.mapCoords.x}
              y2={b.mapCoords.y}
              className={`transition-all duration-300 ${
                selectedId === b.id ? 'stroke-amber-500/80' : 'stroke-white/15'
              }`}
              strokeWidth={selectedId === b.id ? 0.55 : 0.3}
              strokeDasharray="1.5 1.5"
            />
          ))}

        {branches.map((branch) => (
          <MapPin
            key={branch.id}
            branch={branch}
            active={selectedId === branch.id}
            onSelect={onSelect}
          />
        ))}
      </svg>
    </div>
  );
}
