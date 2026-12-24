export type TableId = 'verde' | 'ardesia' | 'vino' | 'osteria' | 'marmo' | 'mare' | 'cotto' | 'quadretti';
/** Seamless textures in public/tables. `edge` is the colour around and under them. */
export const TABLES: { id: TableId; name: string; note: string; edge: string }[] = [
  { id: 'verde', name: 'Panno verde', note: 'Green felt', edge: '#113a30' },
  { id: 'ardesia', name: 'Ardesia', note: 'Ligurian slate', edge: '#232a2f' },
  { id: 'vino', name: 'Velluto', note: 'Wine red velvet', edge: '#3a0f18' },
  { id: 'osteria', name: 'Osteria', note: 'Old tavern wood', edge: '#2e1b10' },
  { id: 'marmo', name: 'Polcevera', note: 'Genoese green marble', edge: '#0e2621' },
  { id: 'mare', name: 'Mar Ligure', note: 'The Ligurian Sea', edge: '#0a2d42' },
  { id: 'cotto', name: 'Cotto', note: 'Terracotta tiles', edge: '#3d1f15' },
  { id: 'quadretti', name: 'Quadretti', note: 'Trattoria tablecloth', edge: '#430f14' },
];
export const tableById = (id: string) => TABLES.find(t => t.id === id) ?? TABLES[0]!;
export const tableUrl = (id: string) => `${import.meta.env.BASE_URL}tables/${id}.webp`;
