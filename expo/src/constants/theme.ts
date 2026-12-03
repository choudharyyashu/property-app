import '@/global.css';
import { Platform } from 'react-native';

export const FontFamilies = {
  regular: 'Nohemi-Regular',
  medium: 'Nohemi-Medium',
  semiBold: 'Nohemi-SemiBold',
  bold: 'Nohemi-Bold',
} as const;

export const WLLColors = {
  // Premium Sky Blue & White Glassmorphism Theme Tokens (MASTER SPECIFICATION)
  primaryBlue: '#1765F5',
  secondaryBlue: '#3B82F6',
  lightBlue: '#DBEAFE',
  pageBg: '#EFF6FF',
  cardBg: '#FFFFFF',
  navyPrimaryText: '#142B55',
  secondaryText: '#64748B',
  borderColor: '#D5E3FF',
  successGreen: '#059669',
  errorRed: '#EF4444',
  warningAmber: '#F59E0B',
  disabledBg: '#F1F5F9',

  // System & Structural Tokens
  mainBg: '#EFF6FF',
  surface: '#FFFFFF',
  surfaceSecondary: '#F8FAFF',
  surfaceHover: '#DBEAFE40',
  border: '#D5E3FF',
  borderLight: '#D5E3FF',
  
  // Typography Tokens
  textPrimary: '#142B55',
  textSecondary: '#64748B',
  textMuted: '#94A3B8',
  textInverse: '#FFFFFF',

  // Accent Tokens
  primaryAccent: '#1765F5',
  primaryAccentHover: '#1351C8',
  secondaryAccent: '#3B82F6',
  softAccentBg: '#DBEAFE',
  softAccentBorder: '#D5E3FF',

  // Status Colors (Strict semantic palette from Master Spec)
  success: '#059669',
  successBg: '#ECFDF5',
  successBorder: '#A7F3D0',
  warning: '#F59E0B',
  warningBg: '#FFFBEB',
  warningBorder: '#FDE68A',
  error: '#EF4444',
  errorBg: '#FEF2F2',
  errorBorder: '#FECACA',
  danger: '#EF4444',
  dangerBg: '#FEF2F2',

  // Compatibility Mappings
  navy: '#142B55',
  navyDark: '#0D1B36',
  navyMedium: '#142B55',
  navyLight: '#334155',
  orange: '#F59E0B',
  orangeBright: '#F59E0B',
  orangeGold: '#F59E0B',
  orangeLight: '#FFFBEB',
  orangeSoft: '#FFFBEB',
  skyBanner: '#1765F5',
  skyBg: '#DBEAFE',
  skySoft: '#EFF6FF',
  borderOrange: '#F59E0B',
  white: '#FFFFFF',
} as const;
