import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Trash2, Send, Star } from 'lucide-react';
import type { MallUnit } from '../types';
import { useToast } from './Toast';
import SmartImage from './SmartImage';

interface Props {
  open: boolean;
  onClose: () => void;
  units: MallUnit[]; // all units (to resolve ids)
  compareIds: string[];
  onRemove: (id: string) => void;
  onClear: () => void;
  onView: (unit: MallUnit) => void;
}

const FLOOR_NAMES: Record<string, string> = {
  basement: 'Basement',
  ground: 'Ground',
  first: 'First',
  second: 'Second',
  roof: 'Roof',
};

const STATUS_BADGE: Record<string, string> = {
  available: 'bg-[#54df39]/20 text-[#237416]',
  reserved: 'bg-[#e6f500]/35 text-[#707800]',
  sold: 'bg-[#ff4b12]/15 text-[#b8320b]',
};

/** Feature #9 — side-by-side comparison of up to 3 units. */
export default function CompareDrawer({
  open,
  onClose,
  units,
  compareIds,
  onRemove,
  onClear,
  onView,
}: Props) {
  const { push } = useToast();
  const selected = compareIds
    .map((id) => units.find((u) => u.id === id))
    .filter((u): u is MallUnit => Boolean(u));

  const rows: Array<{
    label: string;
    render: (u: MallUnit) => React.ReactNode;
  }> = [
    { label: 'Floor', render: (u) => FLOOR_NAMES[u.floorId] ?? u.floorId },
    { label: 'Type', render: (u) => u.type },
    { label: 'Area', render: (u) => `${u.area} sqm` },
    {
      label: 'Status',
      render: (u) => (
        <span
          className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${STATUS_BADGE[u.status]}`}
        >
          {u.status}
        </span>
      ),
    },
    {
      label: 'Price',
      render: (u) => `EGP ${Number(u.price).toLocaleString()}`,
    },
    { label: 'Frontage', render: (u) => u.frontage },
    { label: 'Orientation', render: (u) => u.orientation },
    {
      label: 'Suggested',
      render: (u) => u.suggestedActivity.join(', '),
    },
    {
      label: 'Payment',
      render: (u) => <span className='text-xs'>{u.paymentPlan}</span>,
    },
  ];

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className='fixed inset-0 bg-black/35 z-[60] flex items-center justify-center p-4'
          onClick={onClose}
        >
          <motion.div
            initial={{ scale: 0.95, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.95, opacity: 0 }}
            className='rounded-2xl bg-white max-w-4xl w-full max-h-[88vh] overflow-y-auto shadow-2xl'
            onClick={(e) => e.stopPropagation()}
          >
            <div className='sticky top-0 border-b border-gray-200 bg-white px-6 py-4 flex justify-between items-center z-10'>
              <h3 className='text-2xl font-bold text-neutral-900 flex items-center gap-2'>
                <Star size={20} /> Compare Units
              </h3>
              <div className='flex items-center gap-3'>
                {selected.length > 0 && (
                  <button
                    onClick={onClear}
                    className='text-xs text-neutral-500 hover:text-red-600 flex items-center gap-1 transition'
                  >
                    <Trash2 size={14} /> Clear all
                  </button>
                )}
                <button
                  onClick={onClose}
                  aria-label='Close comparison'
                  className='p-1.5 rounded hover:bg-neutral-100 transition'
                >
                  <X />
                </button>
              </div>
            </div>

            {selected.length === 0 ? (
              <div className='p-12 text-center'>
                <Star
                  size={48}
                  className='mx-auto text-gray-300 mb-4'
                  strokeWidth={1}
                />
                <p className='text-neutral-700 mb-2 font-medium'>
                  No units selected for comparison
                </p>
                <p className='text-neutral-500 text-sm'>
                  Click the “Compare” button on any unit (max 3) to see them
                  side by side.
                </p>
              </div>
            ) : (
              <div className='p-6 overflow-x-auto'>
                <table className='w-full border-collapse'>
                  <thead>
                    <tr>
                      <th className='text-left text-xs text-neutral-500 uppercase tracking-wider p-3 w-32'>
                        Spec
                      </th>
                      {selected.map((u) => (
                        <th key={u.id} className='p-3 align-top min-w-[180px]'>
                          <div className='relative group'>
                            <button
                              onClick={() => onRemove(u.id)}
                              aria-label={`Remove ${u.code} from comparison`}
                              className='absolute -top-1 -right-1 p-1 rounded-full bg-red-500/20 text-red-400 hover:bg-red-500/40 transition z-10'
                            >
                              <X size={12} />
                            </button>
                            <SmartImage
                              src={u.images[0]}
                              alt={`${u.code} interior`}
                              className='h-24 w-full rounded-lg mb-2'
                              fallbackSeed={u.code}
                            />
                            <button
                              onClick={() => onView(u)}
                              className='text-lg font-bold text-neutral-900 hover:underline'
                            >
                              {u.code}
                            </button>
                          </div>
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {rows.map((row, idx) => (
                      <tr
                        key={row.label}
                        className={
                          idx % 2 === 0 ? 'bg-white/[0.02]' : ''
                        }
                      >
                        <td className='text-xs text-neutral-500 uppercase tracking-wider p-3 font-medium'>
                          {row.label}
                        </td>
                        {selected.map((u) => (
                          <td
                            key={u.id}
                            className='p-3 text-sm text-neutral-800 align-top'
                          >
                            {row.render(u)}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>

                <div className='mt-6 flex flex-col sm:flex-row gap-3 justify-end'>
                  <button
                    onClick={() =>
                      push('Comparison sent to sales team (demo).', 'success')
                    }
                    className='rounded-md bg-neutral-900 px-6 py-2.5 font-bold text-sm text-white flex items-center justify-center gap-2'
                  >
                    <Send size={16} /> Send Comparison to Sales
                  </button>
                </div>
                <p className='text-[11px] text-neutral-500 mt-3 text-right'>
                  * Demo only. In production this would forward the selection
                  to a CRM / sales inbox.
                </p>
              </div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
