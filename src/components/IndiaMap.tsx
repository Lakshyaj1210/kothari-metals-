import { type CSSProperties, useEffect, useMemo, useRef, useState } from 'react';
import { type Branch } from '../data/branches';
import { parsePhones } from '../lib/phone';
import {
  INDIA_MAP_VIEWBOX,
  branchMapCoords,
  indiaOutlinePath,
} from '../data/indiaMap.generated';
import { MapPin } from './MapPin';

interface IndiaMapProps {
  branches: Branch[];
  selectedId: string;
  onSelect: (branch: Branch) => void;
}

/**
 * Quadratic Bezier arc between two projected coordinates, curving ~18% northwards.
 */
function buildArcPath(
  from: { x: number; y: number },
  to: { x: number; y: number },
): string {
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  const len = Math.hypot(dx, dy);
  if (len < 1e-3) return `M ${from.x} ${from.y} L ${to.x} ${to.y}`;

  const mx = (from.x + to.x) * 0.5;
  const my = (from.y + to.y) * 0.5;

  // Choose unit perpendicular vector whose y component is <= 0 (northwards)
  let nx = -dy / len;
  let ny = dx / len;
  if (ny > 0) {
    nx = -nx;
    ny = -ny;
  }

  const offset = len * 0.18;
  const cx = mx + nx * offset;
  const cy = my + ny * offset;

  return `M ${from.x.toFixed(1)} ${from.y.toFixed(1)} Q ${cx.toFixed(1)} ${cy.toFixed(1)} ${to.x.toFixed(1)} ${to.y.toFixed(1)}`;
}

export function IndiaMap({ branches, selectedId, onSelect }: IndiaMapProps) {
  const [hoveredBranch, setHoveredBranch] = useState<Branch | null>(null);
  const [arcsDrawn, setArcsDrawn] = useState(false);
  const mapContainerRef = useRef<HTMLDivElement>(null);

  const previewBranch =
    hoveredBranch ?? branches.find((b) => b.id === selectedId) ?? branches[0];
  const hqBranch = branches.find((b) => b.isHeadOffice) ?? branches[0];
  const hqCoords = hqBranch ? branchMapCoords[hqBranch.id] : undefined;

  useEffect(() => {
    const el = mapContainerRef.current;
    if (!el) return;

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setArcsDrawn(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setArcsDrawn(true);
          observer.disconnect();
        }
      },
      { threshold: 0.2 },
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const routeArcs = useMemo(() => {
    if (!hqBranch || !hqCoords) return [];
    const arcs: { id: string; d: string; delayMs: number }[] = [];
    branches.forEach((branch) => {
      if (branch.id === hqBranch.id) return;
      const target = branchMapCoords[branch.id];
      if (!target) return;
      arcs.push({
        id: branch.id,
        d: buildArcPath(hqCoords, target),
        delayMs: arcs.length * 75,
      });
    });
    return arcs;
  }, [branches, hqBranch, hqCoords]);

  return (
    <div className="relative flex flex-col justify-between overflow-hidden rounded-2xl border border-navy-800/80 bg-gradient-to-br from-navy-950 via-navy-900 to-navy-950 p-5 text-white shadow-xl sm:p-7">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div>
          <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-amber-400">
            Pan-India Network
          </span>
          <h3 className="mt-1 font-serif text-xl font-bold text-white sm:text-2xl">
            Click or Hover a Branch Pin
          </h3>
        </div>
        <div className="flex items-center gap-4 text-xs text-slate-300">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-amber-400" />
            Head Office
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full border-2 border-amber-400 bg-white" />
            Branch
          </span>
        </div>
      </div>

      {/* Projected Natural Earth India Map */}
      <div
        ref={mapContainerRef}
        className="relative mx-auto w-full max-w-[460px] py-1"
        style={{ filter: 'drop-shadow(0 10px 26px rgba(2, 6, 23, 0.55))' }}
      >
        <svg
          viewBox={`0 0 ${INDIA_MAP_VIEWBOX.width} ${INDIA_MAP_VIEWBOX.height}`}
          className="block h-auto w-full overflow-visible"
          role="img"
          aria-label="Interactive map of Kothari Metals Limited branches across India"
        >
          <defs>
            <linearGradient id="indiaLandGrad" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#173258" />
              <stop offset="55%" stopColor="#122746" />
              <stop offset="100%" stopColor="#0d1e38" />
            </linearGradient>

            <pattern
              id="indiaHalftone"
              width="7"
              height="7"
              patternUnits="userSpaceOnUse"
            >
              <circle cx="2" cy="2" r="0.85" fill="#93c5fd" fillOpacity="0.14" />
            </pattern>
          </defs>

          {/* India Country Outline (base gradient + subtle halftone texture + non-scaling stroke) */}
          <path d={indiaOutlinePath} fill="url(#indiaLandGrad)" />
          <path d={indiaOutlinePath} fill="url(#indiaHalftone)" />
          <path
            d={indiaOutlinePath}
            fill="none"
            stroke="rgba(255, 255, 255, 0.35)"
            strokeWidth={1.2}
            vectorEffect="non-scaling-stroke"
            strokeLinejoin="round"
          />

          {/* Quadratic Bezier supply arcs from Kolkata HQ to regional branches */}
          <g className="pointer-events-none">
            {routeArcs.map((arc) => {
              const isSelectedArc = arc.id === previewBranch?.id;
              return (
                <path
                  key={arc.id}
                  d={arc.d}
                  pathLength={1}
                  fill="none"
                  data-drawn={arcsDrawn ? 'true' : 'false'}
                  style={{ '--arc-delay': `${arc.delayMs}ms` } as CSSProperties}
                  stroke={isSelectedArc ? '#fbbf24' : '#f59e0b'}
                  strokeOpacity={isSelectedArc ? 0.95 : 0.38}
                  strokeWidth={isSelectedArc ? 2.2 : 1.15}
                  strokeLinecap="round"
                  className="map-arc-animate transition-[stroke,stroke-opacity,stroke-width] duration-200"
                />
              );
            })}
          </g>

          {/* Branch Pins */}
          <g>
            {branches.map((branch) => (
              <MapPin
                key={branch.id}
                branch={branch}
                isSelected={branch.id === selectedId}
                onSelect={onSelect}
                onHover={setHoveredBranch}
              />
            ))}
          </g>
        </svg>

        <p className="mt-1 text-right text-[10px] tracking-wide text-slate-400">
          Map not to scale
        </p>
      </div>

      {/* Live Preview Pill */}
      {previewBranch && (
        <div className="mt-3 rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm backdrop-blur-sm">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-amber-400">
                {previewBranch.isHeadOffice ? 'Head Office' : 'Regional Branch'}
              </p>
              <p className="font-semibold text-white">
                {previewBranch.label} ({previewBranch.state})
              </p>
            </div>
            <div className="flex flex-wrap items-center justify-end gap-x-3 gap-y-1 text-xs text-slate-300">
              {previewBranch.phones.flatMap(parsePhones).map((phone) => (
                <a
                  key={`${phone.href}-${phone.label}`}
                  href={phone.href}
                  className="hover:text-amber-400"
                >
                  {phone.label}
                </a>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
