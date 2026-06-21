import type { ReactNode } from 'react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { BarChart3, GitCompare, Heart, Settings, X } from 'lucide-react';

import AvailabilityMatrixView from './components/AvailabilityMatrixView';
import CompareDrawer from './components/CompareDrawer';
import FloorView from './components/FloorView';
import LeadForm from './components/LeadForm';
import MatrixUnitDrawer from './components/MatrixUnitDrawer';
import ThreeDView from './components/ThreeDView';
import TypeDetailPage from './components/TypeDetailPage';
import UnitDetailPage from './components/UnitDetailPage';
import UnitTypesView from './components/UnitTypesView';
import { FilterRail, TopModeTabs, statusClasses } from './components/ViewerPrimitives';
import { useToast } from './components/Toast';

import { floors, loadUnits } from './data/mallData';
import type {
  Floor,
  MallUnit,
  UnitPatch,
  UnitStatus,
  UnitTypeSummary,
  ViewerMode,
} from './types';
import { generateUnitPdf } from './utils/pdf';
import { loadFavorites, saveFavorites, saveUnitPatches } from './utils/storage';

const isViewerMode = (value: string | null): value is ViewerMode =>
  value === '3d' || value === 'unit-types' || value === 'floor' || value === '2d';

export default function App() {
  const { push } = useToast();
  const [units, setUnits] = useState<MallUnit[]>(() => loadUnits());
  const [mode, setMode] = useState<ViewerMode>(() => {
    const params = new URLSearchParams(window.location.search);
    const requested = params.get('view');
    return isViewerMode(requested) ? requested : 'unit-types';
  });
  const [selectedFloor, setSelectedFloor] = useState(() => {
    const params = new URLSearchParams(window.location.search);
    const requested = params.get('floor');
    return requested && floors.some((floor) => floor.id === requested) ? requested : 'ground';
  });
  const [selectedUnitId, setSelectedUnitId] = useState<string | null>(() => {
    const params = new URLSearchParams(window.location.search);
    const requested = params.get('unit');
    return requested && loadUnits().some((unit) => unit.id === requested) ? requested : null;
  });
  const [selectedTypeId, setSelectedTypeId] = useState<string | null>(() => {
    const params = new URLSearchParams(window.location.search);
    return params.get('type');
  });
  const [detailView, setDetailView] = useState<'unit' | 'type' | null>(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get('unit')) return 'unit';
    if (params.get('type')) return 'type';
    return null;
  });
  const [hoveredUnitId, setHoveredUnitId] = useState<string | null>(null);
  const [favorites, setFavorites] = useState<string[]>(() => loadFavorites());
  const [compareList, setCompareList] = useState<string[]>([]);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [showAdmin, setShowAdmin] = useState(false);
  const [showStats, setShowStats] = useState(false);
  const [showCompare, setShowCompare] = useState(false);
  const [showFavorites, setShowFavorites] = useState(false);
  const [leadUnitCode, setLeadUnitCode] = useState('');
  const [matrixDrawerUnitId, setMatrixDrawerUnitId] = useState<string | null>(null);
  const areaBounds = useMemo(() => {
    const areas = units.map((unit) => unit.area);
    return {
      min: Math.min(...areas),
      max: Math.max(...areas),
    };
  }, [units]);
  const [filter, setFilter] = useState({
    type: 'all',
    search: '',
    onlyAvailable: false,
    areaFrom: 0,
    areaTo: 0,
  });

  useEffect(() => {
    setFilter((prev) =>
      prev.areaFrom === 0 && prev.areaTo === 0
        ? { ...prev, areaFrom: areaBounds.min, areaTo: areaBounds.max }
        : prev,
    );
  }, [areaBounds.max, areaBounds.min]);

  useEffect(() => {
    if (!selectedUnitId) return;
    const unit = units.find((item) => item.id === selectedUnitId);
    if (unit) setSelectedFloor(unit.floorId);
  }, [selectedUnitId, units]);

  useEffect(() => {
    saveFavorites(favorites);
  }, [favorites]);

  useEffect(() => {
    const url = new URL(window.location.href);
    url.searchParams.set('view', mode);
    url.searchParams.set('floor', selectedFloor);
    if (detailView === 'unit' && selectedUnitId) url.searchParams.set('unit', selectedUnitId);
    else url.searchParams.delete('unit');
    if (detailView === 'type' && selectedTypeId) url.searchParams.set('type', selectedTypeId);
    else url.searchParams.delete('type');
    window.history.replaceState({}, '', url);
  }, [detailView, mode, selectedFloor, selectedTypeId, selectedUnitId]);

  const selectedUnit = useMemo(
    () => units.find((unit) => unit.id === selectedUnitId) ?? null,
    [selectedUnitId, units],
  );
  const hoveredUnit = useMemo(
    () => units.find((unit) => unit.id === hoveredUnitId) ?? null,
    [hoveredUnitId, units],
  );
  const matrixDrawerUnit = useMemo(
    () => units.find((unit) => unit.id === matrixDrawerUnitId) ?? null,
    [matrixDrawerUnitId, units],
  );
  const floorIndex = useMemo(
    () => new Map(floors.map((floor) => [floor.id, floor])),
    [],
  );

  const filteredUnits = useMemo(() => {
    return units.filter((unit) => {
      const matchesType = filter.type === 'all' || unit.type === filter.type;
      const matchesAvailable = !filter.onlyAvailable || unit.status === 'available';
      const matchesArea = unit.area >= filter.areaFrom && unit.area <= filter.areaTo;
      const search = filter.search.trim().toLowerCase();
      const matchesSearch =
        !search ||
        unit.code.toLowerCase().includes(search) ||
        unit.typologyName.toLowerCase().includes(search) ||
        unit.type.toLowerCase().includes(search);
      return matchesType && matchesAvailable && matchesArea && matchesSearch;
    });
  }, [filter, units]);

  const floorUnits = useMemo(
    () => filteredUnits.filter((unit) => unit.floorId === selectedFloor),
    [filteredUnits, selectedFloor],
  );
  const typeSummaries = useMemo(() => {
    const grouped = new Map<string, MallUnit[]>();
    filteredUnits.forEach((unit) => {
      const current = grouped.get(unit.typologyId);
      if (current) current.push(unit);
      else grouped.set(unit.typologyId, [unit]);
    });

    return Array.from(grouped.entries())
      .map(([id, group]) => {
        const representative =
          group.find((unit) => unit.featured) ??
          [...group].sort((a, b) => a.area - b.area)[0];
        const uniqueFloors = Array.from(
          new Map(
            group
              .map((unit) => floorIndex.get(unit.floorId))
              .filter((floor): floor is Floor => Boolean(floor))
              .map((floor) => [floor.id, floor]),
          ).values(),
        ).sort((a, b) => a.number - b.number);

        return {
          id,
          typologyName: representative.typologyName,
          unitType: representative.type,
          capacityLabel: representative.capacityLabel,
          areaMin: Math.min(...group.map((unit) => unit.area)),
          areaMax: Math.max(...group.map((unit) => unit.area)),
          livingAreaMin: Math.min(...group.map((unit) => unit.livingArea)),
          livingAreaMax: Math.max(...group.map((unit) => unit.livingArea)),
          floors: uniqueFloors,
          unitCount: group.length,
          representative,
        } satisfies UnitTypeSummary;
      })
      .sort((a, b) => a.areaMin - b.areaMin);
  }, [filteredUnits, floorIndex]);
  const selectedTypeSummary = useMemo(
    () => typeSummaries.find((summary) => summary.id === selectedTypeId) ?? null,
    [selectedTypeId, typeSummaries],
  );

  const stats = useMemo(
    () => ({
      total: units.length,
      available: units.filter((unit) => unit.status === 'available').length,
      reserved: units.filter((unit) => unit.status === 'reserved').length,
      sold: units.filter((unit) => unit.status === 'sold').length,
    }),
    [units],
  );

  const persistPatches = useCallback((next: MallUnit[]) => {
    const patches: Record<string, UnitPatch> = {};
    next.forEach((unit) => {
      patches[unit.id] = {
        status: unit.status,
        price: unit.price,
        featured: unit.featured,
      };
    });
    saveUnitPatches(patches);
  }, []);

  const handleModeChange = (nextMode: ViewerMode) => {
    setMode(nextMode);
    setDetailView(null);
    setMatrixDrawerUnitId(null);
  };

  const selectUnit = (unit: MallUnit) => {
    setSelectedUnitId(unit.id);
    setSelectedFloor(unit.floorId);
  };

  const openMatrixPanel = (unit: MallUnit) => {
    selectUnit(unit);
    setMatrixDrawerUnitId(unit.id);
  };

  const openUnit = (unit: MallUnit) => {
    selectUnit(unit);
    setMatrixDrawerUnitId(null);
    setDetailView('unit');
  };

  const openType = (summary: UnitTypeSummary) => {
    setSelectedTypeId(summary.id);
    setSelectedFloor(summary.representative.floorId);
    setDetailView('type');
  };

  const toggleFavorite = (id: string) => {
    setFavorites((prev) => {
      const exists = prev.includes(id);
      push(exists ? 'Removed from favorites' : 'Added to favorites', exists ? 'info' : 'success');
      return exists ? prev.filter((item) => item !== id) : [...prev, id];
    });
  };

  const toggleCompare = (id: string) => {
    setCompareList((prev) => {
      if (prev.includes(id)) {
        push('Removed from comparison', 'info');
        return prev.filter((item) => item !== id);
      }
      if (prev.length >= 3) {
        push('You can compare up to 3 units', 'error');
        return prev;
      }
      push('Added to comparison', 'success');
      return [...prev, id];
    });
  };

  const copyUnitLink = async (unit: MallUnit) => {
    const url = new URL(window.location.href);
    url.searchParams.set('view', mode);
    url.searchParams.set('floor', unit.floorId);
    url.searchParams.set('unit', unit.id);
    try {
      await navigator.clipboard.writeText(url.toString());
      push('Unit link copied', 'success');
    } catch {
      push('Could not copy link from this browser', 'error');
    }
  };

  const requestCall = (unit: MallUnit) => {
    setLeadUnitCode(unit.code);
    setDetailView(null);
    window.setTimeout(() => {
      document.getElementById('lead-form')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, 50);
  };

  const requestTypeCall = (summary: UnitTypeSummary) => {
    setLeadUnitCode(summary.typologyName);
    setDetailView(null);
    window.setTimeout(() => {
      document.getElementById('lead-form')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, 50);
  };

  const updateUnitStatus = (id: string, status: UnitStatus) => {
    setUnits((prev) => {
      const next = prev.map((unit) => (unit.id === id ? { ...unit, status } : unit));
      persistPatches(next);
      return next;
    });
    push('Availability updated', 'success');
  };

  const resetFilters = () => {
    setFilter({
      type: 'all',
      search: '',
      onlyAvailable: false,
      areaFrom: areaBounds.min,
      areaTo: areaBounds.max,
    });
  };

  if (detailView === 'unit' && selectedUnit) {
    return (
      <UnitDetailPage
        unit={selectedUnit}
        isFavorite={favorites.includes(selectedUnit.id)}
        isComparing={compareList.includes(selectedUnit.id)}
        onBack={() => setDetailView(null)}
        onToggleFavorite={toggleFavorite}
        onToggleCompare={toggleCompare}
        onPdfDownload={(unit) => {
          generateUnitPdf(unit);
          push('Unit sheet PDF downloaded', 'success');
        }}
        onCopyLink={copyUnitLink}
        onRequestCall={requestCall}
      />
    );
  }

  if (detailView === 'type' && selectedTypeSummary) {
    return (
      <TypeDetailPage
        summary={selectedTypeSummary}
        onBack={() => setDetailView(null)}
        onRequestCall={requestTypeCall}
      />
    );
  }

  return (
    <div className='min-h-screen bg-white text-neutral-900'>
      <header className='fixed left-6 top-8 z-40 flex items-center gap-2 max-sm:left-3'>
        <div className='grid h-11 w-11 place-items-center rounded-full border border-gray-200 bg-white font-bold shadow-sm'>
          O
        </div>
        <div className='rounded-md border border-gray-200 bg-white px-3 py-2 shadow-sm max-sm:hidden'>
          <p className='text-sm font-bold leading-none'>Once Mall</p>
          <p className='mt-1 text-xs text-neutral-500'>Interactive demo</p>
        </div>
      </header>

      <TopModeTabs mode={mode} onModeChange={handleModeChange} />

      <div className='fixed bottom-6 left-8 z-40 flex gap-2 max-md:hidden'>
        <ActionButton label='Stats' count={stats.available} onClick={() => setShowStats(true)}>
          <BarChart3 size={18} />
        </ActionButton>
        <ActionButton label='Compare' count={compareList.length} onClick={() => setShowCompare(true)}>
          <GitCompare size={18} />
        </ActionButton>
        <ActionButton label='Favorites' count={favorites.length} onClick={() => setShowFavorites(true)}>
          <Heart size={18} />
        </ActionButton>
        <ActionButton label='Admin' onClick={() => setShowAdmin(true)}>
          <Settings size={18} />
        </ActionButton>
      </div>

      <FilterRail
        open={filtersOpen}
        onToggle={() => setFiltersOpen((value) => !value)}
        type={filter.type}
        search={filter.search}
        onlyAvailable={filter.onlyAvailable}
        matchCount={filteredUnits.length}
        minArea={areaBounds.min}
        maxArea={areaBounds.max}
        areaFrom={filter.areaFrom}
        areaTo={filter.areaTo}
        onTypeChange={(type) => setFilter((prev) => ({ ...prev, type }))}
        onSearchChange={(search) => setFilter((prev) => ({ ...prev, search }))}
        onOnlyAvailableChange={(onlyAvailable) => setFilter((prev) => ({ ...prev, onlyAvailable }))}
        onAreaApply={(areaFrom, areaTo) => setFilter((prev) => ({ ...prev, areaFrom, areaTo }))}
        onAreaClear={() =>
          setFilter((prev) => ({ ...prev, areaFrom: areaBounds.min, areaTo: areaBounds.max }))
        }
        onReset={resetFilters}
      />

      {mode === '3d' && (
        <ThreeDView
          floors={floors}
          units={filteredUnits}
          selectedFloor={selectedFloor}
          selectedUnit={selectedUnit}
          onFloorChange={setSelectedFloor}
          onSelectUnit={selectUnit}
          onOpenUnit={openUnit}
        />
      )}
      {mode === 'unit-types' && (
        <UnitTypesView
          summaries={typeSummaries}
          selectedTypeId={selectedTypeId ?? undefined}
          onOpenType={openType}
        />
      )}
      {mode === 'floor' && (
        <FloorView
          floors={floors}
          selectedFloor={selectedFloor}
          units={floorUnits}
          selectedUnit={selectedUnit}
          hoveredUnit={hoveredUnit}
          favoriteIds={favorites}
          onFloorChange={setSelectedFloor}
          onHoverUnit={(unit) => setHoveredUnitId(unit?.id ?? null)}
          onSelectUnit={selectUnit}
          onOpenUnit={openUnit}
          onToggleFavorite={toggleFavorite}
        />
      )}
      {mode === '2d' && (
        <AvailabilityMatrixView
          floors={floors}
          units={filteredUnits}
          selectedUnit={selectedUnit}
          onOpenUnitPanel={openMatrixPanel}
        />
      )}

      <MatrixUnitDrawer
        unit={matrixDrawerUnit}
        open={mode === '2d' && detailView === null && Boolean(matrixDrawerUnit)}
        isFavorite={matrixDrawerUnit ? favorites.includes(matrixDrawerUnit.id) : false}
        isComparing={matrixDrawerUnit ? compareList.includes(matrixDrawerUnit.id) : false}
        onClose={() => setMatrixDrawerUnitId(null)}
        onToggleFavorite={toggleFavorite}
        onToggleCompare={toggleCompare}
        onPdfDownload={(unit) => {
          generateUnitPdf(unit);
          push('Unit sheet PDF downloaded', 'success');
        }}
        onCopyLink={copyUnitLink}
        onRequestCall={(unit) => {
          setMatrixDrawerUnitId(null);
          requestCall(unit);
        }}
        onOpenDetail={openUnit}
      />

      <section id='lead-form' className='mx-auto max-w-2xl px-4 pb-16 pt-8'>
        <div className='rounded-lg border border-gray-200 bg-white p-6 shadow-sm'>
          <h2 className='text-xl font-bold'>Request details</h2>
          <p className='mt-1 text-sm text-neutral-500'>
            Demo lead form. Production would connect this to CRM or WhatsApp.
          </p>
          <div className='mt-5'>
            <LeadForm presetUnit={leadUnitCode} key={leadUnitCode} />
          </div>
        </div>
      </section>

      <CompareDrawer
        open={showCompare}
        onClose={() => setShowCompare(false)}
        units={units}
        compareIds={compareList}
        onRemove={toggleCompare}
        onClear={() => {
          setCompareList([]);
          push('Comparison cleared', 'info');
        }}
        onView={(unit) => {
          setShowCompare(false);
          openUnit(unit);
        }}
      />

      <StatsModal
        open={showStats}
        onClose={() => setShowStats(false)}
        stats={stats}
        units={units}
      />
      <FavoritesModal
        open={showFavorites}
        onClose={() => setShowFavorites(false)}
        units={units.filter((unit) => favorites.includes(unit.id))}
        onOpenUnit={(unit) => {
          setShowFavorites(false);
          openUnit(unit);
        }}
      />
      <AdminModal
        open={showAdmin}
        onClose={() => setShowAdmin(false)}
        units={units}
        onUpdateStatus={updateUnitStatus}
      />
    </div>
  );
}

function FavoritesModal({
  open,
  onClose,
  units,
  onOpenUnit,
}: {
  open: boolean;
  onClose: () => void;
  units: MallUnit[];
  onOpenUnit: (unit: MallUnit) => void;
}) {
  return (
    <AnimatePresence>
      {open && (
        <ModalShell title='Saved favorites' onClose={onClose}>
          {units.length === 0 ? (
            <p className='text-neutral-500'>No saved units yet.</p>
          ) : (
            <div className='grid gap-3 sm:grid-cols-2'>
              {units.map((unit) => (
                <button
                  key={unit.id}
                  type='button'
                  onClick={() => onOpenUnit(unit)}
                  className='rounded-lg border border-gray-200 p-4 text-left hover:bg-neutral-50'
                >
                  <div className='flex items-center justify-between gap-3'>
                    <strong>{unit.code}</strong>
                    <span className={`rounded px-2 py-1 text-xs ${statusClasses[unit.status].soft}`}>
                      {unit.status}
                    </span>
                  </div>
                  <p className='mt-2 text-sm text-neutral-500'>
                    {unit.floorLabel} - {unit.type} - {unit.area} m²
                  </p>
                </button>
              ))}
            </div>
          )}
        </ModalShell>
      )}
    </AnimatePresence>
  );
}

function ActionButton({
  children,
  label,
  count,
  onClick,
}: {
  children: ReactNode;
  label: string;
  count?: number;
  onClick: () => void;
}) {
  return (
    <button
      type='button'
      onClick={onClick}
      aria-label={label}
      className='relative grid h-11 w-11 place-items-center rounded-md border border-gray-200 bg-white text-neutral-800 shadow-sm hover:bg-neutral-50'
    >
      {children}
      {count !== undefined && count > 0 && (
        <span className='absolute -right-1 -top-1 grid h-5 min-w-5 place-items-center rounded-full bg-neutral-900 px-1 text-[10px] font-bold text-white'>
          {count}
        </span>
      )}
    </button>
  );
}

function StatsModal({
  open,
  onClose,
  stats,
  units,
}: {
  open: boolean;
  onClose: () => void;
  stats: { total: number; available: number; reserved: number; sold: number };
  units: MallUnit[];
}) {
  return (
    <AnimatePresence>
      {open && (
        <ModalShell title='Availability dashboard' onClose={onClose}>
          <div className='grid grid-cols-4 gap-3 max-sm:grid-cols-2'>
            {(['available', 'reserved', 'sold'] as UnitStatus[]).map((status) => (
              <div key={status} className='rounded-lg border border-gray-200 p-4'>
                <p className='text-xs uppercase text-neutral-500'>{status}</p>
                <p className='mt-2 text-3xl font-bold'>{stats[status]}</p>
                <span className={`mt-3 inline-block rounded px-2 py-1 text-xs ${statusClasses[status].soft}`}>
                  live status
                </span>
              </div>
            ))}
            <div className='rounded-lg border border-gray-200 p-4'>
              <p className='text-xs uppercase text-neutral-500'>Total</p>
              <p className='mt-2 text-3xl font-bold'>{stats.total}</p>
            </div>
          </div>
          <div className='mt-6 space-y-3'>
            {floors.map((floor) => {
              const floorUnits = units.filter((unit) => unit.floorId === floor.id);
              const available = floorUnits.filter((unit) => unit.status === 'available').length;
              const pct = floorUnits.length ? (available / floorUnits.length) * 100 : 0;
              return (
                <div key={floor.id} className='grid grid-cols-[130px_1fr_70px] items-center gap-3 text-sm'>
                  <span>{floor.name}</span>
                  <span className='h-2 overflow-hidden rounded-full bg-neutral-100'>
                    <span className='block h-full bg-[#54df39]' style={{ width: `${pct}%` }} />
                  </span>
                  <span className='text-right font-semibold'>{available} left</span>
                </div>
              );
            })}
          </div>
        </ModalShell>
      )}
    </AnimatePresence>
  );
}

function AdminModal({
  open,
  onClose,
  units,
  onUpdateStatus,
}: {
  open: boolean;
  onClose: () => void;
  units: MallUnit[];
  onUpdateStatus: (id: string, status: UnitStatus) => void;
}) {
  return (
    <AnimatePresence>
      {open && (
        <ModalShell title='Admin availability simulation' onClose={onClose}>
          <p className='mb-4 text-sm text-neutral-500'>
            Frontend-only demo. Changes persist in localStorage.
          </p>
          <div className='max-h-[55vh] space-y-2 overflow-y-auto pr-2'>
            {units.slice(0, 80).map((unit) => (
              <div key={unit.id} className='grid grid-cols-[80px_1fr_140px] items-center gap-3 rounded-md border border-gray-200 p-2 text-sm max-sm:grid-cols-1'>
                <strong>{unit.code}</strong>
                <span className='text-neutral-500'>
                  {unit.floorLabel} - {unit.type} - {unit.area} m²
                </span>
                <select
                  value={unit.status}
                  onChange={(event) => onUpdateStatus(unit.id, event.target.value as UnitStatus)}
                  className='rounded-md border border-gray-200 bg-white px-2 py-2'
                >
                  <option value='available'>available</option>
                  <option value='reserved'>reserved</option>
                  <option value='sold'>sold</option>
                </select>
              </div>
            ))}
          </div>
        </ModalShell>
      )}
    </AnimatePresence>
  );
}

function ModalShell({
  title,
  children,
  onClose,
}: {
  title: string;
  children: ReactNode;
  onClose: () => void;
}) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className='fixed inset-0 z-[80] grid place-items-center bg-black/30 p-4'
      onClick={onClose}
    >
      <motion.div
        initial={{ y: 18, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        exit={{ y: 18, opacity: 0 }}
        className='w-full max-w-3xl rounded-lg bg-white p-6 shadow-2xl'
        onClick={(event) => event.stopPropagation()}
      >
        <div className='mb-5 flex items-center justify-between gap-4'>
          <h2 className='text-xl font-bold'>{title}</h2>
          <button
            type='button'
            onClick={onClose}
            aria-label='Close'
            className='grid h-9 w-9 place-items-center rounded-md bg-neutral-100'
          >
            <X size={18} />
          </button>
        </div>
        {children}
      </motion.div>
    </motion.div>
  );
}
