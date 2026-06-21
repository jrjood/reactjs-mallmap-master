import { useState } from 'react';
import { createPortal } from 'react-dom';
import { motion } from 'framer-motion';
import { ChevronLeft, ChevronRight, MoveHorizontal } from 'lucide-react';
import { floors } from '../data/mallData';
import type { MallUnit, UnitStatus } from '../types';

interface Props {
  selectedFloor: string;
  setSelectedFloor: (id: string) => void;
  onUnitClick: (unitId: string) => void;
  units: MallUnit[];
}

const STATUS_DOT: Record<UnitStatus, string> = {
  available: 'bg-green-500/80',
  reserved: 'bg-amber-500/80',
  sold: 'bg-red-500/80',
};

/**
 * Feature #2 — CSS/SVG "3D" exterior building viewer.
 * Uses CSS 3D transforms (perspective + rotateY) to feel like a 360° preview
 * without pulling in a heavy WebGL library.
 */
export default function ExteriorViewer({
  selectedFloor,
  setSelectedFloor,
  onUnitClick,
  units,
}: Props) {
  const [rotate, setRotate] = useState(-6);
  const [hovered, setHovered] = useState<{
    code: string;
    area: number;
    status: string;
    left: number;
    top: number;
  } | null>(null);

  const getFloorStats = (floorId: string) => {
    const fUnits = units.filter((u) => u.floorId === floorId);
    return {
      available: fUnits.filter((u) => u.status === 'available').length,
      reserved: fUnits.filter((u) => u.status === 'reserved').length,
      sold: fUnits.filter((u) => u.status === 'sold').length,
    };
  };

  return (
    <div className='glass rounded-2xl p-6 relative overflow-hidden h-[600px]'>
      <div className='flex justify-between items-center mb-4'>
        <h3 className='text-xl font-display text-gold'>
          Interactive Building Facade
        </h3>
        <div className='flex items-center gap-2 text-xs text-gray-400'>
          <MoveHorizontal size={14} /> 360° Exterior Preview
        </div>
      </div>

      {/* Rotate controls */}
      <div className='absolute left-4 top-1/2 -translate-y-1/2 z-20 flex flex-col gap-3'>
        <button
          onClick={() => setRotate((r) => r - 15)}
          aria-label='Rotate building left'
          className='p-2 glass rounded-full hover:bg-gold/20 transition'
        >
          <ChevronLeft className='text-gold' />
        </button>
        <span className='text-[10px] text-gray-500 text-center'>
          {Math.round(((rotate % 360) + 360) % 360)}°
        </span>
        <button
          onClick={() => setRotate((r) => r + 15)}
          aria-label='Rotate building right'
          className='p-2 glass rounded-full hover:bg-gold/20 transition'
        >
          <ChevronRight className='text-gold' />
        </button>
      </div>

      {/* Tooltip — rendered via portal so it isn't clipped by the facade's overflow-hidden / 3D transform */}
      {hovered &&
        createPortal(
          <div
            className='fixed z-[90] pointer-events-none glass border border-gold/40 rounded-lg px-3 py-2 text-xs shadow-2xl'
            style={{ left: hovered.left, top: hovered.top }}
          >
            <div className='font-bold text-gold whitespace-nowrap'>
              {hovered.code}
            </div>
            <div className='text-gray-300'>{hovered.area} sqm</div>
            <div className='capitalize text-gray-400'>{hovered.status}</div>
          </div>,
          document.body,
        )}

      <div className='flex justify-center items-center h-full perspective-1000'>
        <motion.div
          className='relative w-72 h-[500px] transform-style-3d'
          animate={{ transform: `rotateY(${rotate}deg)` }}
          transition={{ type: 'spring', stiffness: 120, damping: 20 }}
        >
          {/* Building base */}
          <div className='absolute inset-0 bg-gradient-to-b from-gray-800 to-gray-900 rounded-lg shadow-2xl border border-white/10 overflow-hidden'>
            {floors.map((floor, idx) => {
              const stats = getFloorStats(floor.id);
              const isActive = selectedFloor === floor.id;
              return (
                <div
                  key={floor.id}
                  onMouseEnter={() => setSelectedFloor(floor.id)}
                  onClick={() => setSelectedFloor(floor.id)}
                  role='button'
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      setSelectedFloor(floor.id);
                    }
                  }}
                  aria-label={`${floor.name} — ${stats.available} available, ${stats.reserved} reserved, ${stats.sold} sold`}
                  className={`relative border-b border-white/5 transition-all duration-300 cursor-pointer outline-none ${
                    isActive
                      ? 'bg-gold/10 ring-1 ring-inset ring-gold/40'
                      : 'hover:bg-white/5'
                  } ${idx === 0 ? 'rounded-t-lg' : ''} ${
                    idx === floors.length - 1 ? 'border-b-0 rounded-b-lg' : ''
                  }`}
                  style={{ height: `${100 / floors.length}%` }}
                >
                  <div className='absolute left-2 top-2 text-[10px] font-bold text-gray-400 uppercase tracking-wider'>
                    {floor.name}
                  </div>
                  <div className='absolute right-2 top-2 flex gap-1'>
                    <span
                      className={`w-2 h-2 rounded-full ${STATUS_DOT.available}`}
                      title={`${stats.available} Available`}
                    />
                    <span
                      className={`w-2 h-2 rounded-full ${STATUS_DOT.reserved}`}
                      title={`${stats.reserved} Reserved`}
                    />
                    <span
                      className={`w-2 h-2 rounded-full ${STATUS_DOT.sold}`}
                      title={`${stats.sold} Sold`}
                    />
                  </div>

                  {/* Facade unit boxes (clickable) */}
                  <div className='absolute inset-0 flex items-center justify-center pt-5 pb-2'>
                    <div className='grid grid-cols-5 gap-1 w-full px-6'>
                      {units
                        .filter((u) => u.floorId === floor.id)
                        .slice(0, 5)
                        .map((unit) => (
                          <div
                            key={unit.id}
                            onClick={(e) => {
                              e.stopPropagation();
                              onUnitClick(unit.id);
                            }}
                            onMouseEnter={(e) => {
                              const boxRect =
                                e.currentTarget.getBoundingClientRect();
                              // place tooltip just above the box, aligned to its right edge
                              setHovered({
                                code: unit.code,
                                area: unit.area,
                                status: unit.status,
                                left: Math.max(
                                  8,
                                  boxRect.right - 130,
                                ),
                                top: Math.max(8, boxRect.top - 84),
                              });
                            }}
                            onMouseLeave={() => setHovered(null)}
                            role='button'
                            tabIndex={0}
                            aria-label={`${unit.code}, ${unit.area} sqm, ${unit.status}`}
                            className={`h-7 rounded-sm border cursor-pointer transition-all hover:scale-110 focus:scale-110 focus:outline-none focus:ring-1 focus:ring-gold
                              ${unit.status === 'available' ? 'bg-green-500/30 border-green-500/50' : ''}
                              ${unit.status === 'reserved' ? 'bg-amber-500/30 border-amber-500/50' : ''}
                              ${unit.status === 'sold' ? 'bg-red-500/20 border-red-500/40' : ''}
                            `}
                            title={`${unit.code} — ${unit.status}`}
                          />
                        ))}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </motion.div>
      </div>

      <p className='absolute bottom-3 left-0 right-0 text-center text-[10px] text-gray-600'>
        Click a floor band to select it · click a unit box to view details
      </p>
    </div>
  );
}
