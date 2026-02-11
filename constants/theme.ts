/**
 * Below are the colors that are used in the app. The colors are defined in the light and dark mode.
 * There are many other ways to style your app. For example, [Nativewind](https://www.nativewind.dev/), [Tamagui](https://tamagui.dev/), [unistyles](https://reactnativeunistyles.vercel.app), etc.
 */

import { Platform } from 'react-native';

// Notion-style minimalist black and white theme
const tintColorLight = '#000';
const tintColorDark = '#fff';

export const Colors = {
  light: {
    text: '#000',
    textSecondary: '#787774',
    background: '#fff',
    backgroundSecondary: '#f7f6f3',
    border: '#e9e9e7',
    tint: tintColorLight,
    icon: '#787774',
    tabIconDefault: '#9b9a97',
    tabIconSelected: tintColorLight,
    cardBackground: '#fff',
    accent: '#000',
  },
  dark: {
    text: '#fff',
    textSecondary: '#9b9a97',
    background: '#191919',
    backgroundSecondary: '#2f2f2f',
    border: '#373737',
    tint: tintColorDark,
    icon: '#9b9a97',
    tabIconDefault: '#9b9a97',
    tabIconSelected: tintColorDark,
    cardBackground: '#2f2f2f',
    accent: '#fff',
  },
};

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
    sans: "system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif",
    serif: "Georgia, 'Times New Roman', serif",
    rounded: "'SF Pro Rounded', 'Hiragino Maru Gothic ProN', Meiryo, 'MS PGothic', sans-serif",
    mono: "SFMono-Regular, Menlo, Monaco, Consolas, 'Liberation Mono', 'Courier New', monospace",
  },
});
