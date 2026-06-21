import { BedDouble, Building2, Heart, X } from 'lucide-react';
import { useRef, useState } from 'react';
import type { Floor, MallUnit } from '../types';
import { FloorStack, statusClasses } from './ViewerPrimitives';

interface Props {
  floors: Floor[];
  selectedFloor: string;
  units: MallUnit[];
  selectedUnit: MallUnit | null;
  hoveredUnit: MallUnit | null;
  favoriteIds: string[];
  onFloorChange: (floorId: string) => void;
  onHoverUnit: (unit: MallUnit | null) => void;
  onSelectUnit: (unit: MallUnit) => void;
  onOpenUnit: (unit: MallUnit) => void;
  onToggleFavorite: (id: string) => void;
}

function popupPosition(anchorRect: DOMRect | null) {
  const popupWidth = 246;
  const popupHeight = 306;
  const gap = 14;
  const minInset = 20;
  const viewportWidth = window.innerWidth;
  const viewportHeight = window.innerHeight;
  if (!anchorRect) {
    return { left: minInset, top: minInset };
  }
  const unitLeft = anchorRect.left;
  const unitRight = anchorRect.right;
  const unitTop = anchorRect.top;
  const unitBottom = anchorRect.bottom;

  const rightCandidate = unitRight + gap;
  const leftCandidate = unitLeft - popupWidth - gap;
  const belowCandidate = unitBottom + gap;
  const aboveCandidate = unitTop - popupHeight - gap;

  let left =
    rightCandidate + popupWidth <= viewportWidth - minInset
      ? rightCandidate
      : leftCandidate >= minInset
        ? leftCandidate
        : unitLeft + (unitRight - unitLeft) / 2 - popupWidth / 2;

  let top =
    belowCandidate + popupHeight <= viewportHeight - minInset
      ? belowCandidate
      : aboveCandidate >= minInset
        ? aboveCandidate
        : viewportHeight - popupHeight - minInset;

  left = Math.min(Math.max(left, minInset), viewportWidth - popupWidth - minInset);
  top = Math.min(Math.max(top, minInset), viewportHeight - popupHeight - minInset);

  return { left, top };
}

export default function FloorView({
  floors,
  selectedFloor,
  units,
  selectedUnit,
  hoveredUnit,
  favoriteIds,
  onFloorChange,
  onHoverUnit,
  onSelectUnit,
  onOpenUnit,
  onToggleFavorite,
}: Props) {
  const [showUnitColors, setShowUnitColors] = useState(false);
  const [hoveredAnchorRect, setHoveredAnchorRect] = useState<DOMRect | null>(null);
  const closeTimerRef = useRef<number | null>(null);
  const previewUnit = hoveredUnit;
  const highlightedUnit = hoveredUnit ?? selectedUnit;

  const cancelClose = () => {
    if (closeTimerRef.current !== null) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
  };

  const scheduleClose = () => {
    cancelClose();
    closeTimerRef.current = window.setTimeout(() => {
      setHoveredAnchorRect(null);
      onHoverUnit(null);
      closeTimerRef.current = null;
    }, 140);
  };

  return (
    <main className='relative min-h-screen overflow-hidden bg-white px-20 pt-24 max-md:px-4'>
      <FloorStack floors={floors} selectedFloor={selectedFloor} onSelect={onFloorChange} />

      <div className='flex min-h-[calc(100vh-7rem)] items-center justify-center'>
        <div className='relative w-full max-w-[1500px] pb-10'>
          <div className='overflow-x-auto overflow-y-hidden'>
            <div className='min-w-[1120px]'>
            <svg
              viewBox='0 0 1120 560'
              className='h-[56vh] min-h-[370px] w-full'
              role='img'
              aria-label='Generated interactive mall floor plan'
            >
              <rect x='52' y='217' width='1016' height='86' fill='#efefef' stroke='#bcc6c9' />
              <rect x='500' y='185' width='105' height='150' fill='#e2e2e2' stroke='#8da0a4' />
              <rect x='530' y='206' width='44' height='44' fill='#fff' stroke='#8da0a4' />
              <rect x='530' y='266' width='44' height='44' fill='#fff' stroke='#8da0a4' />
              <text x='552' y='360' textAnchor='middle' fontSize='12' fill='#68777b'>
                Atrium
              </text>
              <line x1='74' y1='260' x2='1046' y2='260' stroke='#c9d0d2' strokeDasharray='8 7' />

              {units.map((unit) => {
                const active = highlightedUnit?.id === unit.id;
                const selected = selectedUnit?.id === unit.id;
                const shape = unit.planShape;
                const fill = showUnitColors
                  ? statusClasses[unit.status].fill
                  : active
                    ? statusClasses[unit.status].fill
                    : '#f7f7f7';
                const fillOpacity = showUnitColors ? 0.82 : active ? 0.55 : 1;

                return (
                  <g
                    key={unit.id}
                    role='button'
                    tabIndex={0}
                    aria-label={`${unit.code}, ${unit.area} square meters, ${unit.status}`}
                    onClick={() => onSelectUnit(unit)}
                    onMouseEnter={(event) => {
                      cancelClose();
                      setHoveredAnchorRect(event.currentTarget.getBoundingClientRect());
                      onHoverUnit(unit);
                    }}
                    onMouseLeave={scheduleClose}
                    onKeyDown={(event) => {
                      if (event.key === 'Enter' || event.key === ' ') {
                        event.preventDefault();
                        onSelectUnit(unit);
                      }
                    }}
                    className='cursor-pointer outline-none'
                  >
                    <rect
                      x={shape.x}
                      y={shape.y}
                      width={shape.w}
                      height={shape.h}
                      rx='1'
                      fill={fill}
                      fillOpacity={fillOpacity}
                      stroke={selected ? '#111' : '#9aa9ad'}
                      strokeWidth={selected ? 4 : 1.5}
                    />
                    <rect
                      x={shape.x + 4}
                      y={shape.y + 8}
                      width={Math.max(15, shape.w - 8)}
                      height='12'
                      fill={showUnitColors ? 'rgba(255,255,255,0.55)' : '#ececec'}
                      stroke={showUnitColors ? 'rgba(255,255,255,0.6)' : '#d1d1d1'}
                    />
                    <text
                      x={shape.x + shape.w / 2}
                      y={shape.y + shape.h / 2 + 4}
                      textAnchor='middle'
                      fontSize='11'
                      fill={showUnitColors ? '#111' : '#333'}
                      fontWeight='700'
                    >
                      {unit.code.replace('-', '')}
                    </text>
                  </g>
                );
              })}
            </svg>
            </div>
          </div>

          {previewUnit && (
            <div
              className='pointer-events-none fixed inset-0 z-20 hidden md:block'
              aria-hidden='true'
            >
              <div
                className='pointer-events-auto fixed w-[246px] rounded-xl bg-white p-4 shadow-2xl ring-1 ring-black/10'
                style={popupPosition(hoveredAnchorRect)}
                onMouseEnter={cancelClose}
                onMouseLeave={scheduleClose}
              >
                <button
                  type='button'
                  className='absolute left-3 top-3 z-10 rounded-full bg-white/90 p-1'
                  onClick={() => {
                    cancelClose();
                    setHoveredAnchorRect(null);
                    onHoverUnit(null);
                  }}
                  aria-label='Close unit preview'
                >
                  <X size={16} />
                </button>
                <button
                  type='button'
                  onClick={() => onToggleFavorite(previewUnit.id)}
                  aria-label='Toggle favorite'
                  className='absolute right-3 top-3 z-10 grid h-9 w-9 place-items-center rounded-full bg-neutral-400 text-white'
                >
                  <Heart
                    size={19}
                    fill={favoriteIds.includes(previewUnit.id) ? 'currentColor' : 'none'}
                  />
                </button>
                <div className='grid h-40 place-items-center rounded-t-lg bg-white'>
                  <svg
                    viewBox='0 0 140 210'
                    className='h-32 w-24'
                    aria-label={`${previewUnit.code} generated unit plan`}
                    role='img'
                  >
                    <rect x='20' y='8' width='100' height='194' fill='#f7f7f7' stroke='#90a0a4' strokeWidth='3' />
                    <rect x='25' y='18' width='90' height='78' fill='#eee9eb' stroke='#c8c8c8' />
                    <rect x='25' y='96' width='48' height='58' fill='#fff' stroke='#8da0a4' strokeWidth='2' />
                    <rect x='73' y='96' width='42' height='58' fill='#f4f4f4' stroke='#8da0a4' strokeWidth='2' />
                    <rect x='25' y='154' width='90' height='42' fill='#eee9eb' stroke='#c8c8c8' />
                    <path d='M73 154 Q73 131 96 131' fill='none' stroke='#777' strokeWidth='1.5' />
                    <rect x='92' y='28' width='16' height='30' fill='white' stroke='#bbb' />
                    <rect x='31' y='31' width='28' height='20' fill='white' stroke='#bbb' />
                    <rect x='82' y='162' width='22' height='18' fill='white' stroke='#bbb' />
                    <text x='70' y='82' textAnchor='middle' fontSize='8' fill='#333'>
                      {previewUnit.typologyName}
                    </text>
                    <text x='70' y='117' textAnchor='middle' fontSize='7' fill='#333'>
                      {previewUnit.capacityLabel}
                    </text>
                    <rect x='13' y='8' width='13' height='22' fill='#91a3a8' />
                    <rect x='114' y='8' width='13' height='22' fill='#91a3a8' />
                    <rect x='13' y='180' width='13' height='22' fill='#91a3a8' />
                    <rect x='114' y='180' width='13' height='22' fill='#91a3a8' />
                  </svg>
                </div>
                <div className='space-y-3'>
                  <div className='flex gap-1'>
                    <span className='rounded bg-neutral-500 px-2 py-1 text-xs font-semibold text-white'>
                      Unit {previewUnit.code}
                    </span>
                    <span className='rounded bg-neutral-500 px-2 py-1 text-xs font-semibold text-white'>
                      {previewUnit.floorLabel}
                    </span>
                  </div>
                  <div className='flex items-center justify-between text-sm text-neutral-700'>
                    <span className='flex items-center gap-1'>
                      <Building2 size={20} strokeWidth={1.5} />
                      {previewUnit.area.toLocaleString()} sq. m
                    </span>
                    <span className='flex items-center gap-1'>
                      <BedDouble size={20} strokeWidth={1.5} />
                      {previewUnit.capacityLabel}
                    </span>
                  </div>
                  <button
                    type='button'
                    onClick={() => onOpenUnit(previewUnit)}
                    className='w-full rounded-md bg-neutral-900 py-3 text-sm font-bold text-white'
                  >
                    MORE INFO
                  </button>
                </div>
              </div>
            </div>
          )}

        </div>
      </div>

      <div className='fixed bottom-6 right-8 z-20 flex items-center gap-3 rounded-md border border-gray-200 bg-white p-4 shadow-sm max-md:right-4'>
        <button
          type='button'
          onClick={() => setShowUnitColors((value) => !value)}
          aria-pressed={showUnitColors}
          aria-label='Toggle unit status colors'
          className='flex items-center gap-3'
        >
          <span
            className={`relative block h-8 w-14 rounded-full transition-colors ${
              showUnitColors ? 'bg-neutral-900' : 'bg-neutral-300'
            }`}
          >
            <span
              className={`absolute top-1 h-6 w-6 rounded-full bg-white transition-transform ${
                showUnitColors ? 'translate-x-7' : 'translate-x-1'
              }`}
            />
          </span>
          <span className='flex items-center gap-1'>
            <span className='h-4 w-4 bg-[#54df39]' />
            <span className='h-4 w-4 bg-[#ff4b12]' />
            <span className='h-4 w-4 bg-[#e6f500]' />
          </span>
        </button>
      </div>
    </main>
  );
}
