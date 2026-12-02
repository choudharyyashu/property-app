import { StyleSheet, Platform } from 'react-native';

export const FontFamilies = {
  regular: 'Nohemi-Regular',
  medium: 'Nohemi-Medium',
  semiBold: 'Nohemi-SemiBold',
  bold: 'Nohemi-Bold',
} as const;

export const Typography = {
  // NOHEMI Regular (400) for body text, descriptions, table cells
  regular: {
    fontFamily: FontFamilies.regular,
  },
  body: {
    fontFamily: FontFamilies.regular,
  },

  // NOHEMI Medium (500) for labels and navigation, inputs, filter pills
  medium: {
    fontFamily: FontFamilies.medium,
  },
  label: {
    fontFamily: FontFamilies.medium,
  },
  nav: {
    fontFamily: FontFamilies.medium,
  },

  // NOHEMI Semibold (600) for card titles and buttons, stat values
  semiBold: {
    fontFamily: FontFamilies.semiBold,
  },
  cardTitle: {
    fontFamily: FontFamilies.semiBold,
  },
  button: {
    fontFamily: FontFamilies.semiBold,
  },

  // NOHEMI Bold (700) for page headings and dashboard titles
  bold: {
    fontFamily: FontFamilies.bold,
  },
  heading: {
    fontFamily: FontFamilies.bold,
  },
  dashboardTitle: {
    fontFamily: FontFamilies.bold,
  },
} as const;

/**
 * Automatically maps text styles to the appropriate NOHEMI font weight.
 * - Bold (700, 800, 900, 'bold'): Page headings and dashboard titles -> Nohemi-Bold
 * - Semibold (600): Card titles, action buttons, stat values -> Nohemi-SemiBold
 * - Medium (500): Labels, inputs, navigation, filter pills -> Nohemi-Medium
 * - Regular (400, 'normal', or default text): Body text, table cells, descriptions -> Nohemi-Regular
 */
export function resolveNohemiStyle<T extends Record<string, any>>(style: T): T {
  if (!style || typeof style !== 'object') {
    return style;
  }

  // Preserve icon fonts (e.g. Ionicons, MaterialIcons, Feather)
  if (
    style.fontFamily &&
    !['system-ui', 'normal', 'sans-serif', 'Inter', 'Roboto', 'Arial', 'Segoe UI'].includes(
      style.fontFamily
    )
  ) {
    return style;
  }

  const weight = style.fontWeight !== undefined ? String(style.fontWeight).toLowerCase() : '';
  const isTextLike =
    style.fontSize !== undefined ||
    style.lineHeight !== undefined ||
    style.letterSpacing !== undefined ||
    style.textAlign !== undefined ||
    style.textTransform !== undefined ||
    style.textDecorationLine !== undefined ||
    weight !== '';

  if (!isTextLike) {
    return style;
  }

  let fontFamily: string = FontFamilies.regular;

  if (weight === '700' || weight === '800' || weight === '900' || weight === 'bold') {
    fontFamily = FontFamilies.bold;
  } else if (weight === '600') {
    fontFamily = FontFamilies.semiBold;
  } else if (weight === '500') {
    fontFamily = FontFamilies.medium;
  } else {
    fontFamily = FontFamilies.regular;
  }

  const enhanced: any = {
    ...style,
    fontFamily,
  };

  // Since each Nohemi weight is loaded as its own font file (Regular/Medium/SemiBold/Bold),
  // keeping fontWeight causes synthetic/faux bolding on Web, iOS, and Android.
  delete enhanced.fontWeight;
  if (typeof enhanced.letterSpacing === 'number' && enhanced.letterSpacing < 0) {
    enhanced.letterSpacing = Platform.OS === 'android' ? 0.2 : 0;
  }

  return enhanced;
}

// Hook into StyleSheet.create to ensure all created stylesheets automatically use NOHEMI
const originalStyleSheetCreate = StyleSheet.create;

(StyleSheet as any).create = function <T extends Record<string, any>>(styles: T): T {
  if (!styles || typeof styles !== 'object') {
    return originalStyleSheetCreate(styles as any);
  }

  const enhancedStyles: any = {};
  for (const key of Object.keys(styles)) {
    const item = (styles as any)[key];
    enhancedStyles[key] = resolveNohemiStyle(item);
  }

  return originalStyleSheetCreate(enhancedStyles);
};
