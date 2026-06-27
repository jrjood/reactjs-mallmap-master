import type { Floor, MallUnit, UnitStatus, UnitType } from '../types';
import { loadUnitPatches } from '../utils/storage';

export const floors: Floor[] = [
  {
    id: 'ground',
    name: 'Ground Floor',
    shortName: 'G',
    number: 0,
    description: 'Lower ground commercial frontage and anchor space',
  },
  {
    id: 'first',
    name: 'First Floor',
    shortName: '1',
    number: 1,
    description: 'Commercial units facing the main mall promenade',
  },
  {
    id: 'second',
    name: 'Second Floor',
    shortName: '2',
    number: 2,
    description: 'Office units with compact commercial layouts',
  },
  {
    id: 'third',
    name: 'Third Floor',
    shortName: '3',
    number: 3,
    description: 'Medical units and upper-floor services',
  },
];

const floorBySourceName: Record<string, Floor> = {
  'Lower Ground': floors[0],
  'First Floor': floors[1],
  'Second Floor': floors[2],
  'Third Floor': floors[3],
};

const activitiesByType: Record<UnitType, string[]> = {
  Retail: ['Fashion', 'Electronics'],
  'F&B': ['Cafe', 'Restaurant'],
  Clinic: ['Medical', 'Services'],
  Office: ['Corporate', 'Services'],
  Kiosk: ['Services', 'Beauty'],
  Commercial: ['Retail', 'Showroom'],
  Medical: ['Clinic', 'Consultation'],
};

const orientations = ['North', 'South', 'East', 'West', 'Promenade'];

const onceUnitRows = `code	type	status	floor	grossArea	totalArea	price
GL-0H	Commercial	Available	Lower Ground	1190	1190	202300000
C1-03	Commercial	Available	First Floor	36	36	6732000
C1-04	Commercial	Available	First Floor	43	43	8041000
C1-05	Commercial	Available	First Floor	31	31	5797000
C1-06	Commercial	Available	First Floor	30	30	5610000
C1-07	Commercial	Available	First Floor	31	31	5797000
C1-08	Commercial	Available	First Floor	53	53	9911000
C1-09	Commercial	Available	First Floor	23	23	4301000
C1-10	Commercial	Available	First Floor	34	34	6358000
C1-11	Commercial	Available	First Floor	30	30	5610000
C1-12	Commercial	Available	First Floor	38	38	7106000
C1-13	Commercial	Available	First Floor	31	31	5797000
C1-14	Commercial	Available	First Floor	53	53	9911000
C1-15	Commercial	Available	First Floor	54	54	10098000
C1-16	Commercial	Available	First Floor	31	31	5797000
C1-17	Commercial	Available	First Floor	30	30	5610000
C1-18	Commercial	Available	First Floor	31	31	5797000
C1-19	Commercial	Available	First Floor	43	43	8041000
A2-01	Office	Available	Second Floor	24	24	3060000
A2-02	Office	Available	Second Floor	36	36	4590000
A2-03	Office	Available	Second Floor	43	43	6030750
A2-04	Office	Available	Second Floor	31	31	4347750
A2-05	Office	Available	Second Floor	30	30	4207500
A2-06	Office	Available	Second Floor	31	31	4347750
A2-07	Office	Available	Second Floor	53	53	7433250
A2-08	Office	Available	Second Floor	63	63	8835750
A2-09	Office	Available	Second Floor	30	30	4207500
A2-10	Office	Available	Second Floor	38	38	5329500
A2-11	Office	Available	Second Floor	31	31	4347750
A2-12	Office	Available	Second Floor	53	53	7433250
A2-14	Office	Available	Second Floor	54	54	7573500
A2-15	Office	Available	Second Floor	31	31	4347750
A2-16	Office	Available	Second Floor	49	49	6872250
M3-01	Medical	Available	Third Floor	24	24	3060000
M3-03	Medical	Available	Third Floor	36	36	4590000
M3-04	Medical	Available	Third Floor	45	45	5737500
M3-06	Medical	Available	Third Floor	32	32	4080000
M3-07	Medical	Available	Third Floor	31	31	3952500
M3-08	Medical	Available	Third Floor	53	53	6757500
M3-09	Medical	Available	Third Floor	63	53	8032500
M3-10	Medical	Available	Third Floor	30	63	3825000
M3-11	Medical	Available	Third Floor	38	30	4845000
M3-12	Medical	Available	Third Floor	31	38	3952500
M3-15	Medical	Available	Third Floor	30	30	3825000
M3-16	Medical	Available	Third Floor	31	31	3952500
M3-17	Medical	Available	Third Floor	43	43	5482500`;

const placeholderImage = (code: string, variant: number): string =>
  `https://picsum.photos/seed/once-${code.toLowerCase()}-${variant}/900/650`;

function demoStatus(index: number): UnitStatus {
  const ordinal = index + 1;
  if (ordinal % 7 === 0) return 'sold';
  if (ordinal % 5 === 0) return 'reserved';
  return 'available';
}

function planShape(index: number, floorIndex: number) {
  const col = index % 12;
  const row = Math.floor(index / 12);
  return {
    x: 42 + col * 78,
    y: 68 + row * 126 + (floorIndex % 2) * 6,
    w: index % 5 === 0 ? 72 : 60,
    h: index % 4 === 0 ? 104 : 92,
  };
}

function parseRows() {
  return onceUnitRows
    .trim()
    .split('\n')
    .slice(1)
    .map((line) => {
      const [code, type, status, floor, grossArea, totalArea, price] = line.split('\t');
      return {
        code,
        type: type as UnitType,
        status,
        floor,
        grossArea: Number(grossArea),
        totalArea: Number(totalArea),
        price: Number(price),
      };
    });
}

export const generateUnits = (): MallUnit[] => {
  const floorCounts = new Map<string, number>();

  return parseRows().map((row, index) => {
    const floor = floorBySourceName[row.floor] ?? floors[0];
    const floorIndex = floors.findIndex((item) => item.id === floor.id);
    const floorOrdinal = (floorCounts.get(floor.id) ?? 0) + 1;
    floorCounts.set(floor.id, floorOrdinal);
    const shape = planShape(floorOrdinal - 1, floorIndex);
    const activities = activitiesByType[row.type] ?? activitiesByType.Commercial;

    return {
      id: row.code,
      code: row.code,
      floorId: floor.id,
      floorNumber: floor.number,
      floorLabel: floor.name,
      type: row.type,
      typologyId: `${row.type.toLowerCase()}-unit`,
      typologyName: `${row.type} Unit`,
      status: demoStatus(index),
      area: row.totalArea || row.grossArea,
      livingArea: row.grossArea,
      capacityLabel: row.type === 'Medical' ? 'Clinic shell' : `${row.type} shell`,
      price: row.price,
      paymentPlan: 'Price after 15% discount, installments by sales plan',
      frontage: `${3 + (floorOrdinal % 7)}.${floorOrdinal % 2 === 0 ? '0' : '5'} m`,
      orientation: orientations[index % orientations.length],
      suggestedActivity: activities,
      description: `${row.type} space in Once Mall on ${floor.name}, imported from the Once availability sheet with demo availability status.`,
      images: [
        placeholderImage(row.code, 1),
        placeholderImage(row.code, 2),
        placeholderImage(row.code, 3),
      ],
      matrix: {
        row: floor.number,
        col: floorOrdinal,
      },
      planShape: shape,
      facadePos: {
        x: 12 + (floorOrdinal % 10) * 7.6,
        y: 24 + floorIndex * 14 + (floorOrdinal % 2) * 4,
        w: floorOrdinal % 6 === 0 ? 7 : 5.8,
        h: 7.5,
      },
      sitePlanPos: {
        x: 8 + (floorOrdinal % 20) * 4.2,
        y: 34 + floorIndex * 8 + (floorOrdinal % 2) * 4,
      },
      featured: index === 0 || floorOrdinal === 3,
      views: 20 + ((index * 13) % 180),
    };
  });
};

export function loadUnits(): MallUnit[] {
  const base = generateUnits();
  const patches = loadUnitPatches();
  return base.map((u) => {
    const patch = patches[u.id];
    return patch ? { ...u, ...patch } : u;
  });
}
