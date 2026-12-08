export const colors = {
  paper: '#F7F2E7',
  surface: '#FFFDF8',
  ink: '#22201D',
  inkMuted: '#6B655C',
  primary: '#4B2A7B',
  primarySoft: '#E9E0F5',
  onPrimary: '#FFFFFF',
  gold: '#C9992E', // fills and icons only: too light for text on paper
  goldInk: '#7A5A10',
  success: '#2F6B45',
  danger: '#A3342B',
  grid: {
    cell: '#FFFFFF',
    block: '#161513',
    line: '#55504A',
    activeWord: '#E9E0F5',
    activeCell: '#F5D77A',
  },
} as const;

export const spacing = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24, xxl: 32 } as const;
export const radius = { sm: 6, md: 12, lg: 20, pill: 999 } as const;
export const borders = { hairline: 0.5, thin: 1, grid: 2 } as const;

export const typography = {
  title: { fontSize: 28, lineHeight: 34, fontWeight: '700' },
  heading: { fontSize: 20, lineHeight: 26, fontWeight: '700' },
  body: { fontSize: 16, lineHeight: 22, fontWeight: '400' },
  caption: { fontSize: 13, lineHeight: 18, fontWeight: '500' },
} as const;

export const shadows = {
  card: {
    shadowColor: '#22201D',
    shadowOpacity: 0.08,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 3,
  },
} as const;
