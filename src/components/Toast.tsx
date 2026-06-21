import React, {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
} from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CheckCircle2, Info, XCircle, X } from 'lucide-react';

type ToastVariant = 'success' | 'info' | 'error';

interface ToastItem {
  id: number;
  message: string;
  variant: ToastVariant;
}

interface ToastContextValue {
  push: (message: string, variant?: ToastVariant) => void;
}

const ToastContext = createContext<ToastContextValue | null>(null);

const VARIANT_STYLES: Record<
  ToastVariant,
  { icon: React.ReactNode; ring: string }
> = {
  success: {
    icon: <CheckCircle2 size={18} className='text-green-600' />,
    ring: 'border-green-500',
  },
  info: {
    icon: <Info size={18} className='text-neutral-700' />,
    ring: 'border-neutral-400',
  },
  error: {
    icon: <XCircle size={18} className='text-red-600' />,
    ring: 'border-red-500',
  },
};

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const remove = useCallback((id: number) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const push = useCallback(
    (message: string, variant: ToastVariant = 'success') => {
      const id = Date.now() + Math.random();
      setToasts((prev) => [...prev, { id, message, variant }]);
      // auto-dismiss
      window.setTimeout(() => remove(id), 3200);
    },
    [remove],
  );

  const value = useMemo(() => ({ push }), [push]);

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div className='fixed bottom-6 right-6 z-[100] flex flex-col gap-3 pointer-events-none'>
        <AnimatePresence>
          {toasts.map((t) => {
            const style = VARIANT_STYLES[t.variant];
            return (
              <motion.div
                key={t.id}
                initial={{ opacity: 0, x: 60, scale: 0.9 }}
                animate={{ opacity: 1, x: 0, scale: 1 }}
                exit={{ opacity: 0, x: 60, scale: 0.9 }}
                transition={{ type: 'spring', stiffness: 320, damping: 26 }}
                className={`pointer-events-auto border bg-white ${style.ring} border-l-4 px-4 py-3 rounded-xl flex items-center gap-3 min-w-[240px] max-w-sm shadow-2xl`}
              >
                {style.icon}
                <span className='text-sm text-neutral-900 flex-1'>{t.message}</span>
                <button
                  onClick={() => remove(t.id)}
                  aria-label='Dismiss notification'
                  className='text-gray-500 hover:text-neutral-900 transition'
                >
                  <X size={14} />
                </button>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>
    </ToastContext.Provider>
  );
}

export function useToast(): ToastContextValue {
  const ctx = useContext(ToastContext);
  if (!ctx) {
    throw new Error('useToast must be used within a <ToastProvider>');
  }
  return ctx;
}
