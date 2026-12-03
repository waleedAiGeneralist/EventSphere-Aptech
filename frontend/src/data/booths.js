/** Booth grids. Replaced when GET /api/booths returns JSON. */
const COLS = [1, 2, 3, 5, 6, 7];

function hall({ expoId, hallName, prefix, rows, occupied = {}, reserved = [], maintenance = [] }) {
  const booths = [];
  let n = 1;
  for (let row = 1; row <= rows; row += 1) {
    for (const col of COLS) {
      const id = `${prefix}-${String(n).padStart(2, '0')}`;
      let status = 'available';
      let exhibitorId = null;
      if (occupied[id]) {
        status = 'occupied';
        exhibitorId = occupied[id];
      } else if (reserved.includes(id)) {
        status = 'reserved';
      } else if (maintenance.includes(id)) {
        status = 'maintenance';
      }
      booths.push({ id, expoId, hall: hallName, row, col, status, exhibitorId });
      n += 1;
    }
  }
  return booths;
}

export const booths = [
  ...hall({
    expoId: 'horizon-2027',
    hallName: 'Hall A',
    prefix: 'A',
    rows: 4,
    occupied: {
      'A-04': 'luma-pay',
      'A-07': 'portline',
      'A-11': 'kiln-and-co',
    },
    reserved: ['A-02', 'A-15'],
    maintenance: ['A-18', 'A-22'],
  }),
  ...hall({
    expoId: 'horizon-2027',
    hallName: 'Hall B',
    prefix: 'B',
    rows: 3,
    occupied: {
      'B-03': 'paperkite',
      'B-06': 'harbor-rye',
      'B-08': 'northspan',
      'B-14': 'atlas-row',
    },
    reserved: ['B-01', 'B-16'],
    maintenance: ['B-11'],
  }),
  ...hall({
    expoId: 'agriconnect-2027',
    hallName: 'Hall C',
    prefix: 'C',
    rows: 3,
    occupied: {
      'C-02': 'sahel-seed',
      'C-06': 'coldmile',
      'C-09': 'haraka-credit',
      'C-14': 'fieldnote',
    },
    reserved: ['C-04', 'C-16'],
    maintenance: ['C-12'],
  }),
  ...hall({
    expoId: 'northlight-2026',
    hallName: 'Exchange Hall',
    prefix: 'D',
    rows: 2,
    occupied: {
      'D-04': 'wardloop',
      'D-08': 'glasslane',
    },
    reserved: ['D-01'],
    maintenance: ['D-06'],
  }),
];

export const BOOTH_STATES = [
  { id: 'available', label: 'Available' },
  { id: 'reserved', label: 'Reserved' },
  { id: 'occupied', label: 'Occupied' },
  { id: 'maintenance', label: 'Maintenance' },
];
