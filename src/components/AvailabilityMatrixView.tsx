import { ChevronLeft, ChevronRight, ChevronDown, Minus, Plus, Search } from 'lucide-react';
import { useMemo, useState } from 'react';
import type { Floor, MallUnit } from '../types';
import { StatusLegend, statusClasses } from './ViewerPrimitives';

interface Props {
  floors: Floor[];
  units: MallUnit[];
  selectedUnit: MallUnit | null;
  onOpenUnitPanel: (unit: MallUnit) => void;
}

type DisplayMode = 'numeration' | 'rooms' | 'area';
type LayoutMode = 'simple' | 'listing';

export default function AvailabilityMatrixView({
  floors,
  units,
  selectedUnit,
  onOpenUnitPanel,
}: Props) {
  const [layoutMode, setLayoutMode] = useState<LayoutMode>('simple');
  const [displayMode, setDisplayMode] = useState<DisplayMode>('numeration');
  const [zoom, setZoom] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(100);
  const [page, setPage] = useState(1);
  const minZoom = 0.75;
  const maxZoom = 1.9;

  const orderedFloors = useMemo(
    () => [...floors].filter((floor) => units.some((unit) => unit.floorId === floor.id)).reverse(),
    [floors, units],
  );

  const unitsByFloor = useMemo(() => {
    const map = new Map<string, MallUnit[]>();
    orderedFloors.forEach((floor) => {
      const floorUnits = units
        .filter((unit) => unit.floorId === floor.id)
        .sort((a, b) => {
          if (displayMode === 'area') return a.area - b.area;
          if (displayMode === 'rooms') return roomCountForUnit(a) - roomCountForUnit(b) || a.matrix.col - b.matrix.col;
          return a.matrix.col - b.matrix.col;
        });
      map.set(floor.id, floorUnits);
    });
    return map;
  }, [displayMode, orderedFloors, units]);

  const maxUnitsPerFloor = useMemo(
    () => Math.max(...orderedFloors.map((floor) => unitsByFloor.get(floor.id)?.length ?? 0), 0),
    [orderedFloors, unitsByFloor],
  );

  const cellSize = Math.round(28 + zoom * 8);
  const cellGap = zoom >= 1.55 ? 6 : 4;
  const fontSize = zoom >= 1.45 ? 11 : zoom <= 0.85 ? 9 : 10;
  const matrixMinWidth = 76 + maxUnitsPerFloor * (cellSize + cellGap);
  const listingUnits = useMemo(() => {
    return [...units].sort((a, b) => {
      if (displayMode === 'area') return a.area - b.area;
      if (displayMode === 'rooms') return roomCountForUnit(a) - roomCountForUnit(b) || a.matrix.col - b.matrix.col;
      return a.floorNumber - b.floorNumber || a.matrix.col - b.matrix.col;
    });
  }, [displayMode, units]);
  const totalPages = Math.max(1, Math.ceil(listingUnits.length / rowsPerPage));
  const currentPage = Math.min(page, totalPages);
  const pagedUnits = useMemo(() => {
    const start = (currentPage - 1) * rowsPerPage;
    return listingUnits.slice(start, start + rowsPerPage);
  }, [currentPage, listingUnits, rowsPerPage]);
  const pageStart = listingUnits.length === 0 ? 0 : (currentPage - 1) * rowsPerPage + 1;
  const pageEnd = Math.min(currentPage * rowsPerPage, listingUnits.length);

  const exportReport = () => {
    const header = ['Unit Number', 'Floor', 'Rooms', 'Total Area (m2)', 'Status'];
    const rows = listingUnits.map((unit) => [
      unit.code,
      unit.floorLabel,
      String(roomCountForUnit(unit)),
      String(unit.area),
      unit.status,
    ]);
    const csv = [header, ...rows]
      .map((row) => row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(','))
      .join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'once-mall-availability-report.csv';
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <main className='min-h-screen px-24 pb-10 pt-24 max-lg:px-12 max-md:px-4'>
      <div className='mx-auto flex min-h-[calc(100vh-9rem)] flex-col justify-center pb-20'>
        <div className='mb-10 flex flex-wrap items-start justify-between gap-6 pr-6 max-md:pr-0'>
          <div className='flex flex-wrap items-center gap-6 text-sm text-neutral-700'>
            <span>
              Change view:{' '}
              <button
                type='button'
                onClick={() => setLayoutMode('simple')}
                className={`border-b ${layoutMode === 'simple' ? 'border-neutral-900 font-semibold text-neutral-900' : 'border-transparent text-neutral-500'}`}
              >
                simple
              </button>{' '}
              <button
                type='button'
                onClick={() => setLayoutMode('listing')}
                className={`border-b ${layoutMode === 'listing' ? 'border-neutral-900 font-semibold text-neutral-900' : 'border-transparent text-neutral-500'}`}
              >
                listing
              </button>
            </span>
            <label>
              show:{' '}
              <select
                value={displayMode}
                onChange={(event) => setDisplayMode(event.target.value as DisplayMode)}
                className='border-0 bg-transparent font-medium outline-none'
              >
                <option value='numeration'>by numeration</option>
                <option value='rooms'>by rooms</option>
                <option value='area'>by area</option>
              </select>
            </label>
            {layoutMode === 'listing' && (
              <button
                type='button'
                onClick={exportReport}
                className='rounded-2xl border border-neutral-900 px-7 py-3 text-sm font-medium text-neutral-900 transition-colors hover:bg-neutral-50'
              >
                EXPORT REPORT
              </button>
            )}
          </div>
          <StatusLegend />
        </div>

        {units.length === 0 ? (
          <div className='grid min-h-[440px] place-items-center text-neutral-500'>
            No units match the active filters.
          </div>
        ) : layoutMode === 'listing' ? (
          <div className='overflow-hidden rounded border border-gray-200 bg-white shadow-sm'>
            <div className='grid grid-cols-[1.3fr_0.7fr_0.7fr_1fr_0.9fr] gap-4 border-b border-gray-200 bg-[#f5f6f8] px-4 py-4 text-sm font-semibold text-neutral-800 max-md:grid-cols-[1.2fr_0.7fr_0.7fr_0.9fr]'>
              <span>Unit Number</span>
              <span>Floor</span>
              <span>Rooms</span>
              <span>Total Area, m²</span>
              <span className='max-md:hidden'>Status</span>
            </div>
            <div className='max-h-[58vh] overflow-y-auto'>
              {pagedUnits.map((unit) => (
                <button
                  key={unit.id}
                  type='button'
                  onClick={() => onOpenUnitPanel(unit)}
                  className={`grid w-full grid-cols-[1.3fr_0.7fr_0.7fr_1fr_0.9fr] gap-4 border-b border-gray-200 px-4 py-5 text-left text-sm transition-colors hover:bg-neutral-50 max-md:grid-cols-[1.2fr_0.7fr_0.7fr_0.9fr] ${
                    selectedUnit?.id === unit.id ? 'bg-neutral-50' : 'bg-white'
                  }`}
                >
                  <span className='font-medium text-neutral-900'>{unit.code}</span>
                  <span className='text-neutral-700'>{unit.floorNumber}</span>
                  <span className='text-neutral-700'>{roomCountForUnit(unit)}</span>
                  <span className='text-neutral-700'>{unit.area.toFixed(2)}</span>
                  <span className='max-md:hidden'>
                    <span className={`inline-flex rounded px-2 py-1 text-xs font-semibold ${statusClasses[unit.status].soft}`}>
                      {statusClasses[unit.status].label}
                    </span>
                  </span>
                </button>
              ))}
            </div>
            <div className='flex flex-wrap items-center justify-end gap-6 px-4 py-4 text-sm text-neutral-600'>
              <label className='flex items-center gap-2'>
                <span>Rows per page:</span>
                <span className='relative'>
                  <select
                    value={rowsPerPage}
                    onChange={(event) => {
                      setRowsPerPage(Number(event.target.value));
                      setPage(1);
                    }}
                    className='appearance-none bg-transparent pr-5 outline-none'
                  >
                    <option value={25}>25</option>
                    <option value={50}>50</option>
                    <option value={100}>100</option>
                  </select>
                  <ChevronDown size={14} className='pointer-events-none absolute right-0 top-1/2 -translate-y-1/2' />
                </span>
              </label>
              <span>
                {pageStart}-{pageEnd} of {listingUnits.length}
              </span>
              <div className='flex items-center gap-2'>
                <button
                  type='button'
                  onClick={() => setPage((value) => Math.max(1, value - 1))}
                  disabled={currentPage === 1}
                  className='grid h-8 w-8 place-items-center rounded-full text-neutral-500 transition-colors hover:bg-neutral-100 disabled:cursor-not-allowed disabled:opacity-40'
                >
                  <ChevronLeft size={18} />
                </button>
                <button
                  type='button'
                  onClick={() => setPage((value) => Math.min(totalPages, value + 1))}
                  disabled={currentPage === totalPages}
                  className='grid h-8 w-8 place-items-center rounded-full text-neutral-700 transition-colors hover:bg-neutral-100 disabled:cursor-not-allowed disabled:opacity-40'
                >
                  <ChevronRight size={18} />
                </button>
              </div>
            </div>
          </div>
        ) : (
          <div className='overflow-x-auto pb-24'>
            <div className='space-y-1 rounded-[28px] border border-gray-200 bg-white p-6 shadow-sm' style={{ minWidth: matrixMinWidth }}>
              {orderedFloors.map((floor) => {
                const floorUnits = unitsByFloor.get(floor.id) ?? [];
                return (
                  <div
                    key={floor.id}
                    className='grid items-center gap-4'
                    style={{ gridTemplateColumns: `${Math.max(42, Math.round(48 * zoom))}px 1fr` }}
                  >
                    <div
                      className='grid place-items-center border border-gray-200 bg-neutral-50 text-lg font-medium'
                      style={{ height: cellSize + 8 }}
                    >
                      {floor.shortName}
                    </div>
                    <div
                      className='grid'
                      style={{
                        gridAutoFlow: 'column',
                        gridAutoColumns: `${cellSize}px`,
                        gap: `${cellGap}px`,
                      }}
                    >
                      {floorUnits.map((unit) => {
                        const active = selectedUnit?.id === unit.id;
                        const cellLabel = labelForUnit(unit, displayMode);
                        return (
                          <button
                            key={unit.id}
                            type='button'
                            onClick={() => onOpenUnitPanel(unit)}
                            aria-label={`${unit.code}, ${unit.status}`}
                            className={`relative grid place-items-center rounded-[6px] border border-white/80 font-bold transition-all duration-200 hover:z-10 hover:-translate-y-0.5 hover:shadow-lg ${
                              active ? 'z-10 -translate-y-0.5 shadow-lg ring-2 ring-black/10' : ''
                            } ${statusClasses[unit.status].chip}`}
                            title={`${unit.code} - ${unit.capacityLabel} - ${unit.area} sq. m - ${unit.status}`}
                            style={{
                              height: cellSize,
                              width: cellSize,
                              fontSize: displayMode === 'area' ? Math.max(8, fontSize - 1) : fontSize,
                              lineHeight: 1,
                            }}
                          >
                            {cellLabel}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>

            <div className='pointer-events-none fixed bottom-6 left-1/2 z-40 -translate-x-1/2 max-md:bottom-4'>
              <div className='pointer-events-auto flex items-center gap-3 rounded-2xl border border-gray-200 bg-white px-3 py-3 shadow-sm'>
                <button
                  type='button'
                  onClick={() => setZoom((value) => Math.max(minZoom, Number((value - 0.15).toFixed(2))))}
                  aria-label='Zoom out matrix'
                  className='relative grid h-10 w-10 place-items-center rounded-full text-[#25506b] transition-colors hover:bg-neutral-50'
                >
                  <Search size={16} />
                  <Minus size={12} className='absolute' />
                </button>
                <label className='flex items-center gap-3'>
                  <span className='sr-only'>Zoom matrix</span>
                  <input
                    type='range'
                    min={minZoom}
                    max={maxZoom}
                    step='0.05'
                    value={zoom}
                    onChange={(event) => setZoom(Number(event.target.value))}
                    aria-label='Zoom matrix'
                    className='matrix-zoom-slider h-5 w-24 cursor-pointer appearance-none bg-transparent max-md:w-20'
                  />
                </label>
                <button
                  type='button'
                  onClick={() => setZoom((value) => Math.min(maxZoom, Number((value + 0.15).toFixed(2))))}
                  aria-label='Zoom in matrix'
                  className='relative grid h-10 w-10 place-items-center rounded-full text-[#25506b] transition-colors hover:bg-neutral-50'
                >
                  <Search size={16} />
                  <Plus size={12} className='absolute' />
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}

function roomCountForUnit(unit: MallUnit) {
  const matched = unit.capacityLabel.match(/\d+/);
  if (matched) return Number(matched[0]);
  if (unit.typologyId === 'terrace-fnb') return 3;
  return 1;
}

function labelForUnit(unit: MallUnit, displayMode: DisplayMode) {
  if (displayMode === 'rooms') return String(roomCountForUnit(unit));
  if (displayMode === 'area') return String(Math.round(unit.area));
  return unit.code.replace(/^[A-Za-z-]+/, '') || unit.code;
}
