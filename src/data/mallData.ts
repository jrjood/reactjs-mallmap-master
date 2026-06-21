import type { Floor, MallUnit, UnitStatus, UnitType } from '../types';
import { loadUnitPatches } from '../utils/storage';

export const floors: Floor[] = [
  {
    id: 'basement',
    name: 'Basement',
    shortName: 'B',
    number: -1,
    description: 'Parking, services and compact kiosks',
  },
  {
    id: 'ground',
    name: 'Ground Floor',
    shortName: 'G',
    number: 1,
    description: 'Prime retail units on the main promenade',
  },
  {
    id: 'first',
    name: 'First Floor',
    shortName: '1',
    number: 2,
    description: 'Retail, clinics and escalator-facing shops',
  },
  {
    id: 'second',
    name: 'Second Floor',
    shortName: '2',
    number: 3,
    description: 'Offices, clinics and service units',
  },
  {
    id: 'roof',
    name: 'Roof / F&B Terrace',
    shortName: 'R',
    number: 4,
    description: 'Restaurants, cafes and terrace dining',
  },
];

const FLOOR_PREFIX: Record<string, string> = {
  basement: 'BA',
  ground: 'GR',
  first: 'F1',
  second: 'F2',
  roof: 'RF',
};

const typologies = [
  { id: 'studio-shop', name: 'Compact Shop', capacity: '1 zone', unitType: 'Retail' as UnitType },
  { id: 'retail-suite', name: 'Retail Suite', capacity: '2 zones', unitType: 'Retail' as UnitType },
  { id: 'corner-anchor', name: 'Corner Anchor', capacity: '3 zones', unitType: 'Retail' as UnitType },
  { id: 'clinic-office', name: 'Clinic Office', capacity: '2 rooms', unitType: 'Clinic' as UnitType },
  { id: 'terrace-fnb', name: 'Terrace F&B', capacity: 'F&B shell', unitType: 'F&B' as UnitType },
];
const activities = [
  'Fashion',
  'Electronics',
  'Cafe',
  'Restaurant',
  'Medical',
  'Corporate',
  'Services',
  'Beauty',
];
const orientations = ['North', 'South', 'East', 'West', 'Promenade'];

const placeholderImage = (code: string, variant: number): string =>
  `https://picsum.photos/seed/once-${code.toLowerCase()}-${variant}/900/650`;

function planShape(index: number, floorIndex: number) {
  const col = index % 19;
  const upperRow = index < 19;
  const x = 46 + col * 54;
  const y = upperRow ? 70 : 332;
  const wide = index % 6 === 0 ? 68 : 48;
  const tall = index % 5 === 0 ? 118 : 96;
  return {
    x,
    y: y + (floorIndex % 2) * 8,
    w: wide,
    h: tall,
  };
}

function statusFor(index: number, floorIndex: number): UnitStatus {
  const seed = index + floorIndex * 3;
  if (seed % 5 === 0) return 'available';
  if (seed % 7 === 0) return 'reserved';
  return 'sold';
}

export const generateUnits = (): MallUnit[] => {
  const units: MallUnit[] = [];

  floors.forEach((floor, floorIndex) => {
    const unitCount = floor.id === 'roof' ? 24 : floor.id === 'basement' ? 28 : 38;
    for (let i = 0; i < unitCount; i += 1) {
      const ordinal = i + 1;
      const code = `${FLOOR_PREFIX[floor.id]}-${ordinal.toString().padStart(2, '0')}`;
      const typology = typologies[(floorIndex + i) % typologies.length];
      const type = typology.unitType;
      const seed = floorIndex * 17 + i * 11;
      const area = 20 + ((seed * 13) % 118);
      const shape = planShape(i, floorIndex);
      const matrixFloor = floor.number < 0 ? 0 : floor.number;

      units.push({
        id: code,
        code,
        floorId: floor.id,
        floorNumber: matrixFloor,
        floorLabel: floor.name,
        type,
        typologyId: typology.id,
        typologyName: typology.name,
        status: statusFor(i, floorIndex),
        area,
        livingArea: Math.max(12, area - 8 - (i % 9)),
        capacityLabel: typology.capacity,
        price: 1_350_000 + ((seed * 97_000) % 11_000_000),
        paymentPlan: '10% down payment, installments over 5 years',
        frontage: `${3 + (i % 6)}.${i % 2 === 0 ? '0' : '5'} m`,
        orientation: orientations[i % orientations.length],
        suggestedActivity: [
          activities[i % activities.length],
          activities[(i + floorIndex + 3) % activities.length],
        ],
        description: `${typology.name} in Once Mall on ${floor.name}, planned as a commercial shell with clear corridor access, flexible frontage and live availability status.`,
        images: [
          placeholderImage(code, 1),
          placeholderImage(code, 2),
          placeholderImage(code, 3),
        ],
        matrix: {
          row: Math.max(1, floor.number),
          col: ordinal,
        },
        planShape: shape,
        facadePos: {
          x: 8 + (i % 10) * 8.5,
          y: 14 + (floorIndex * 15) + (i % 2) * 5,
          w: i % 6 === 0 ? 7 : 5.5,
          h: 8,
        },
        sitePlanPos: {
          x: 8 + (i % 20) * 4.2,
          y: 35 + floorIndex * 8 + (i % 2) * 4,
        },
        featured: i === 2 || i === 16 || (floor.id === 'roof' && i === 4),
        views: 20 + ((seed * 5) % 180),
      });
    }
  });

  return units;
};

export function loadUnits(): MallUnit[] {
  const base = generateUnits();
  const patches = loadUnitPatches();
  return base.map((u) => {
    const patch = patches[u.id];
    return patch ? { ...u, ...patch } : u;
  });
}
