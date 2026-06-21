import {
  BedDouble,
  Building2,
  ChevronLeft,
  Copy,
  Download,
  Heart,
  Link,
  Maximize,
} from 'lucide-react';
import type { ReactNode } from 'react';
import { useState } from 'react';
import type { MallUnit } from '../types';
import { PlanThumbnail, SiteMiniPlan, statusClasses } from './ViewerPrimitives';

interface Props {
  unit: MallUnit;
  isFavorite: boolean;
  isComparing: boolean;
  onBack: () => void;
  onToggleFavorite: (id: string) => void;
  onToggleCompare: (id: string) => void;
  onPdfDownload: (unit: MallUnit) => void;
  onCopyLink: (unit: MallUnit) => void;
  onRequestCall: (unit: MallUnit) => void;
}

export default function UnitDetailPage({
  unit,
  isFavorite,
  isComparing,
  onBack,
  onToggleFavorite,
  onToggleCompare,
  onPdfDownload,
  onCopyLink,
  onRequestCall,
}: Props) {
  const [tab, setTab] = useState<'layouts' | 'facade'>('layouts');
  const [thumb, setThumb] = useState<'plan' | 'floor' | 'site'>('plan');

  const primaryCta =
    unit.status === 'available'
      ? 'REQUEST A CALL'
      : unit.status === 'reserved'
        ? 'JOIN WAITING LIST'
        : 'ASK FOR SIMILAR UNITS';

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
          <span className='text-base text-neutral-700'>About the unit</span>
        </button>
        <div className='flex flex-wrap items-center gap-5 text-sm text-neutral-700'>
          <button onClick={() => onPdfDownload(unit)} className='flex items-center gap-1 underline'>
            <Download size={15} /> Download PDF
          </button>
          <button onClick={() => onCopyLink(unit)} className='flex items-center gap-1 underline'>
            <Link size={15} /> Copy link
          </button>
          <button
            onClick={() => onToggleFavorite(unit.id)}
            className='flex items-center gap-1 underline'
          >
            <Heart size={15} fill={isFavorite ? 'currentColor' : 'none'} />{' '}
            {isFavorite ? 'Saved' : 'Add to favorites'}
          </button>
        </div>
      </header>

      <div className='grid grid-cols-[1fr_560px] gap-8 max-xl:grid-cols-1'>
        <section className='rounded-lg bg-[#f3f5f8] p-6'>
          <div className='grid grid-cols-[170px_1fr] gap-4 max-md:grid-cols-1'>
            <div className='space-y-3'>
              <ThumbButton active={thumb === 'plan'} onClick={() => setThumb('plan')}>
                <PlanThumbnail unit={unit} className='h-full w-full' />
              </ThumbButton>
              <ThumbButton active={thumb === 'floor'} onClick={() => setThumb('floor')}>
                <FloorMini unit={unit} />
              </ThumbButton>
              <ThumbButton active={thumb === 'site'} onClick={() => setThumb('site')}>
                <SiteMiniPlan unit={unit} />
              </ThumbButton>
            </div>

            <div className='relative grid min-h-[560px] place-items-center rounded-lg bg-white p-4 max-md:min-h-[420px]'>
              {thumb === 'plan' && <PlanThumbnail unit={unit} selected className='h-[510px] max-h-full w-80' />}
              {thumb === 'floor' && <FloorMini unit={unit} large />}
              {thumb === 'site' && <SiteMiniPlan unit={unit} />}
              <button
                type='button'
                className='absolute bottom-5 right-5 grid h-12 w-12 place-items-center rounded-xl bg-neutral-100 text-neutral-900'
                aria-label='Fullscreen preview'
              >
                <Maximize size={22} />
              </button>
            </div>
          </div>

          <div className='mt-4 flex justify-center'>
            <div className='rounded-xl bg-white p-1 shadow-sm'>
              {(['layouts', 'facade'] as const).map((item) => (
                <button
                  key={item}
                  type='button'
                  onClick={() => setTab(item)}
                  className={`rounded-lg px-8 py-3 text-sm font-semibold capitalize ${
                    tab === item ? 'border border-neutral-900 bg-white' : 'text-neutral-600'
                  }`}
                >
                  {item}
                </button>
              ))}
            </div>
          </div>
        </section>

        <aside className='pr-4 max-xl:pr-0'>
          <h1 className='text-3xl font-bold tracking-tight'>
            Unit # {unit.code.replace(/\D/g, '') || unit.code} - {unit.area.toLocaleString()} m²
          </h1>
          <p className='mt-2 text-xl text-neutral-800'>{unit.floorLabel}</p>

          <button
            type='button'
            onClick={() => onRequestCall(unit)}
            className='mt-6 w-full rounded-lg bg-neutral-900 py-4 text-base font-bold text-white shadow-md'
          >
            {primaryCta}
          </button>

          <div className='mt-9 space-y-5 text-lg'>
            <p className='flex items-center gap-4'>
              <span className='h-6 w-6 rounded' style={{ backgroundColor: statusClasses[unit.status].fill }} />
              {statusClasses[unit.status].label}
            </p>
            <p className='flex items-center gap-4'>
              <Building2 size={28} strokeWidth={1.4} />
              Total Area {unit.area.toLocaleString()} m²
            </p>
            <p className='flex items-center gap-4'>
              <BedDouble size={28} strokeWidth={1.4} />
              {unit.capacityLabel}
            </p>
          </div>

          <dl className='mt-14 divide-y divide-gray-200 text-base'>
            <InfoRow label='Unit Number' value={unit.code.replace(/\D/g, '') || unit.code} />
            <InfoRow label='Total Area, m²' value={unit.area.toLocaleString()} />
            <InfoRow label='Usable Area, m²' value={unit.livingArea.toLocaleString()} />
            <InfoRow label='Floor' value={unit.floorLabel} />
            <InfoRow label='Type' value={unit.type} />
            <InfoRow label='Frontage' value={unit.frontage} />
            <InfoRow label='Orientation' value={unit.orientation} />
            <InfoRow label='Payment' value={unit.paymentPlan} />
          </dl>

          <div className='mt-8 grid grid-cols-2 gap-3'>
            <button
              type='button'
              onClick={() => onToggleCompare(unit.id)}
              className={`rounded-md border px-4 py-3 text-sm font-semibold ${
                isComparing ? 'border-neutral-900 bg-neutral-900 text-white' : 'border-gray-200 bg-white'
              }`}
            >
              {isComparing ? 'In comparison' : 'Compare'}
            </button>
            <button
              type='button'
              onClick={() => onCopyLink(unit)}
              className='flex items-center justify-center gap-2 rounded-md border border-gray-200 bg-white px-4 py-3 text-sm font-semibold'
            >
              <Copy size={16} /> Share
            </button>
          </div>
        </aside>
      </div>
    </main>
  );
}

function ThumbButton({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type='button'
      onClick={onClick}
      className={`grid h-[170px] w-full place-items-center overflow-hidden rounded-lg bg-white p-3 ${
        active ? 'ring-2 ring-neutral-900' : ''
      }`}
    >
      {children}
    </button>
  );
}

function FloorMini({ unit, large = false }: { unit: MallUnit; large?: boolean }) {
  return (
    <svg
      viewBox='0 0 420 110'
      className={large ? 'w-full max-w-[740px]' : 'h-full w-full'}
      role='img'
      aria-label='Floor context preview'
    >
      <rect x='20' y='38' width='380' height='34' fill='#f0f0f0' stroke='#ccd2d4' />
      {Array.from({ length: 18 }).map((_, index) => (
        <rect
          key={index}
          x={28 + index * 20}
          y={index % 2 === 0 ? 18 : 72}
          width='17'
          height='26'
          fill={index === unit.matrix.col % 18 ? statusClasses[unit.status].fill : '#f9f9f9'}
          stroke='#aab5b8'
        />
      ))}
      <text x='210' y='59' textAnchor='middle' fontSize='10' fill='#555'>
        {unit.floorLabel}
      </text>
    </svg>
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
