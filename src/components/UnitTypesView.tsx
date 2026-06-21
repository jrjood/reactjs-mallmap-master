import { Building2, LayoutTemplate } from 'lucide-react';
import type { UnitTypeSummary } from '../types';
import { PlanThumbnail } from './ViewerPrimitives';

interface Props {
  summaries: UnitTypeSummary[];
  selectedTypeId?: string;
  onOpenType: (summary: UnitTypeSummary) => void;
}

function formatArea(summary: UnitTypeSummary) {
  return summary.areaMin === summary.areaMax
    ? `${summary.areaMin.toLocaleString()} sq. m`
    : `${summary.areaMin.toLocaleString()}-${summary.areaMax.toLocaleString()} sq. m`;
}

function formatFloors(summary: UnitTypeSummary) {
  return summary.floors.map((floor) => floor.shortName).join(', ');
}

export default function UnitTypesView({
  summaries,
  selectedTypeId,
  onOpenType,
}: Props) {
  return (
    <main className='min-h-screen px-24 pb-10 pt-28 max-lg:px-16 max-md:px-5'>
      <div className='mb-8 flex flex-wrap items-end justify-between gap-4'>
        <div>
          <p className='text-sm text-neutral-500'>Change view: simple listing</p>
          <h1 className='text-2xl font-semibold text-neutral-900'>Unit types</h1>
        </div>
        <p className='text-sm text-neutral-500'>
          {summaries.length} unique commercial types
        </p>
      </div>

      {summaries.length === 0 ? (
        <div className='grid min-h-[420px] place-items-center rounded-lg border border-dashed border-gray-300 bg-white'>
          <p className='text-neutral-500'>No unit types match the active filters.</p>
        </div>
      ) : (
        <div className='grid grid-cols-2 gap-5 max-md:grid-cols-1'>
          {summaries.map((summary) => {
            const selected = selectedTypeId === summary.id;
            return (
              <button
                key={summary.id}
                type='button'
                onClick={() => onOpenType(summary)}
                className={`grid min-h-[230px] grid-cols-[1fr_170px] gap-4 rounded-[14px] border bg-white p-5 text-left transition-shadow max-md:grid-cols-1 max-md:justify-items-center ${
                  selected
                    ? 'border-neutral-500 shadow-[0_0_0_2px_rgba(0,0,0,0.18)]'
                    : 'border-gray-200 hover:shadow-md'
                }`}
                aria-label={`Open ${summary.typologyName}`}
              >
                <div className='flex min-h-[190px] flex-col justify-between max-md:w-full'>
                  <div>
                    <p className='text-lg font-semibold text-neutral-900'>
                      {summary.typologyName}
                    </p>
                    <p className='mt-1 text-sm text-neutral-500'>
                      {summary.unitType} type
                    </p>
                  </div>

                  <div className='grid gap-3 text-sm text-neutral-800 sm:grid-cols-2'>
                    <div>
                      <p className='font-semibold text-neutral-900'>
                        Floor {formatFloors(summary)}
                      </p>
                      <div className='mt-2 flex items-center gap-2'>
                        <Building2 size={20} strokeWidth={1.5} />
                        <span>{formatArea(summary)}</span>
                      </div>
                    </div>
                    <div className='sm:text-right'>
                      <p className='font-semibold text-neutral-900'>
                        {summary.unitCount} unit{summary.unitCount === 1 ? '' : 's'}
                      </p>
                      <div className='mt-2 flex items-center gap-2 sm:justify-end'>
                        <LayoutTemplate size={20} strokeWidth={1.5} />
                        <span>{summary.unitType}</span>
                      </div>
                    </div>
                  </div>
                </div>

                <div className='grid place-items-center'>
                  <PlanThumbnail
                    unit={summary.representative}
                    selected={selected}
                    className='h-40 w-32'
                  />
                </div>
              </button>
            );
          })}
        </div>
      )}
    </main>
  );
}
