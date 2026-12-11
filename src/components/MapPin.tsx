import { type KeyboardEvent } from 'react';
import { type Branch } from '../data/branches';
import { branchMapCoords } from '../data/indiaMap.generated';

interface MapPinProps {
  branch: Branch;
  isSelected: boolean;
  onSelect: (branch: Branch) => void;
  onHover?: (branch: Branch | null) => void;
}

const SHORT_LABELS: Record<string, string> = {
  kolkata: 'Kolkata (HQ)',
  mumbai: 'Mumbai',
  ahmedabad: 'Ahmedabad',
  chennai: 'Chennai',
  manesar: 'Manesar',
  bangalore: 'Bangalore',
  ludhiana: 'Ludhiana',
};

function getLabelPlacement(side: Branch['labelSide']) {
  switch (side) {
    case 'left':
      return { dx: -14, dy: 4, anchor: 'end' as const };
    case 'top':
      return { dx: 0, dy: -16, anchor: 'middle' as const };
    case 'bottom':
      return { dx: 0, dy: 21, anchor: 'middle' as const };
    case 'right':
    default:
      return { dx: 14, dy: 4, anchor: 'start' as const };
  }
}

export function MapPin({ branch, isSelected, onSelect, onHover }: MapPinProps) {
  const coords = branchMapCoords[branch.id];
  if (!coords) return null;

  const { x, y } = coords;
  const isHQ = Boolean(branch.isHeadOffice);
  const labelText = SHORT_LABELS[branch.id] ?? branch.city;
  const { dx, dy, anchor } = getLabelPlacement(branch.labelSide);

  const handleKeyDown = (e: KeyboardEvent<SVGGElement>) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      onSelect(branch);
    }
  };

  return (
    <g
      transform={`translate(${x}, ${y})`}
      role="button"
      tabIndex={0}
      aria-label={`Select ${branch.city} branch`}
      aria-pressed={isSelected}
      onClick={() => onSelect(branch)}
      onKeyDown={handleKeyDown}
      onMouseEnter={() => onHover?.(branch)}
      onMouseLeave={() => onHover?.(null)}
      onFocus={() => onSelect(branch)}
      className="group cursor-pointer outline-none"
    >
      {/* Large invisible hit target for easy hover, click, and touch */}
      <circle r={18} fill="transparent" />

      {/* Focus ring */}
      <circle
        r={isHQ ? 14 : 11}
        fill="none"
        stroke="#fbbf24"
        strokeWidth={1.6}
        strokeDasharray="3 2"
        className="opacity-0 transition-opacity duration-150 group-focus-visible:opacity-100"
      />

      {/* HQ expanding pulse ring (transform + opacity only) */}
      {isHQ && (
        <circle
          r={8}
          fill="#f59e0b"
          fillOpacity={0.35}
          stroke="#f59e0b"
          strokeWidth={1.2}
          className="map-hq-pulse loop-anim pointer-events-none"
        />
      )}

      {/* Pin body scaled purely with transform on selection/hover */}
      <g
        style={{ transformBox: 'fill-box', transformOrigin: 'center' }}
        className={`transition-transform duration-200 ease-out ${
          isSelected ? 'scale-125' : 'scale-100 group-hover:scale-[1.15]'
        }`}
      >
        {isHQ ? (
          <>
            <circle
              r={8.5}
              fill="#f59e0b"
              stroke="#071124"
              strokeWidth={2}
            />
            <circle r={3} fill="#ffffff" />
          </>
        ) : (
          <>
            <circle
              r={6.2}
              fill="#ffffff"
              stroke={isSelected ? '#fbbf24' : '#f59e0b'}
              strokeWidth={isSelected ? 2.6 : 2}
            />
            <circle
              r={2.1}
              fill={isSelected ? '#b45309' : '#0f2744'}
            />
          </>
        )}
      </g>

      {/* City Label */}
      <text
        x={dx}
        y={dy}
        textAnchor={anchor}
        style={{ textShadow: '0 1px 4px rgba(2, 6, 23, 0.95), 0 0 2px rgba(2, 6, 23, 0.95)' }}
        className={`pointer-events-none select-none font-sans tracking-tight transition-colors duration-150 ${
          isHQ
            ? 'fill-amber-300 text-[13px] font-bold'
            : isSelected
              ? 'fill-white text-[12.5px] font-semibold'
              : 'fill-slate-100 text-[12px] font-medium group-hover:fill-amber-200'
        }`}
      >
        {labelText}
      </text>
    </g>
  );
}
