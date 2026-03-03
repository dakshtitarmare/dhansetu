// Design System — DhanSetu
// Now supporting both Light and Dark modes!
import { useColorScheme } from 'react-native';

const sharedColors = {
    // Brand
    accent: '#10B981', // Emerald green
    accentDark: '#059669',
    accentGlow: 'rgba(16, 185, 129, 0.15)',
    accent2: '#4F46E5', // Indigo
    accent2Glow: 'rgba(79, 70, 229, 0.15)',

    // Semantic
    danger: '#EF4444', // Red
    dangerGlow: 'rgba(239, 68, 68, 0.15)',
    dangerDark: '#DC2626',
    warning: '#F59E0B', // Amber
    warningGlow: 'rgba(245, 158, 11, 0.15)',
    success: '#10B981',
    successGlow: 'rgba(16, 185, 129, 0.15)',

    // Accent palette
    gold: '#F59E0B',
    goldGlow: 'rgba(245, 158, 11, 0.15)',
    purple: '#7C3AED',
    purpleGlow: 'rgba(124, 58, 237, 0.15)',
    pink: '#EC4899',
    pinkGlow: 'rgba(236,72,153,0.15)',
    indigo: '#6366F1',
    indigoGlow: 'rgba(99, 102, 241, 0.15)',

    transparent: 'transparent',
    white: '#ffffff',
    black: '#000000',
};

const lightMode = {
    bg: '#F8F9FA',      // Soft off-white
    bg2: '#F1F5F9',     // Slate 50
    bg3: '#E2E8F0',     // Slate 200
    card: '#FFFFFF',    // Pure white cards
    card2: '#FFFFFF',

    border: '#E2E8F0',
    borderLight: '#F1F5F9',

    text: '#0F172A',         // Slate 900
    textSecondary: '#334155',// Slate 700
    muted: '#64748B',        // Slate 500
    mutedDark: '#94A3B8',    // Slate 400

    overlay: 'rgba(0,0,0,0.5)',
    overlayLight: 'rgba(0,0,0,0.2)',
};

const darkMode = {
    bg: '#0a0d14',
    bg2: '#0f1420',
    bg3: '#141926',
    card: '#161d2e',
    card2: '#1c2438',

    border: '#242d42',
    borderLight: '#2d3a52',

    text: '#e8ecf4',
    textSecondary: '#b8c2d4',
    muted: '#8892a4',
    mutedDark: '#5a6475',

    overlay: 'rgba(0,0,0,0.7)',
    overlayLight: 'rgba(0,0,0,0.4)',
};

// Default export is dark mode for backwards compatibility while we refactor, but we rely on a hook.
export const Colors = {
    ...sharedColors,
    ...darkMode,
};

export const useThemeColors = () => {
    const isDark = useColorScheme() === 'dark';
    return {
        ...sharedColors,
        ...(isDark ? darkMode : lightMode),
        isDark,
    };
};

export const Gradients = {
    accent: [sharedColors.accent, sharedColors.accent2] as [string, string],
    accentSoft: ['rgba(16, 185, 129,0.2)', 'rgba(79, 70, 229,0.1)'] as [string, string],
    danger: [sharedColors.danger, '#ff6b7a'] as [string, string],
    purple: [sharedColors.purple, sharedColors.pink] as [string, string],
    // Function to get dynamic gradients
    getCard: (isDark: boolean) => (isDark ? [darkMode.card, darkMode.card2] : [lightMode.card, lightMode.card2]) as [string, string],
    getDark: (isDark: boolean) => (isDark ? [darkMode.bg2, darkMode.bg] : [lightMode.bg, lightMode.bg2]) as [string, string],
};

export const Typography = {
    // Font families
    fontDisplay: 'Syne_800ExtraBold',
    fontBold: 'DMSans_700Bold', // Using DM Sans everywhere for Fintech clarity
    fontSemiBold: 'DMSans_600SemiBold',
    fontBody: 'DMSans_400Regular',
    fontBodyMedium: 'DMSans_500Medium',
    fontBodySemiBold: 'DMSans_600SemiBold',

    // Scale  
    xs: 11,
    sm: 13,
    base: 15,
    md: 17,
    lg: 19,
    xl: 22,
    '2xl': 26,
    '3xl': 32,
    '4xl': 40,
    '5xl': 48,
} as const;

export const Spacing = {
    xs: 4,
    sm: 8,
    md: 12,
    base: 16,
    lg: 20,
    xl: 24,
    '2xl': 32,
    '3xl': 40,
    '4xl': 48,
} as const;

export const Radii = {
    xs: 6,
    sm: 10,
    md: 16, // Softer radius for fintech look
    lg: 22,
    xl: 28,
    full: 999,
} as const;

export const Shadows = {
    soft: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.05,
        shadowRadius: 10,
        elevation: 2,
    },
    accent: {
        shadowColor: sharedColors.accent,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 16,
        elevation: 8,
    },
    card: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 8,
        elevation: 4,
    },
} as const;

// Category config
export const CATEGORIES = {
    Food: { color: sharedColors.warning, bg: sharedColors.warningGlow },
    Transport: { color: sharedColors.accent2, bg: sharedColors.accent2Glow },
    Bills: { color: sharedColors.indigo, bg: sharedColors.indigoGlow },
    Shopping: { color: sharedColors.pink, bg: 'rgba(236,72,153,0.15)' },
    Entertainment: { color: sharedColors.gold, bg: sharedColors.goldGlow },
    Health: { color: sharedColors.danger, bg: sharedColors.dangerGlow },
    Education: { color: sharedColors.purple, bg: sharedColors.purpleGlow },
    Savings: { color: sharedColors.accent, bg: sharedColors.accentGlow },
    Other: { color: '#64748B', bg: 'rgba(100,116,139,0.15)' },
} as const;
