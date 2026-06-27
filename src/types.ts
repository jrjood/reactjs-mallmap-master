export type UnitStatus = 'available' | 'reserved' | 'sold';
export type UnitType = 'Retail' | 'F&B' | 'Clinic' | 'Office' | 'Kiosk' | 'Commercial' | 'Medical';
export type ViewerMode = '3d' | 'unit-types' | 'floor' | '2d';

export interface MallUnit {
  id: string;
  code: string;
  floorId: string;
  floorNumber: number;
  floorLabel: string;
  type: UnitType;
  typologyId: string;
  typologyName: string;
  status: UnitStatus;
  area: number;
  livingArea: number;
  capacityLabel: string;
  price: number;
  paymentPlan: string;
  frontage: string;
  orientation: string;
  suggestedActivity: string[];
  description: string;
  images: string[];
  matrix: { row: number; col: number };
  planShape: { x: number; y: number; w: number; h: number };
  facadePos: { x: number; y: number; w: number; h: number };
  sitePlanPos: { x: number; y: number };
  /** Admin / sales flags */
  featured?: boolean;
  views?: number;
}

export interface Floor {
  id: string;
  name: string;
  shortName: string;
  number: number;
  description: string;
}

export interface UnitTypeSummary {
  id: string;
  typologyName: string;
  unitType: UnitType;
  capacityLabel: string;
  areaMin: number;
  areaMax: number;
  livingAreaMin: number;
  livingAreaMax: number;
  floors: Floor[];
  unitCount: number;
  representative: MallUnit;
}

/** Patch applied to a unit from the admin demo panel (persisted to localStorage). */
export interface UnitPatch {
  status?: UnitStatus;
  price?: number;
  featured?: boolean;
}
