// The only five UI colours on the site (spec section 4). The lamp's pale yellow is 3D lighting, not a token.
export const palette = {
  black: '#06070E',
  red: '#F6384D',
  ash: '#ACBDBA',
  wood: '#7A542E', // surfaces only: below text contrast on black
  orange: '#F58200',
} as const;

export type PaletteKey = keyof typeof palette;
