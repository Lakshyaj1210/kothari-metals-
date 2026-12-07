import { Branch } from '../data/branches';

interface MapPinProps {
  branch: Branch;
  active: boolean;
  onSelect: (branch: Branch) => void;
}

export function MapPin({ branch, active, onSelect }: MapPinProps) {
  const { x, y } = branch.mapCoords;

  return (
    <g
      transform={`translate(${x}, ${y})`}
      onClick={() => onSelect(branch)}
      onMouseEnter={() => onSelect(branch)}
      role="button"
      tabIndex={0}
      aria-label={`Select ${branch.label}`}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onSelect(branch);
        }
      }}
      className="cursor-pointer outline-none"
    >
      {/* Pulsing ring */}
      <circle
        r={active ? 4.5 : 3.4}
        className={`${active ? 'fill-amber-500/35' : 'fill-amber-400/20'} animate-ping`}
        style={{ animationDuration: '2.4s' }}
      />
      {/* Pin dot */}
      <circle
        r={active ? 2.4 : 1.7}
        className={`transition-all duration-200 ${
          active ? 'fill-amber-500 stroke-white' : 'fill-white stroke-amber-500'
        }`}
        strokeWidth={0.7}
      />
      {/* City label */}
      <text
        x={3.2}
        y={1}
        className={`select-none font-heading text-[2.9px] font-semibold transition-colors ${
          active ? 'fill-amber-400' : 'fill-slate-200'
        }`}
      >
        {branch.city.replace(' (Taloja)', '').replace(' (Gurgaon)', '')}
      </text>
    </g>
  );
}
