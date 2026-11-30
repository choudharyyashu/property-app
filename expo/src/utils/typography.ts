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
    fontWeight: '400' as const,
  },
  body: {
    fontFamily: FontFamilies.regular,
    fontWeight: '400' as const,
  },

  // NOHEMI Medium (500) for labels and navigation, inputs, filter pills
  medium: {
    fontFamily: FontFamilies.medium,
    fontWeight: '500' as const,
  },
  label: {
    fontFamily: FontFamilies.medium,
    fontWeight: '500' as const,
  },
  nav: {
    fontFamily: FontFamilies.medium,
    fontWeight: '500' as const,
  },

  // NOHEMI Semibold (600) for card titles and buttons, stat values
  semiBold: {
    fontFamily: FontFamilies.semiBold,
    fontWeight: '600' as const,
  },
  cardTitle: {
    fontFamily: FontFamilies.semiBold,
    fontWeight: '600' as const,
  },
  button: {
    fontFamily: FontFamilies.semiBold,
    fontWeight: '600' as const,
  },

  // NOHEMI Bold (700) for page headings and dashboard titles
  bold: {
    fontFamily: FontFamilies.bold,
    fontWeight: '700' as const,
  },
  heading: {
    fontFamily: FontFamilies.bold,
    fontWeight: '700' as const,
  },
  dashboardTitle: {
    fontFamily: FontFamilies.bold,
    fontWeight: '700' as const,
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

  // On Android, combining a custom font file with fontWeight causes faux bolding and collapsed letter spacing
  if (Platform.OS === 'android') {
    delete enhanced.fontWeight;
    if (typeof enhanced.letterSpacing === 'number' && enhanced.letterSpacing < 0) {
      enhanced.letterSpacing = 0.2;
    }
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
