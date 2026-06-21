import { ChevronLeft, ChevronRight, Rotate3D } from 'lucide-react';
import { useState } from 'react';
import type { Floor, MallUnit } from '../types';
import { statusClasses } from './ViewerPrimitives';

interface Props {
  floors: Floor[];
  units: MallUnit[];
  selectedFloor: string;
  selectedUnit: MallUnit | null;
  onFloorChange: (floorId: string) => void;
  onSelectUnit: (unit: MallUnit) => void;
  onOpenUnit: (unit: MallUnit) => void;
}

export default function ThreeDView({
  floors,
  units,
  selectedFloor,
  selectedUnit,
  onFloorChange,
  onSelectUnit,
  onOpenUnit,
}: Props) {
  const [angle, setAngle] = useState(0);
  const activeFloor = floors.find((floor) => floor.id === selectedFloor) ?? floors[0];
  const facadeUnits = units.filter((unit) => unit.floorId === activeFloor.id).slice(0, 22);

  return (
    <main className='min-h-screen overflow-hidden bg-[#f7f7f7] px-20 pt-24 max-md:px-5'>
      <div className='mb-6 flex flex-wrap items-end justify-between gap-5'>
        <div>
          <p className='flex items-center gap-2 text-sm font-medium text-neutral-500'>
            <Rotate3D size={18} /> 360 exterior preview
          </p>
          <h1 className='mt-1 text-3xl font-semibold text-neutral-950'>Once Mall interactive facade</h1>
        </div>
        <div className='flex items-center gap-2 rounded-md border border-gray-200 bg-white p-1 shadow-sm'>
          <button
            type='button'
            onClick={() => setAngle((value) => value - 12)}
            className='grid h-10 w-10 place-items-center rounded bg-neutral-50 hover:bg-neutral-100'
            aria-label='Rotate left'
          >
            <ChevronLeft size={20} />
          </button>
          <span className='w-14 text-center text-sm font-semibold'>{((angle % 360) + 360) % 360} deg</span>
          <button
            type='button'
            onClick={() => setAngle((value) => value + 12)}
            className='grid h-10 w-10 place-items-center rounded bg-neutral-50 hover:bg-neutral-100'
            aria-label='Rotate right'
          >
            <ChevronRight size={20} />
          </button>
        </div>
      </div>

      <div className='grid min-h-[calc(100vh-12rem)] grid-cols-[260px_1fr] gap-8 max-lg:grid-cols-1'>
        <aside className='rounded-lg border border-gray-200 bg-white p-4 shadow-sm'>
          <p className='mb-3 text-xs font-semibold uppercase tracking-wide text-neutral-500'>Select floor</p>
          <div className='space-y-2'>
            {floors.map((floor) => {
              const floorUnits = units.filter((unit) => unit.floorId === floor.id);
              const available = floorUnits.filter((unit) => unit.status === 'available').length;
              const active = floor.id === selectedFloor;
              return (
                <button
                  key={floor.id}
                  type='button'
                  onClick={() => onFloorChange(floor.id)}
                  className={`w-full rounded-md border px-3 py-3 text-left transition-colors ${
                    active
                      ? 'border-neutral-900 bg-neutral-900 text-white'
                      : 'border-gray-200 bg-white text-neutral-800 hover:bg-neutral-50'
                  }`}
                >
                  <span className='block text-sm font-semibold'>{floor.name}</span>
                  <span className={`text-xs ${active ? 'text-neutral-300' : 'text-neutral-500'}`}>
                    {available} available of {floorUnits.length}
                  </span>
                </button>
              );
            })}
          </div>
        </aside>

        <section className='relative grid place-items-center rounded-lg border border-gray-200 bg-white p-8 shadow-sm'>
          <div
            className='relative h-[560px] w-[760px] max-w-full origin-center transition-transform duration-500 [transform-style:preserve-3d]'
            style={{ transform: `perspective(1200px) rotateY(${angle}deg)` }}
          >
            <div className='absolute inset-x-8 bottom-0 h-[70px] rounded-b-lg bg-neutral-300 shadow-xl' />
            <div className='absolute inset-x-16 bottom-[70px] h-[445px] overflow-hidden rounded-t-xl border border-gray-300 bg-gradient-to-b from-[#f4f4f4] to-[#d9d9d9] shadow-2xl'>
              {floors.map((floor, index) => {
                const active = floor.id === selectedFloor;
                return (
                  <button
                    key={floor.id}
                    type='button'
                    onClick={() => onFloorChange(floor.id)}
                    className={`absolute left-0 right-0 border-b border-white/80 transition-colors ${
                      active ? 'bg-neutral-900/15' : 'hover:bg-neutral-900/5'
                    }`}
                    style={{ bottom: `${index * 20}%`, height: '20%' }}
                    aria-label={`Select ${floor.name}`}
                  >
                    <span className='absolute left-3 top-3 text-xs font-semibold text-neutral-600'>{floor.shortName}</span>
                  </button>
                );
              })}
              {facadeUnits.map((unit) => (
                <button
                  key={unit.id}
                  type='button'
                  onClick={() => onSelectUnit(unit)}
                  onDoubleClick={() => onOpenUnit(unit)}
                  className={`absolute rounded-sm border border-white/80 transition-transform hover:scale-125 hover:ring-2 hover:ring-neutral-900 ${
                    selectedUnit?.id === unit.id ? 'scale-125 ring-2 ring-neutral-900' : ''
                  }`}
                  style={{
                    left: `${unit.facadePos.x}%`,
                    top: `${unit.facadePos.y}%`,
                    width: `${unit.facadePos.w}%`,
                    height: `${unit.facadePos.h}%`,
                    backgroundColor: statusClasses[unit.status].fill,
                  }}
                  title={`${unit.code} - ${unit.status}`}
                  aria-label={`${unit.code}, ${unit.status}`}
                />
              ))}
            </div>
          </div>
          <p className='absolute bottom-5 text-sm text-neutral-500'>
            Click a floor band or facade unit. Double-click a unit for full details.
          </p>
        </section>
      </div>
    </main>
  );
}
