import { Building2, ChevronLeft, LayoutTemplate, Phone } from 'lucide-react';
import type { UnitTypeSummary } from '../types';
import { PlanThumbnail } from './ViewerPrimitives';

interface Props {
  summary: UnitTypeSummary;
  onBack: () => void;
  onRequestCall: (summary: UnitTypeSummary) => void;
}

function formatArea(min: number, max: number) {
  return min === max ? `${min.toLocaleString()}` : `${min.toLocaleString()}-${max.toLocaleString()}`;
}

export default function TypeDetailPage({
  summary,
  onBack,
  onRequestCall,
}: Props) {
  return (
    <main className='min-h-screen bg-white p-6 text-neutral-900 max-md:p-4'>
      <header className='mb-8 flex flex-wrap items-center justify-between gap-4'>
        <button
          type='button'
          onClick={onBack}
          className='flex items-center gap-2 text-lg font-semibold text-neutral-900'
        >
          <ChevronLeft size={22} />
          Back <span className='text-neutral-400'>/</span>{' '}
          <span className='text-base text-neutral-700'>About this type</span>
        </button>
      </header>

      <div className='grid grid-cols-[1fr_560px] gap-8 max-xl:grid-cols-1'>
        <section className='rounded-lg border border-gray-200 bg-white p-3'>
          <div className='grid min-h-[560px] place-items-center rounded-lg bg-white p-6 max-md:min-h-[420px]'>
            <PlanThumbnail
              unit={summary.representative}
              selected
              className='h-[470px] max-h-full w-80'
            />
          </div>
        </section>
        <aside className='pr-4 max-xl:pr-0'>
          <h1 className='text-3xl font-bold tracking-tight'>
            {summary.typologyName}
          </h1>
          <p className='mt-2 text-xl text-neutral-800'>{summary.unitType}</p>

          <button
            type='button'
            onClick={() => onRequestCall(summary)}
            className='mt-6 inline-flex items-center gap-3 rounded-lg border border-neutral-900 px-10 py-4 text-base font-semibold text-neutral-900'
          >
            <Phone size={19} /> REQUEST A CALL
          </button>

          <div className='mt-10'>
            <h2 className='border-b-2 border-neutral-900 pb-3 text-2xl font-semibold'>
              Information
            </h2>
            <dl className='mt-6 divide-y divide-gray-200 text-base'>
              <InfoRow
                label='Total Area, m²'
                value={formatArea(summary.areaMin, summary.areaMax)}
              />
              <InfoRow
                label='Living Area, m²'
                value={formatArea(summary.livingAreaMin, summary.livingAreaMax)}
              />
              <InfoRow
                label='Floor'
                value={summary.floors.map((floor) => floor.name).join(', ')}
              />
              <InfoRow label='Type' value={summary.unitType} />
              <InfoRow label='Layouts like this' value={`${summary.unitCount}`} />
            </dl>
          </div>

          <div className='mt-8 space-y-4 text-lg'>
            <p className='flex items-center gap-4'>
              <Building2 size={28} strokeWidth={1.4} />
              Range {formatArea(summary.areaMin, summary.areaMax)} m²
            </p>
            <p className='flex items-center gap-4'>
              <LayoutTemplate size={28} strokeWidth={1.4} />
              {summary.capacityLabel}
            </p>
          </div>
        </aside>
      </div>
    </main>
  );
}

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <div className='flex justify-between gap-4 py-4'>
      <dt className='text-neutral-600'>{label}</dt>
      <dd className='text-right font-bold text-neutral-900'>{value}</dd>
    </div>
  );
}
