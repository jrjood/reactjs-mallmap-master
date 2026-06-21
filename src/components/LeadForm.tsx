import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Send, CheckCircle2 } from 'lucide-react';
import { useToast } from './Toast';
import { saveLead } from '../utils/storage';

interface Props {
  /** Unit code to pre-fill in the "interested unit" field. */
  presetUnit?: string;
}

interface FormState {
  name: string;
  phone: string;
  email: string;
  unitCode: string;
  message: string;
}

const EMPTY: FormState = {
  name: '',
  phone: '',
  email: '',
  unitCode: '',
  message: '',
};

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_RE = /^[+()\-\s\d]{7,20}$/;

/** Feature #15 — lead capture form. Validates, shows a toast, stores in localStorage. */
export default function LeadForm({ presetUnit }: Props) {
  const { push } = useToast();
  const [form, setForm] = useState<FormState>({
    ...EMPTY,
    unitCode: presetUnit ?? '',
  });
  const [errors, setErrors] = useState<Partial<Record<keyof FormState, string>>>(
    {},
  );

  // keep the unit field in sync when parent changes it
  React.useEffect(() => {
    if (presetUnit) setForm((f) => ({ ...f, unitCode: presetUnit }));
  }, [presetUnit]);

  const update = (key: keyof FormState, value: string) => {
    setForm((f) => ({ ...f, [key]: value }));
    setErrors((e) => ({ ...e, [key]: undefined }));
  };

  const validate = (): boolean => {
    const next: Partial<Record<keyof FormState, string>> = {};
    if (form.name.trim().length < 2) next.name = 'Please enter your name.';
    if (!PHONE_RE.test(form.phone.trim()))
      next.phone = 'Enter a valid phone number.';
    if (!EMAIL_RE.test(form.email.trim()))
      next.email = 'Enter a valid email address.';
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) {
      push('Please fix the highlighted fields.', 'error');
      return;
    }
    saveLead({
      id: `${Date.now()}`,
      name: form.name.trim(),
      phone: form.phone.trim(),
      email: form.email.trim(),
      unitCode: form.unitCode.trim(),
      message: form.message.trim(),
      createdAt: new Date().toISOString(),
    });
    push('Thank you! Our sales team will contact you soon.', 'success');
    setForm({ ...EMPTY, unitCode: presetUnit ?? '' });
  };

  return (
    <form onSubmit={handleSubmit} className='space-y-4' noValidate>
      <div className='grid sm:grid-cols-2 gap-4'>
        <Field
          label='Full Name'
          required
          error={errors.name}
        >
          <input
            type='text'
            value={form.name}
            onChange={(e) => update('name', e.target.value)}
            placeholder='John Doe'
            className='input'
            aria-invalid={!!errors.name}
          />
        </Field>
        <Field label='Phone' required error={errors.phone}>
          <input
            type='tel'
            value={form.phone}
            onChange={(e) => update('phone', e.target.value)}
            placeholder='+20 100 000 0000'
            className='input'
            aria-invalid={!!errors.phone}
          />
        </Field>
      </div>

      <Field label='Email' required error={errors.email}>
        <input
          type='email'
          value={form.email}
          onChange={(e) => update('email', e.target.value)}
          placeholder='you@example.com'
          className='input'
          aria-invalid={!!errors.email}
        />
      </Field>

      <Field label='Interested Unit'>
        <input
          type='text'
          value={form.unitCode}
          onChange={(e) => update('unitCode', e.target.value)}
          placeholder='e.g. GR-01 (leave blank for general inquiry)'
          className='input'
        />
      </Field>

      <Field label='Message'>
        <textarea
          value={form.message}
          onChange={(e) => update('message', e.target.value)}
          rows={3}
          placeholder='I would like to know more about this unit...'
          className='input resize-none'
        />
      </Field>

      <button
        type='submit'
        className='btn-gold w-full py-3 rounded-full font-bold text-sm flex items-center justify-center gap-2'
      >
        <Send size={16} /> Submit Inquiry
      </button>

      <p className='text-[11px] text-gray-600 flex items-center gap-1.5 justify-center'>
        <CheckCircle2 size={12} className='text-green-600' />
        Demo only - no data is sent. In production this connects to a CRM /
        email / WhatsApp.
      </p>

      <style>{`
        .input {
          width: 100%;
          background: #fff;
          border: 1px solid #d4d4d4;
          border-radius: 0.5rem;
          padding: 0.6rem 0.85rem;
          font-size: 0.875rem;
          outline: none;
          transition: border-color 0.2s, box-shadow 0.2s;
          color: #111;
        }
        .input::placeholder { color: #8a8a8a; }
        .input:focus {
          border-color: #111;
          box-shadow: 0 0 0 3px rgba(0,0,0,0.08);
        }
        .input[aria-invalid="true"] {
          border-color: rgba(248,113,113,0.6);
        }
      `}</style>
    </form>
  );
}

function Field({
  label,
  required,
  error,
  children,
}: {
  label: string;
  required?: boolean;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <label className='block'>
      <span className='block text-xs text-gray-600 mb-1.5 font-medium'>
        {label} {required && <span className='text-red-400'>*</span>}
      </span>
      {children}
      {error && (
        <motion.span
          initial={{ opacity: 0, y: -4 }}
          animate={{ opacity: 1, y: 0 }}
          className='block text-[11px] text-red-400 mt-1'
        >
          {error}
        </motion.span>
      )}
    </label>
  );
}
