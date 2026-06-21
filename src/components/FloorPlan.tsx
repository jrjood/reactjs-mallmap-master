import { useState } from 'react';
import {
  ZoomIn,
  ZoomOut,
  Maximize,
  LayoutGrid,
  List,
  SearchX,
  Heart,
  GitCompare,
} from 'lucide-react';
import type { MallUnit } from '../types';

interface Props {
  units: MallUnit[];
  selectedUnit: MallUnit | null;
  onUnitClick: (id: string) => void;
  viewMode: 'plan' | 'list';
  setViewMode: (mode: 'plan' | 'list') => void;
  favoriteIds: string[];
  compareIds: string[];
  onToggleFavorite: (id: string) => void;
  onToggleCompare: (id: string) => void;
}

const STATUS_BADGE: Record<string, string> = {
  available: 'text-green-400',
  reserved: 'text-amber-400',
  sold: 'text-red-400',
};

export default function FloorPlan({
  units,
  selectedUnit,
  onUnitClick,
  viewMode,
  setViewMode,
  favoriteIds,
  compareIds,
  onToggleFavorite,
  onToggleCompare,
}: Props) {
  const [zoom, setZoom] = useState(1);

  const getStatusFill = (status: string, isSelected: boolean) => {
    if (isSelected) return 'fill-gold/30';
    if (status === 'available') return 'fill-green-500/20';
    if (status === 'reserved') return 'fill-amber-500/20';
    return 'fill-red-500/10';
  };
  const getStatusStroke = (status: string, isSelected: boolean) => {
    if (isSelected) return '#D4AF37';
    if (status === 'available') return '#22c55e';
    if (status === 'reserved') return '#f59e0b';
    return '#ef4444';
  };

  return (
    <div className='glass rounded-2xl p-6 h-[600px] flex flex-col'>
      <div className='flex justify-between items-center mb-4'>
        <h3 className='text-xl font-display text-gold'>Floor Plan Layout</h3>
        <div className='flex gap-2'>
          <button
            onClick={() => setViewMode('plan')}
            aria-label='View as plan'
            aria-pressed={viewMode === 'plan'}
            className={`p-2 rounded ${viewMode === 'plan' ? 'bg-gold/20' : 'glass'}`}
          >
            <LayoutGrid size={18} />
          </button>
          <button
            onClick={() => setViewMode('list')}
            aria-label='View as list'
            aria-pressed={viewMode === 'list'}
            className={`p-2 rounded ${viewMode === 'list' ? 'bg-gold/20' : 'glass'}`}
          >
            <List size={18} />
          </button>
        </div>
      </div>

      {units.length === 0 ? (
        /* Empty state */
        <div className='flex-1 flex flex-col items-center justify-center text-center'>
          <SearchX size={56} className='text-gray-700 mb-4' strokeWidth={1} />
          <p className='text-gray-400 font-medium mb-1'>No units match</p>
          <p className='text-gray-600 text-sm'>
            Try adjusting your filters to see more units.
          </p>
        </div>
      ) : viewMode === 'plan' ? (
        <div className='relative flex-1 overflow-hidden rounded-lg bg-dark/50 border border-white/5'>
          <div className='absolute top-4 right-4 z-10 flex gap-2'>
            <button
              onClick={() => setZoom((z) => Math.min(z + 0.2, 2))}
              aria-label='Zoom in'
              className='p-2 glass rounded'
            >
              <ZoomIn size={16} />
            </button>
            <button
              onClick={() => setZoom((z) => Math.max(z - 0.2, 0.5))}
              aria-label='Zoom out'
              className='p-2 glass rounded'
            >
              <ZoomOut size={16} />
            </button>
            <button
              onClick={() => setZoom(1)}
              aria-label='Reset view'
              className='p-2 glass rounded'
            >
              <Maximize size={16} />
            </button>
          </div>

          <div className='w-full h-full flex items-center justify-center overflow-hidden'>
            <svg
              viewBox='0 0 800 600'
              className='w-full h-full transition-transform duration-300'
              style={{ transform: `scale(${zoom})` }}
            >
              {/* ---- Common areas (not selectable) ---- */}
              <CommonArea x={250} y={250} width={300} height={100} label='CENTRAL PLAZA / ATRIUM' big />
              <CommonArea x={200} y={180} width={50} height={50} label='ESC' />
              <CommonArea x={550} y={180} width={50} height={50} label='WC' />
              <CommonArea x={120} y={20} width={100} height={30} label='ENTRANCE' />
              <CommonArea x={380} y={20} width={120} height={30} label='CORRIDOR' />
              <CommonArea x={620} y={20} width={80} height={30} label='STAIRS' />
              <CommonArea x={620} y={555} width={80} height={30} label='LIFT' />
              <CommonArea x={100} y={555} width={80} height={30} label='STAIRS' />

              {/* ---- Units (clickable, keyboard accessible) ---- */}
              {units.map((unit) => {
                const isSelected = selectedUnit?.id === unit.id;
                const stroke = getStatusStroke(unit.status, isSelected);
                const fill = getStatusFill(unit.status, isSelected);
                const cx = unit.planShape.x + unit.planShape.w / 2;
                const cy = unit.planShape.y + unit.planShape.h / 2;
                return (
                  <g
                    key={unit.id}
                    className='cursor-pointer transition-all'
                    onClick={() => onUnitClick(unit.id)}
                    role='button'
                    tabIndex={0}
                    aria-label={`${unit.code}, ${unit.type}, ${unit.area} sqm, ${unit.status}`}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        onUnitClick(unit.id);
                      }
                    }}
                  >
                    <rect
                      x={unit.planShape.x}
                      y={unit.planShape.y}
                      width={unit.planShape.w}
                      height={unit.planShape.h}
                      fill={fill}
                      stroke={stroke}
                      strokeWidth={isSelected ? 3 : 1.5}
                      className='transition-all hover:brightness-125'
                    />
                    <text
                      x={cx}
                      y={cy}
                      fill='#fff'
                      textAnchor='middle'
                      dominantBaseline='middle'
                      fontSize='14'
                      className='font-bold pointer-events-none'
                    >
                      {unit.code}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>

          {/* Legend */}
          <div className='absolute bottom-4 left-4 glass p-3 rounded-lg flex flex-wrap gap-4 text-xs'>
            <LegendItem className='bg-green-500/40 border-green-500' label='Available' />
            <LegendItem className='bg-amber-500/40 border-amber-500' label='Reserved' />
            <LegendItem className='bg-red-500/20 border-red-500/40' label='Sold' />
            <LegendItem className='bg-gold/30 border-gold' label='Selected' />
          </div>
        </div>
      ) : (
        /* List mode */
        <div className='flex-1 overflow-y-auto pr-2 space-y-2'>
          {units.map((unit) => {
            const isFav = favoriteIds.includes(unit.id);
            const isCompared = compareIds.includes(unit.id);
            const isSelected = selectedUnit?.id === unit.id;
            return (
              <div
                key={unit.id}
                className={`p-3 rounded-lg transition-all flex items-center gap-3 ${
                  isSelected
                    ? 'bg-gold/20 border border-gold'
                    : 'glass hover:bg-white/10'
                }`}
              >
                <button
                  onClick={() => onUnitClick(unit.id)}
                  className='flex-1 flex justify-between items-center text-left'
                >
                  <div>
                    <span className='font-bold text-lg'>{unit.code}</span>
                    <span className='ml-2 text-sm text-gray-400'>
                      {unit.type}
                    </span>
                  </div>
                  <div className='text-right'>
                    <div className='text-sm text-gold'>
                      {unit.area} sqm · EGP {Number(unit.price).toLocaleString()}
                    </div>
                    <div
                      className={`text-xs capitalize ${STATUS_BADGE[unit.status]}`}
                    >
                      {unit.status}
                    </div>
                  </div>
                </button>
                <div className='flex gap-1'>
                  <button
                    onClick={() => onToggleFavorite(unit.id)}
                    aria-label={isFav ? 'Remove from favorites' : 'Add to favorites'}
                    aria-pressed={isFav}
                    className={`p-2 rounded transition ${
                      isFav
                        ? 'text-red-400 bg-red-500/10'
                        : 'text-gray-400 hover:bg-white/10'
                    }`}
                  >
                    <Heart size={16} fill={isFav ? 'currentColor' : 'none'} />
                  </button>
                  <button
                    onClick={() => onToggleCompare(unit.id)}
                    aria-label={isCompared ? 'Remove from compare' : 'Add to compare'}
                    aria-pressed={isCompared}
                    className={`p-2 rounded transition ${
                      isCompared
                        ? 'text-gold bg-gold/10'
                        : 'text-gray-400 hover:bg-white/10'
                    }`}
                  >
                    <GitCompare size={16} />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

function CommonArea({
  x,
  y,
  width,
  height,
  label,
  big = false,
}: {
  x: number;
  y: number;
  width: number;
  height: number;
  label: string;
  big?: boolean;
}) {
  return (
    <g>
      <rect
        x={x}
        y={y}
        width={width}
        height={height}
        fill='#161616'
        stroke='#333'
        strokeWidth={1.5}
        strokeDasharray='4 3'
      />
      <text
        x={x + width / 2}
        y={y + height / 2}
        fill='#666'
        textAnchor='middle'
        dominantBaseline='middle'
        fontSize={big ? 13 : 10}
        className='font-bold pointer-events-none uppercase'
      >
        {label}
      </text>
    </g>
  );
}

function LegendItem({ className, label }: { className: string; label: string }) {
  return (
    <div className='flex items-center gap-1.5'>
      <div className={`w-3 h-3 border ${className}`} />
      <span className='text-gray-300'>{label}</span>
    </div>
  );
}
