/**
 * The SabiLearn look, in values. Same names and numbers as the website:
 * frontend/src/styles/tokens/colors.css. Rules for using them: DESIGN_RULES.md.
 */
export const color = {
  ink900: '#0E0E1A',
  ink700: '#35354A',
  ink500: '#6B6B80',
  /** On dark backgrounds only. */
  ink300: '#A9A9BC',
  ink100: '#DEDAD0',

  page: '#FAF9F7',
  card: '#FFFFFF',
  sunken: '#ECE8DF',
  line: '#DEDAD0',
  white: '#FFFFFF',

  /** The one next step on a screen. Never text or an icon on a light background. */
  gold: '#F8BE43',
  goldDark: '#F2A900',

  /** Where you are, and what you picked. */
  violet: '#5B4FE8',
  violetDark: '#4A3FD1',
  violetSoft: '#E7E3FB',

  success: '#0B6B4B',
  successSoft: '#D1FAE5',
  danger: '#B4232A',
  dangerSoft: '#FEE2E2',

  scrim: 'rgba(14, 14, 26, 0.55)',
  gridOnViolet: 'rgba(255, 255, 255, 0.13)',
} as const;

/** One family per weight: React Native cannot pick a weight from a family by itself. */
export const font = {
  text: 'InstrumentSans-Regular',
  italic: 'InstrumentSans-Italic',
  medium: 'InstrumentSans-Medium',
  semibold: 'InstrumentSans-SemiBold',
  /** Headlines, and prices: Instrument Sans has no naira sign. */
  headline: 'Bricolage-Bold',
  headlineHeavy: 'Bricolage-ExtraBold',
} as const;

export const radius = { control: 4, panel: 12 } as const;

/** Smallest comfortable touch target: 44 on iOS, 48 on Android. */
export const TOUCH = 48;

/** Side margin of a page. */
export const GUTTER = 20;
