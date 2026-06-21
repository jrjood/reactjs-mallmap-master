import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  X,
  Heart,
  GitCompare,
  Share2,
  Download,
  Phone,
  MessageCircle,
  MapPin,
  Star,
  Eye,
} from 'lucide-react';
import type { MallUnit } from '../types';
import SmartImage from './SmartImage';
import { useToast } from './Toast';

interface Props {
  unit: MallUnit | null;
  onClose: () => void;
  isFavorite: boolean;
  isComparing: boolean;
  toggleFavorite: (id: string) => void;
  toggleCompare: (id: string) => void;
  onPdfDownload: (unit: MallUnit) => void;
  /** Scrolls to / opens the lead form pre-filled with this unit. */
  onRequestInfo: (unit: MallUnit) => void;
}

const FLOOR_NAMES: Record<string, string> = {
  basement: 'Basement',
  ground: 'Ground Floor',
  first: 'First Floor',
  second: 'Second Floor',
  roof: 'Roof / F&B Terrace',
};

const HOTSPOTS = [
  { id: 'entrance', label: 'Entrance', caption: 'Wide glass entrance facing the main corridor.' },
  { id: 'display', label: 'Display Area', caption: 'Open showroom floor with high ceiling clearance.' },
  { id: 'back', label: 'Back Office', caption: 'Storage and staff area with service access.' },
];

export default function UnitDetailsPanel({
  unit,
  onClose,
  isFavorite,
  isComparing,
  toggleFavorite,
  toggleCompare,
  onPdfDownload,
  onRequestInfo,
}: Props) {
  const { push } = useToast();
  const [activeTab, setActiveTab] = useState<
    'overview' | 'interior' | 'floorplan' | 'payment' | 'location'
  >('overview');
  const [activeImage, setActiveImage] = useState(0);
  const [hotspot, setHotspot] = useState(HOTSPOTS[0]);

  const handleShare = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      push('Unit link copied to clipboard', 'success');
    } catch {
      push('Could not copy link — copy it from the address bar.', 'error');
    }
  };

  return (
    <AnimatePresence>
      {unit && (
        <motion.div
          key={unit.id}
          initial={{ x: '100%' }}
          animate={{ x: 0 }}
          exit={{ x: '100%' }}
          transition={{ type: 'spring', stiffness: 300, damping: 32 }}
          className='fixed top-0 right-0 h-full w-full md:w-[520px] bg-dark/95 backdrop-blur-xl border-l border-gold/20 z-[70] overflow-y-auto'
          role='dialog'
          aria-modal='true'
          aria-label={`Unit ${unit.code} details`}
        >
          {/* Hero image */}
          <div className='relative h-64'>
            <SmartImage
              src={unit.images[activeImage]}
              alt={`${unit.code} interior render`}
              className='w-full h-full'
              fallbackSeed={unit.code}
            />
            <div className='absolute inset-0 bg-gradient-to-t from-dark via-dark/40 to-transparent' />
            <button
              onClick={onClose}
              aria-label='Close unit details'
              className='absolute top-4 right-4 p-2 glass rounded-full hover:bg-red-500/20 transition'
            >
              <X size={20} />
            </button>
            {unit.featured && (
              <div className='absolute top-4 left-4 flex items-center gap-1 px-2 py-1 rounded-full bg-gold/20 border border-gold/50 text-xs font-bold text-gold'>
                <Star size={12} fill='currentColor' /> Featured
              </div>
            )}
            <div className='absolute bottom-4 left-4 right-4'>
              <div className='text-sm text-gold uppercase tracking-widest'>
                {unit.type}
              </div>
              <h2 className='text-3xl font-display text-white flex items-center gap-3'>
                {unit.code}
                {unit.views != null && (
                  <span className='text-xs font-sans text-gray-400 flex items-center gap-1'>
                    <Eye size={12} /> {unit.views}
                  </span>
                )}
              </h2>
              <span
                className={`mt-2 inline-block px-3 py-1 rounded-full text-xs font-bold uppercase ${
                  unit.status === 'available'
                    ? 'bg-green-500/20 text-green-400'
                    : unit.status === 'reserved'
                      ? 'bg-amber-500/20 text-amber-400'
                      : 'bg-red-500/20 text-red-400'
                }`}
              >
                {unit.status}
              </span>
            </div>
          </div>

          <div className='p-6'>
            {/* Tabs */}
            <div className='flex gap-1 mb-6 border-b border-white/10 pb-3 overflow-x-auto'>
              {(
                [
                  'overview',
                  'interior',
                  'floorplan',
                  'payment',
                  'location',
                ] as const
              ).map((t) => (
                <button
                  key={t}
                  onClick={() => setActiveTab(t)}
                  aria-pressed={activeTab === t}
                  className={`text-xs capitalize px-3 py-1.5 rounded whitespace-nowrap ${
                    activeTab === t
                      ? 'bg-gold/20 text-gold'
                      : 'text-gray-500 hover:text-white'
                  }`}
                >
                  {t === 'floorplan' ? 'Floor Plan' : t}
                </button>
              ))}
            </div>

            {/* Tab content */}
            <div className='mb-6 min-h-[220px]'>
              {activeTab === 'overview' && (
                <div className='space-y-4'>
                  <p className='text-gray-400 text-sm leading-relaxed'>
                    {unit.description}
                  </p>
                  <div className='grid grid-cols-2 gap-3'>
                    <SpecCard label='Area' value={`${unit.area} sqm`} />
                    <SpecCard
                      label='Price'
                      value={`EGP ${Number(unit.price).toLocaleString()}`}
                    />
                    <SpecCard label='Frontage' value={unit.frontage} />
                    <SpecCard label='Orientation' value={unit.orientation} />
                    <SpecCard label='Floor' value={FLOOR_NAMES[unit.floorId] ?? unit.floorId} />
                    <SpecCard
                      label='Suggested'
                      value={unit.suggestedActivity.join(', ')}
                    />
                  </div>
                </div>
              )}

              {activeTab === 'interior' && (
                <div>
                  {/* Fake 360 viewer */}
                  <div className='relative h-48 rounded-lg overflow-hidden mb-3'>
                    <SmartImage
                      src={unit.images[activeImage]}
                      alt='Interior preview'
                      className='w-full h-full'
                      fallbackSeed={`${unit.code}-tour`}
                    />
                    {/* hotspots */}
                    {HOTSPOTS.map((h, i) => (
                      <button
                        key={h.id}
                        onClick={() => {
                          setHotspot(h);
                          setActiveImage(i % unit.images.length);
                        }}
                        aria-label={h.label}
                        style={{
                          left: `${20 + i * 30}%`,
                          top: `${40 + (i % 2) * 25}%`,
                        }}
                        className={`absolute w-5 h-5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 transition ${
                          hotspot.id === h.id
                            ? 'bg-gold border-gold scale-125'
                            : 'bg-gold/40 border-gold/80 hover:bg-gold/70'
                        }`}
                      />
                    ))}
                    <div className='absolute top-2 left-2 text-[10px] uppercase tracking-wider bg-black/60 px-2 py-1 rounded text-gold'>
                      360° Virtual Tour Preview
                    </div>
                  </div>
                  <p className='text-xs text-gold mb-3 font-medium'>
                    {hotspot.label}: {hotspot.caption}
                  </p>
                  <div className='grid grid-cols-3 gap-2'>
                    {unit.images.map((img, i) => (
                      <button
                        key={i}
                        onClick={() => setActiveImage(i)}
                        className={`h-20 w-full overflow-hidden rounded border transition ${
                          activeImage === i
                            ? 'border-gold'
                            : 'border-transparent opacity-70 hover:opacity-100'
                        }`}
                      >
                        <SmartImage
                          src={img}
                          alt={`Gallery ${i + 1}`}
                          className='h-full w-full'
                          fallbackSeed={`${unit.code}-${i}`}
                        />
                      </button>
                    ))}
                  </div>
                  <p className='text-[11px] text-gray-600 mt-2'>
                    * Demo virtual tour using placeholder assets.
                  </p>
                </div>
              )}

              {activeTab === 'floorplan' && (
                <div className='bg-white/5 p-4 rounded-lg'>
                  <svg viewBox='0 0 200 150' className='w-full'>
                    <rect
                      x='10'
                      y='10'
                      width='180'
                      height='130'
                      fill='none'
                      stroke='#D4AF37'
                      strokeWidth='2'
                    />
                    {/* internal partition */}
                    <line x1='10' y1='90' x2='130' y2='90' stroke='#D4AF37' strokeWidth='1' strokeDasharray='3 3' />
                    <line x1='130' y1='10' x2='130' y2='90' stroke='#D4AF37' strokeWidth='1' strokeDasharray='3 3' />
                    <text x='70' y='55' fill='#D4AF37' textAnchor='middle' fontSize='9'>
                      Showroom
                    </text>
                    <text x='165' y='55' fill='#D4AF37' textAnchor='middle' fontSize='9'>
                      Storage
                    </text>
                    <text x='70' y='120' fill='#666' textAnchor='middle' fontSize='7'>
                      → Corridor
                    </text>
                  </svg>
                  <p className='text-xs text-gray-500 mt-2 text-center'>
                    Indicative unit layout — {unit.area} sqm. Dimensions may vary.
                  </p>
                </div>
              )}

              {activeTab === 'payment' && (
                <div className='space-y-3'>
                  <PaymentRow label='Down Payment' value='10%' />
                  <PaymentRow label='Installments' value='Over 5 Years' />
                  <PaymentRow label='Maintenance Fee' value='8% (One-time)' />
                  <PaymentRow label='Delivery' value='Q4 2027 (placeholder)' />
                  <div className='text-xs text-gray-500 p-2 bg-gold/5 rounded'>
                    * Demo pricing. Actual prices subject to developer terms.
                  </div>
                </div>
              )}

              {activeTab === 'location' && (
                <ul className='space-y-2'>
                  {[
                    'Main entrance visibility',
                    'Near central escalators',
                    'High footfall zone',
                    'Accessible from parking',
                    `Ideal for ${unit.suggestedActivity.join(' / ')}`,
                  ].map((adv) => (
                    <li
                      key={adv}
                      className='flex items-center gap-2 text-sm text-gray-300'
                    >
                      <MapPin size={16} className='text-gold shrink-0' /> {adv}
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {/* Action buttons */}
            <div className='space-y-3'>
              <div className='grid grid-cols-2 gap-3'>
                <button
                  onClick={() => toggleFavorite(unit.id)}
                  aria-pressed={isFavorite}
                  className={`flex items-center justify-center gap-2 py-2.5 rounded text-sm transition ${
                    isFavorite
                      ? 'bg-red-500/20 text-red-400'
                      : 'glass hover:bg-white/10'
                  }`}
                >
                  <Heart size={16} fill={isFavorite ? 'currentColor' : 'none'} />
                  {isFavorite ? 'Saved' : 'Save'}
                </button>
                <button
                  onClick={() => toggleCompare(unit.id)}
                  aria-pressed={isComparing}
                  className={`flex items-center justify-center gap-2 py-2.5 rounded text-sm transition ${
                    isComparing
                      ? 'bg-gold/20 text-gold'
                      : 'glass hover:bg-white/10'
                  }`}
                >
                  <GitCompare size={16} />
                  {isComparing ? 'Comparing' : 'Compare'}
                </button>
              </div>

              {/* Status-specific primary CTA */}
              {unit.status === 'available' && (
                <button
                  onClick={() => onRequestInfo(unit)}
                  className='w-full btn-gold py-3 rounded font-bold text-sm flex items-center justify-center gap-2'
                >
                  <Phone size={16} /> Reserve / Request Details
                </button>
              )}
              {unit.status === 'reserved' && (
                <button
                  onClick={() => onRequestInfo(unit)}
                  className='w-full bg-amber-500 text-black py-3 rounded font-bold text-sm flex items-center justify-center gap-2 hover:bg-amber-400 transition'
                >
                  Join Waiting List
                </button>
              )}
              {unit.status === 'sold' && (
                <button
                  onClick={() => onRequestInfo(unit)}
                  className='w-full bg-gray-600 text-white py-3 rounded font-bold text-sm flex items-center justify-center gap-2 hover:bg-gray-500 transition'
                >
                  Ask for Similar Units
                </button>
              )}

              <div className='grid grid-cols-3 gap-2'>
                <button
                  onClick={() => onPdfDownload(unit)}
                  className='p-2 glass rounded flex flex-col items-center text-xs gap-1 hover:bg-white/10 transition'
                >
                  <Download size={16} className='text-gold' /> PDF
                </button>
                <button
                  onClick={handleShare}
                  className='p-2 glass rounded flex flex-col items-center text-xs gap-1 hover:bg-white/10 transition'
                >
                  <Share2 size={16} className='text-gold' /> Share
                </button>
                <a
                  href='https://wa.me/201000000000'
                  target='_blank'
                  rel='noreferrer'
                  className='p-2 glass rounded flex flex-col items-center text-xs gap-1 hover:bg-white/10 transition'
                >
                  <MessageCircle size={16} className='text-green-400' /> WhatsApp
                </a>
              </div>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function SpecCard({ label, value }: { label: string; value: string }) {
  return (
    <div className='bg-white/5 p-3 rounded-lg'>
      <div className='text-[10px] text-gray-500 uppercase tracking-wider'>
        {label}
      </div>
      <div className='text-sm text-white font-bold mt-1'>{value}</div>
    </div>
  );
}

function PaymentRow({ label, value }: { label: string; value: string }) {
  return (
    <div className='flex justify-between items-center bg-white/5 p-3 rounded'>
      <span className='text-gray-400 text-sm'>{label}</span>
      <span className='text-gold font-bold text-sm'>{value}</span>
    </div>
  );
}
