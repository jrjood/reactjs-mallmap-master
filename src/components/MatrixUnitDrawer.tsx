import type { ReactNode } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Download,
  GitCompare,
  Heart,
  Phone,
  Share2,
  Store,
  X,
} from 'lucide-react';

import type { MallUnit } from '../types';
import { PlanThumbnail, statusClasses } from './ViewerPrimitives';

interface Props {
  unit: MallUnit | null;
  open: boolean;
  isFavorite: boolean;
  isComparing: boolean;
  onClose: () => void;
  onToggleFavorite: (id: string) => void;
  onToggleCompare: (id: string) => void;
  onPdfDownload: (unit: MallUnit) => void;
  onCopyLink: (unit: MallUnit) => void;
  onRequestCall: (unit: MallUnit) => void;
  onOpenDetail: (unit: MallUnit) => void;
}

export default function MatrixUnitDrawer({
  unit,
  open,
  isFavorite,
  isComparing,
  onClose,
  onToggleFavorite,
  onToggleCompare,
  onPdfDownload,
  onCopyLink,
  onRequestCall,
  onOpenDetail,
}: Props) {
  return (
    <AnimatePresence>
      {open && unit && (
        <>
          <motion.button
            type='button'
            aria-label='Close unit panel'
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className='fixed inset-0 z-[72] bg-black/10'
            onClick={onClose}
          />
          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', stiffness: 320, damping: 34 }}
            className='fixed right-0 top-0 z-[73] flex h-full w-full max-w-[430px] flex-col border-l border-gray-200 bg-white shadow-2xl'
            role='dialog'
            aria-modal='true'
            aria-label={`${unit.code} information`}
          >
            <div className='flex items-center justify-between border-b border-gray-200 px-5 py-4'>
              <div>
                <p className='text-xs font-semibold uppercase tracking-[0.2em] text-neutral-400'>
                  Unit information
                </p>
                <h2 className='mt-1 text-xl font-bold text-neutral-900'>{unit.code}</h2>
              </div>
              <button
                type='button'
                onClick={onClose}
                aria-label='Close unit information'
                className='grid h-10 w-10 place-items-center rounded-full border border-gray-200 text-neutral-700 transition-colors hover:bg-neutral-50'
              >
                <X size={18} />
              </button>
            </div>

            <div className='flex-1 overflow-y-auto px-5 py-5'>
              <div className='rounded-[24px] border border-gray-200 bg-neutral-50 p-5'>
                <PlanThumbnail unit={unit} className='mx-auto h-[230px] w-auto max-w-full' />
              </div>

              <div className='mt-5 flex items-center gap-2'>
                <span className={`rounded-md px-3 py-1 text-xs font-semibold ${statusClasses[unit.status].soft}`}>
                  {statusClasses[unit.status].label}
                </span>
                <span className='rounded-md bg-neutral-100 px-3 py-1 text-xs font-semibold text-neutral-700'>
                  {unit.floorLabel}
                </span>
              </div>

              <div className='mt-5 grid grid-cols-2 gap-3'>
                <InfoCard label='Total area' value={`${unit.area} m²`} />
                <InfoCard label='Unit type' value={unit.type} />
                <InfoCard label='Category' value={unit.typologyName} />
                <InfoCard label='Capacity' value={unit.capacityLabel} />
              </div>

              <div className='mt-6 rounded-2xl border border-gray-200'>
                <InfoRow label='Floor' value={unit.floorLabel} />
                <InfoRow label='Price' value={`EGP ${Number(unit.price).toLocaleString()}`} />
                <InfoRow label='Frontage' value={unit.frontage} />
                <InfoRow label='Suggested use' value={unit.suggestedActivity.join(', ')} />
              </div>

              <div className='mt-6 grid grid-cols-2 gap-3'>
                <button
                  type='button'
                  onClick={() => onToggleFavorite(unit.id)}
                  className={`flex h-11 items-center justify-center gap-2 rounded-xl border text-sm font-semibold transition-colors ${
                    isFavorite
                      ? 'border-neutral-900 bg-neutral-900 text-white'
                      : 'border-gray-200 bg-white text-neutral-800 hover:bg-neutral-50'
                  }`}
                >
                  <Heart size={16} fill={isFavorite ? 'currentColor' : 'none'} />
                  Favorite
                </button>
                <button
                  type='button'
                  onClick={() => onToggleCompare(unit.id)}
                  className={`flex h-11 items-center justify-center gap-2 rounded-xl border text-sm font-semibold transition-colors ${
                    isComparing
                      ? 'border-neutral-900 bg-neutral-900 text-white'
                      : 'border-gray-200 bg-white text-neutral-800 hover:bg-neutral-50'
                  }`}
                >
                  <GitCompare size={16} />
                  Compare
                </button>
              </div>

              <div className='mt-3 grid grid-cols-3 gap-3'>
                <IconAction label='PDF' onClick={() => onPdfDownload(unit)}>
                  <Download size={16} />
                </IconAction>
                <IconAction label='Share' onClick={() => onCopyLink(unit)}>
                  <Share2 size={16} />
                </IconAction>
                <IconAction label='Call' onClick={() => onRequestCall(unit)}>
                  <Phone size={16} />
                </IconAction>
              </div>
            </div>

            <div className='border-t border-gray-200 px-5 py-4'>
              <button
                type='button'
                onClick={() => onOpenDetail(unit)}
                className='flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-neutral-900 text-sm font-semibold text-white transition-colors hover:bg-black'
              >
                <Store size={16} />
                About this unit
              </button>
            </div>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}

function InfoCard({ label, value }: { label: string; value: string }) {
  return (
    <div className='rounded-2xl border border-gray-200 bg-white px-4 py-3'>
      <div className='text-[11px] font-semibold uppercase tracking-[0.16em] text-neutral-400'>
        {label}
      </div>
      <div className='mt-2 text-sm font-semibold text-neutral-900'>{value}</div>
    </div>
  );
}

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <div className='flex items-start justify-between gap-4 border-b border-gray-200 px-4 py-3 last:border-b-0'>
      <span className='text-sm text-neutral-500'>{label}</span>
      <span className='text-right text-sm font-semibold text-neutral-900'>{value}</span>
    </div>
  );
}

function IconAction({
  children,
  label,
  onClick,
}: {
  children: ReactNode;
  label: string;
  onClick: () => void;
}) {
  return (
    <button
      type='button'
      onClick={onClick}
      className='flex h-12 items-center justify-center gap-2 rounded-xl border border-gray-200 bg-white text-sm font-semibold text-neutral-800 transition-colors hover:bg-neutral-50'
    >
      {children}
      {label}
    </button>
  );
}
