import { useEffect, useState } from 'react';
import {
  Building2,
  ChevronRight,
  ChevronUp,
  Grid3X3,
  Heart,
  Layers,
  SlidersHorizontal,
  SquareStack,
} from 'lucide-react';
import type { Floor, MallUnit, UnitStatus, ViewerMode } from '../types';

export const statusClasses: Record<
  UnitStatus,
  { chip: string; fill: string; soft: string; label: string; hex: string }
> = {
  available: {
    chip: 'bg-[#54df39] text-black',
    fill: '#54df39',
    soft: 'bg-[#54df39]/20 text-[#237416]',
    label: 'available',
    hex: '#54df39',
  },
  sold: {
    chip: 'bg-[#ff4b12] text-white',
    fill: '#ff4b12',
    soft: 'bg-[#ff4b12]/15 text-[#b8320b]',
    label: 'sold',
    hex: '#ff4b12',
  },
  reserved: {
    chip: 'bg-[#e6f500] text-black',
    fill: '#e6f500',
    soft: 'bg-[#e6f500]/35 text-[#707800]',
    label: 'reserved',
    hex: '#d9eb00',
  },
};

const tabs: Array<{ id: ViewerMode; label: string; icon: typeof Building2 }> = [
  { id: '3d', label: '3D View', icon: Building2 },
  { id: 'unit-types', label: 'Unit types', icon: SquareStack },
  { id: 'floor', label: 'Floor', icon: Layers },
  { id: '2d', label: '2D view', icon: Grid3X3 },
];

interface TopModeTabsProps {
  mode: ViewerMode;
  onModeChange: (mode: ViewerMode) => void;
}

export function TopModeTabs({ mode, onModeChange }: TopModeTabsProps) {
  return (
    <nav className='fixed right-6 top-8 z-40 flex overflow-hidden rounded-md border border-gray-200 bg-white shadow-sm max-sm:left-3 max-sm:right-3'>
      {tabs.map((tab) => {
        const Icon = tab.icon;
        const active = mode === tab.id;
        return (
          <button
            key={tab.id}
            type='button'
            onClick={() => onModeChange(tab.id)}
            aria-pressed={active}
            className={`flex min-h-12 items-center gap-2 border-r border-gray-200 px-5 text-sm font-semibold transition-colors last:border-r-0 max-sm:flex-1 max-sm:justify-center max-sm:px-2 ${
              active
                ? 'bg-neutral-900 text-white'
                : 'bg-white text-neutral-700 hover:bg-neutral-50'
            }`}
          >
            <Icon size={19} strokeWidth={active ? 2.4 : 2} />
            <span className='max-[430px]:hidden'>{tab.label}</span>
          </button>
        );
      })}
    </nav>
  );
}

interface FilterRailProps {
  open: boolean;
  onToggle: () => void;
  type: string;
  search: string;
  onlyAvailable: boolean;
  matchCount: number;
  minArea: number;
  maxArea: number;
  areaFrom: number;
  areaTo: number;
  onTypeChange: (value: string) => void;
  onSearchChange: (value: string) => void;
  onOnlyAvailableChange: (value: boolean) => void;
  onAreaApply: (from: number, to: number) => void;
  onAreaClear: () => void;
  onReset: () => void;
}

export function FilterRail({
  open,
  onToggle,
  type,
  search,
  onlyAvailable,
  matchCount,
  minArea,
  maxArea,
  areaFrom,
  areaTo,
  onTypeChange,
  onSearchChange,
  onOnlyAvailableChange,
  onAreaApply,
  onAreaClear,
  onReset,
}: FilterRailProps) {
  const [draftFrom, setDraftFrom] = useState(areaFrom);
  const [draftTo, setDraftTo] = useState(areaTo);

  useEffect(() => {
    setDraftFrom(areaFrom);
    setDraftTo(areaTo);
  }, [areaFrom, areaTo]);

  const normalizedFrom = Math.max(minArea, Math.min(draftFrom, draftTo));
  const normalizedTo = Math.min(maxArea, Math.max(draftFrom, draftTo));

  return (
    <aside
      className={`fixed left-8 top-1/2 z-30 -translate-y-1/2 rounded-md border border-gray-200 bg-white shadow-sm transition-all max-md:left-3 ${
        open ? 'w-72 p-4' : 'w-12'
      }`}
    >
      <button
        type='button'
        onClick={onToggle}
        aria-label={open ? 'Hide filters' : 'Show filters'}
        className={`flex items-center justify-center gap-2 ${open ? 'mb-4 w-full justify-between' : 'h-36 w-12 flex-col justify-between py-4'}`}
      >
        {open ? (
          <>
            <span className='font-medium text-neutral-800'>{matchCount} matching units</span>
            <SlidersHorizontal size={20} />
          </>
        ) : (
          <>
            <ChevronRight size={18} className='text-neutral-700' />
            <span className='rotate-[-90deg] whitespace-nowrap font-medium text-neutral-800'>
              Show filter
            </span>
            <SlidersHorizontal size={18} className='text-neutral-700' />
          </>
        )}
      </button>

      {open && (
        <div className='space-y-3'>
          <label className='block text-xs font-semibold uppercase text-neutral-500'>
            Search unit
            <input
              value={search}
              onChange={(event) => onSearchChange(event.target.value)}
              placeholder='GR-03'
              className='mt-1 w-full rounded-md border border-gray-200 px-3 py-2 text-sm normal-case text-neutral-900 outline-none focus:border-neutral-900'
            />
          </label>

          <label className='block text-xs font-semibold uppercase text-neutral-500'>
            Unit type
            <select
              value={type}
              onChange={(event) => onTypeChange(event.target.value)}
              className='mt-1 w-full rounded-md border border-gray-200 bg-white px-3 py-2 text-sm normal-case text-neutral-900 outline-none focus:border-neutral-900'
            >
              <option value='all'>All types</option>
              <option value='Commercial'>Commercial</option>
              <option value='Retail'>Retail</option>
              <option value='F&B'>F&B</option>
              <option value='Clinic'>Clinic</option>
              <option value='Medical'>Medical</option>
              <option value='Office'>Office</option>
              <option value='Kiosk'>Kiosk</option>
            </select>
          </label>

          <div className='overflow-hidden rounded-md border border-gray-200'>
            <div className='flex items-center justify-between border-b border-gray-200 px-4 py-3 text-sm font-medium text-neutral-800'>
              <span>Total Area, m²</span>
              <ChevronUp size={16} />
            </div>
            <div className='space-y-4 px-4 py-4'>
              <p className='text-sm text-neutral-700'>Total Area, m²</p>
              <div className='relative px-1'>
                <div className='absolute left-1 right-1 top-1/2 h-1 -translate-y-1/2 rounded-full bg-neutral-900' />
                <input
                  type='range'
                  min={minArea}
                  max={maxArea}
                  step='1'
                  value={normalizedFrom}
                  onChange={(event) => setDraftFrom(Number(event.target.value))}
                  className='filter-range-thumb pointer-events-auto absolute left-0 top-1/2 h-6 w-full -translate-y-1/2 appearance-none bg-transparent'
                />
                <input
                  type='range'
                  min={minArea}
                  max={maxArea}
                  step='1'
                  value={normalizedTo}
                  onChange={(event) => setDraftTo(Number(event.target.value))}
                  className='filter-range-thumb pointer-events-auto relative h-6 w-full appearance-none bg-transparent'
                />
              </div>
              <div className='grid grid-cols-2 gap-3'>
                <label className='text-sm text-neutral-600'>
                  from:
                  <input
                    type='number'
                    min={minArea}
                    max={maxArea}
                    value={draftFrom}
                    onChange={(event) => setDraftFrom(Number(event.target.value))}
                    className='mt-1 w-full rounded-md border border-gray-200 px-3 py-2 text-sm text-neutral-900 outline-none focus:border-neutral-900'
                  />
                </label>
                <label className='text-sm text-neutral-600'>
                  to:
                  <input
                    type='number'
                    min={minArea}
                    max={maxArea}
                    value={draftTo}
                    onChange={(event) => setDraftTo(Number(event.target.value))}
                    className='mt-1 w-full rounded-md border border-gray-200 px-3 py-2 text-sm text-neutral-900 outline-none focus:border-neutral-900'
                  />
                </label>
              </div>
              <button
                type='button'
                onClick={() => {
                  setDraftFrom(minArea);
                  setDraftTo(maxArea);
                  onAreaClear();
                }}
                className='w-full text-sm text-neutral-700'
              >
                clear
              </button>
              <button
                type='button'
                onClick={() => onAreaApply(normalizedFrom, normalizedTo)}
                className='w-full rounded-2xl bg-neutral-900 px-3 py-3 text-sm font-semibold text-white'
              >
                apply
              </button>
            </div>
          </div>

          <label className='flex cursor-pointer items-center justify-between rounded-md border border-gray-200 px-3 py-2 text-sm text-neutral-800'>
            Available only
            <input
              type='checkbox'
              checked={onlyAvailable}
              onChange={(event) => onOnlyAvailableChange(event.target.checked)}
              className='h-4 w-4 accent-neutral-900'
            />
          </label>

          <button
            type='button'
            onClick={onReset}
            className='w-full rounded-md bg-neutral-900 px-3 py-2 text-sm font-semibold text-white'
          >
            Reset filters
          </button>
        </div>
      )}
    </aside>
  );
}

export function StatusLegend() {
  return (
    <div className='flex flex-wrap items-center justify-center gap-4 text-xs text-neutral-700'>
      {(['available', 'sold', 'reserved'] as UnitStatus[]).map((status) => (
        <span key={status} className='flex items-center gap-2'>
          <span
            className='h-5 w-5 rounded'
            style={{ backgroundColor: statusClasses[status].fill }}
          />
          {statusClasses[status].label}
        </span>
      ))}
    </div>
  );
}

interface FloorStackProps {
  floors: Floor[];
  selectedFloor: string;
  onSelect: (floorId: string) => void;
}

export function FloorStack({ floors, selectedFloor, onSelect }: FloorStackProps) {
  return (
    <div className='fixed right-8 top-[27%] z-30 overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm max-md:right-3'>
      <button className='block h-8 w-12 border-b border-gray-200 text-xs text-neutral-500'>
        ^
      </button>
      {[...floors].reverse().map((floor) => {
        const active = floor.id === selectedFloor;
        return (
          <button
            key={floor.id}
            type='button'
            onClick={() => onSelect(floor.id)}
            aria-pressed={active}
            className={`block h-9 w-12 border-b border-gray-200 text-sm font-semibold transition-colors ${
              active
                ? 'bg-neutral-900 text-white'
                : 'bg-white text-neutral-800 hover:bg-neutral-50'
            }`}
            title={floor.name}
          >
            {floor.shortName}
          </button>
        );
      })}
      <button className='block h-8 w-12 text-xs text-neutral-500'>v</button>
    </div>
  );
}

interface PlanThumbnailProps {
  unit: MallUnit;
  className?: string;
  selected?: boolean;
}

export function PlanThumbnail({ unit, className = '', selected = false }: PlanThumbnailProps) {
  return (
    <svg
      viewBox='0 0 140 210'
      className={className}
      aria-label={`${unit.code} generated unit plan`}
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
        {unit.typologyName}
      </text>
      <text x='70' y='117' textAnchor='middle' fontSize='7' fill='#333'>
        {unit.capacityLabel}
      </text>
      <rect x='13' y='8' width='13' height='22' fill='#91a3a8' />
      <rect x='114' y='8' width='13' height='22' fill='#91a3a8' />
      <rect x='13' y='180' width='13' height='22' fill='#91a3a8' />
      <rect x='114' y='180' width='13' height='22' fill='#91a3a8' />
      {selected && <rect x='16' y='4' width='108' height='202' fill='none' stroke='#222' strokeWidth='3' />}
    </svg>
  );
}

export function SiteMiniPlan({ unit }: { unit?: MallUnit | null }) {
  return (
    <svg viewBox='0 0 240 78' className='h-20 w-72 max-w-full' role='img' aria-label='Mini site plan'>
      <path d='M5 54 H122 V43 H155 V32 H179 V7 H210 V54 H235' fill='none' stroke='#d2d2d2' />
      <rect x='30' y='52' width='136' height='10' fill='#dfdfdf' stroke='#aaa' />
      <rect x='65' y='52' width='42' height='10' fill='#bfbfbf' />
      <text x='88' y='60' textAnchor='middle' fontSize='6' fill='#333'>Once Mall</text>
      <text x='109' y='74' textAnchor='middle' fontSize='7' fill='#444'>New Cairo</text>
      {unit && (
        <circle
          cx={20 + unit.sitePlanPos.x * 1.8}
          cy={10 + unit.sitePlanPos.y * 0.62}
          r='4'
          fill={statusClasses[unit.status].fill}
          stroke='#333'
        />
      )}
    </svg>
  );
}

export function FavoriteButton({
  active,
  onClick,
  label,
}: {
  active: boolean;
  onClick: () => void;
  label: string;
}) {
  return (
    <button
      type='button'
      onClick={onClick}
      aria-label={label}
      aria-pressed={active}
      className={`grid h-11 w-11 place-items-center rounded-full transition-colors ${
        active ? 'bg-neutral-900 text-white' : 'bg-neutral-100 text-neutral-600 hover:bg-neutral-200'
      }`}
    >
      <Heart size={20} fill={active ? 'currentColor' : 'none'} />
    </button>
  );
}
