// More tab — entry point to Budget, Voice, Subscriptions, Udhaar, Tax
import React from 'react';
import {
    View, Text, StyleSheet, ScrollView, TouchableOpacity, Switch,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, { FadeInDown, FadeInUp } from 'react-native-reanimated';
import { router } from 'expo-router';
import * as Haptics from 'expo-haptics';
import { useThemeColors, Typography, Spacing, Radii, Gradients } from '../../src/theme';
import { useAuthStore } from '../../src/store';

const MENU_GROUPS = [
    {
        title: 'Money Management',
        items: [
            { id: 'budget', label: 'Smart Budget', desc: 'Auto-categorize & set limits', route: '/budget', color: '#10B981' }, // Accent
            { id: 'udhaar', label: 'Udhaar Tracker', desc: 'Who owes you money?', route: '/udhaar', color: '#EC4899' }, // Pink
            { id: 'subs', label: 'Subscriptions', desc: 'Find hidden recurring charges', route: '/subscriptions', color: '#7C3AED' }, // Purple
        ]
    },
    {
        title: 'Advanced AI Tools',
        items: [
            { id: 'voice', label: 'Voice Accountant', desc: 'Log expenses by speaking', route: '/voice', color: '#F59E0B' }, // Gold
            { id: 'tax', label: 'Tax Insights', desc: 'Maximize your 80c deductions', route: '/tax', color: '#4F46E5' }, // Indigo
        ]
    }
];

function MenuItem({ item, index, colors }: { item: typeof MENU_GROUPS[0]['items'][0]; index: number; colors: ReturnType<typeof useThemeColors> }) {
    return (
        <Animated.View entering={FadeInUp.delay(50 + index * 50)}>
            <TouchableOpacity
                onPress={() => router.push(item.route as any)}
                activeOpacity={0.7}
                style={[styles.menuItem, { borderBottomColor: colors.borderLight }]}
            >
                <View style={[styles.menuIconWrap, { backgroundColor: item.color + '20' }]}>
                    <View style={[styles.menuIconDot, { backgroundColor: item.color }]} />
                </View>
                <View style={styles.menuTextWrap}>
                    <Text style={[styles.menuLabel, { color: colors.text }]}>{item.label}</Text>
                    <Text style={[styles.menuDesc, { color: colors.muted }]}>{item.desc}</Text>
                </View>
                <View style={[styles.chevron, { borderTopColor: colors.mutedDark, borderRightColor: colors.mutedDark }]} />
            </TouchableOpacity>
        </Animated.View>
    );
}

export default function MoreScreen() {
    const colors = useThemeColors();
    const { user, logout } = useAuthStore();
    const initial = user?.name ? user.name[0].toUpperCase() : 'U';

    const handleSignOut = () => {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        logout();
        router.replace('/(auth)/phone');
    };

    return (
        <SafeAreaView style={[styles.container, { backgroundColor: colors.bg }]} edges={['top']}>
            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>

                {/* Profile Card */}
                <Animated.View entering={FadeInDown.delay(50)}>
                    <LinearGradient
                        colors={Gradients.getCard(colors.isDark)}
                        style={[styles.profileCard, { borderColor: colors.border, shadowColor: colors.border }]}
                    >
                        <View style={styles.profileContent}>
                            <View style={[styles.avatar, { backgroundColor: colors.accent2 }]}>
                                <Text style={styles.avatarText}>{initial}</Text>
                            </View>
                            <View style={styles.profileText}>
                                <Text style={[styles.userName, { color: colors.text }]}>{user?.name ?? 'Guest User'}</Text>
                                <Text style={[styles.userPhone, { color: colors.muted }]}>+91 {user?.phone ?? '00000 00000'}</Text>
                                <View style={[styles.badgeContainer, { backgroundColor: colors.accentGlow }]}>
                                    <View style={[styles.badgeDot, { backgroundColor: colors.accent }]} />
                                    <Text style={[styles.badgeText, { color: colors.accentDark }]}>Verified Profile</Text>
                                </View>
                            </View>
                        </View>
                    </LinearGradient>
                </Animated.View>

                {/* Main Settings Group */}
                <Animated.View entering={FadeInDown.delay(100)} style={[styles.mainMenu, { backgroundColor: colors.card, borderColor: colors.border }]}>
                    {MENU_GROUPS.map((group, gIdx) => (
                        <View key={group.title} style={[styles.menuGroup, gIdx > 0 && { borderTopWidth: 8, borderTopColor: colors.bg2 }]}>
                            <Text style={[styles.groupTitle, { color: colors.mutedDark }]}>{group.title}</Text>
                            {group.items.map((item, i) => (
                                <MenuItem key={item.id} item={item} index={i} colors={colors} />
                            ))}
                        </View>
                    ))}
                </Animated.View>

                {/* App Status / Toggles */}
                <Animated.View entering={FadeInDown.delay(200)} style={[styles.appSettings, { backgroundColor: colors.card, borderColor: colors.border }]}>
                    <View style={[styles.settingRow, { borderBottomColor: colors.borderLight }]}>
                        <View style={styles.settingText}>
                            <Text style={[styles.menuLabel, { color: colors.text }]}>Biometric Lock</Text>
                            <Text style={[styles.menuDesc, { color: colors.muted }]}>Require FaceID to open</Text>
                        </View>
                        <Switch value={true} trackColor={{ true: colors.accent, false: colors.border }} />
                    </View>
                    <View style={styles.settingRow}>
                        <View style={styles.settingText}>
                            <Text style={[styles.menuLabel, { color: colors.text }]}>SMS Sync</Text>
                            <Text style={[styles.menuDesc, { color: colors.muted }]}>Auto track from messages</Text>
                        </View>
                        <Switch value={true} trackColor={{ true: colors.accent, false: colors.border }} />
                    </View>
                </Animated.View>

                <Animated.View entering={FadeInUp.delay(300)}>
                    <TouchableOpacity onPress={handleSignOut} activeOpacity={0.8} style={[styles.signOutBtn, { backgroundColor: colors.bg2, borderColor: colors.danger + '40' }]}>
                        <Text style={[styles.signOutText, { color: colors.dangerDark }]}>Log Out</Text>
                    </TouchableOpacity>
                </Animated.View>

                <Text style={[styles.version, { color: colors.muted }]}>DhanSetu v1.0.0 (Expo Router)</Text>

                <View style={{ height: 100 }} />
            </ScrollView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1 },
    scroll: { paddingHorizontal: Spacing.base, paddingTop: Spacing.lg },

    profileCard: {
        borderRadius: Radii.lg,
        padding: Spacing.lg,
        borderWidth: 1,
        marginBottom: Spacing.xl,
        elevation: 4,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.1,
        shadowRadius: 10,
    },
    profileContent: { flexDirection: 'row', alignItems: 'center', gap: Spacing.lg },
    avatar: { width: 64, height: 64, borderRadius: 32, alignItems: 'center', justifyContent: 'center' },
    avatarText: { fontFamily: Typography.fontBold, fontSize: 26, color: '#fff' },
    profileText: { flex: 1 },
    userName: { fontFamily: Typography.fontBold, fontSize: Typography.xl, marginBottom: 2 },
    userPhone: { fontFamily: Typography.fontBodyMedium, fontSize: Typography.sm, marginBottom: 8 },
    badgeContainer: { alignSelf: 'flex-start', flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 10, paddingVertical: 4, borderRadius: Radii.full },
    badgeDot: { width: 6, height: 6, borderRadius: 3 },
    badgeText: { fontFamily: Typography.fontBold, fontSize: 10, textTransform: 'uppercase', letterSpacing: 0.5 },

    mainMenu: {
        borderRadius: Radii.lg,
        borderWidth: 1,
        overflow: 'hidden',
        marginBottom: Spacing.xl,
        elevation: 2,
    },
    menuGroup: { paddingBottom: Spacing.sm },
    groupTitle: {
        fontFamily: Typography.fontBold,
        fontSize: 10,
        textTransform: 'uppercase',
        letterSpacing: 1,
        marginLeft: Spacing.lg,
        marginTop: Spacing.lg,
        marginBottom: Spacing.xs,
    },
    menuItem: { flexDirection: 'row', alignItems: 'center', paddingVertical: Spacing.md, paddingHorizontal: Spacing.lg, borderBottomWidth: 1 },
    menuIconWrap: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center', marginRight: Spacing.md },
    menuIconDot: { width: 12, height: 12, borderRadius: 6 },
    menuTextWrap: { flex: 1, gap: 2 },
    menuLabel: { fontFamily: Typography.fontBold, fontSize: Typography.md },
    menuDesc: { fontFamily: Typography.fontBodyMedium, fontSize: 11, lineHeight: 16 },
    chevron: { width: 8, height: 8, borderTopWidth: 2, borderRightWidth: 2, transform: [{ rotate: '45deg' }] },

    appSettings: {
        borderRadius: Radii.lg,
        borderWidth: 1,
        marginBottom: Spacing['2xl'],
        overflow: 'hidden',
    },
    settingRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: Spacing.md, paddingHorizontal: Spacing.lg, borderBottomWidth: 1 },
    settingText: { flex: 1 },

    signOutBtn: {
        height: 56,
        borderRadius: Radii.full,
        borderWidth: 1,
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: Spacing.xl,
    },
    signOutText: { fontFamily: Typography.fontBold, fontSize: Typography.base },

    version: { fontFamily: Typography.fontBodyMedium, fontSize: 11, textAlign: 'center', marginBottom: Spacing['3xl'] },
});
