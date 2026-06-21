import type { UnitPatch } from '../types';

/**
 * Tiny typed localStorage helpers.
 * Everything here is demo-only. In production these would be API calls to a
 * CMS / CRM / database (see README production upgrade notes).
 */

const KEYS = {
  favorites: 'once_mall_favorites',
  leads: 'once_mall_leads',
  unitPatches: 'once_mall_unit_patches',
} as const;

function read<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function write<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* storage full / unavailable — ignore in demo */
  }
}

/* ------------------------------- Favorites ------------------------------- */
export const loadFavorites = (): string[] => read<string[]>(KEYS.favorites, []);
export const saveFavorites = (ids: string[]): void =>
  write(KEYS.favorites, ids);

/* --------------------------------- Leads --------------------------------- */
export interface Lead {
  id: string;
  name: string;
  phone: string;
  email: string;
  unitCode: string;
  message: string;
  createdAt: string;
}

export const loadLeads = (): Lead[] => read<Lead[]>(KEYS.leads, []);
export const saveLead = (lead: Lead): void => {
  const leads = loadLeads();
  leads.unshift(lead);
  write(KEYS.leads, leads);
};

/* ----------------------------- Admin patches ----------------------------- */
/** Admin demo edits keyed by unit id. */
export const loadUnitPatches = (): Record<string, UnitPatch> =>
  read<Record<string, UnitPatch>>(KEYS.unitPatches, {});

export const saveUnitPatches = (patches: Record<string, UnitPatch>): void =>
  write(KEYS.unitPatches, patches);
