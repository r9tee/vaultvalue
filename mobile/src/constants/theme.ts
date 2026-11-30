/**
 * VaultedValue colors.
 *
 * One dark palette, used in both light and dark mode so the app always looks the same.
 *   background          #080808  near-black screen background
 *   backgroundElement   #1C1C1C  cards, inputs, panels
 *   backgroundSelected  #303030  borders, selected states
 *   accent              #58D6A7  emerald: primary actions, interactive elements, navigation
 *   gold                #D8B66A  gold: rare collectibles, premium features, brand accents
 *   text                #F4F4F5  main text
 *   textSecondary       #A0A0A6  softer text (not in the palette image, added for readability)
 */

import '@/global.css';

import { Platform } from 'react-native';

const palette = {
  text: '#F4F4F5',
  background: '#080808',
  backgroundElement: '#1C1C1C',
  backgroundSelected: '#303030',
  textSecondary: '#A0A0A6',
  accent: '#58D6A7',
  gold: '#D8B66A',
} as const;

export const Colors = {
  light: palette,
  dark: palette,
} as const;

export type ThemeColor = keyof typeof Colors.light & keyof typeof Colors.dark;

export const Fonts = Platform.select({
  ios: {
    /** iOS `UIFontDescriptorSystemDesignDefault` */
    sans: 'system-ui',
    /** iOS `UIFontDescriptorSystemDesignSerif` */
    serif: 'ui-serif',
    /** iOS `UIFontDescriptorSystemDesignRounded` */
    rounded: 'ui-rounded',
    /** iOS `UIFontDescriptorSystemDesignMonospaced` */
    mono: 'ui-monospace',
  },
  default: {
    sans: 'normal',
    serif: 'serif',
    rounded: 'normal',
    mono: 'monospace',
  },
  web: {
    sans: 'var(--font-display)',
    serif: 'var(--font-serif)',
    rounded: 'var(--font-rounded)',
    mono: 'var(--font-mono)',
  },
});

export const Spacing = {
  half: 2,
  one: 4,
  two: 8,
  three: 16,
  four: 24,
  five: 32,
  six: 64,
} as const;

export const BottomTabInset = Platform.select({ ios: 50, android: 80 }) ?? 0;
export const MaxContentWidth = 800;
