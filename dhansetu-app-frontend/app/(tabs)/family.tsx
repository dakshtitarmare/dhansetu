// Family tab — Parivar-Sync screen
import React from 'react';
import {
    View, Text, StyleSheet, ScrollView, TouchableOpacity, Dimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, { FadeInDown, FadeInRight } from 'react-native-reanimated';
import { router } from 'expo-router';
import { useThemeColors, Typography, Spacing, Radii, Gradients } from '../../src/theme';
import { MOCK_FAMILY } from '../../src/store';

const { width } = Dimensions.get('window');

function MemberCard({ member, index, colors }: { member: (typeof MOCK_FAMILY)[0]; index: number; colors: ReturnType<typeof useThemeColors> }) {
    const isAtRisk = member.risk_flags > 0;
    const initial = member.name.charAt(0).toUpperCase();

    return (
        <Animated.View entering={FadeInRight.delay(index * 60).springify()}>
            <TouchableOpacity activeOpacity={0.8} style={[styles.memberCard, { backgroundColor: colors.card, borderColor: isAtRisk ? colors.warning + '50' : colors.borderLight }]}>
                {/* Header row */}
                <View style={styles.memHeader}>
                    <View style={styles.memAvatarWrap}>
                        <LinearGradient colors={Gradients.purple} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.memAvatar}>
                            <Text style={styles.memInit}>{initial}</Text>
                        </LinearGradient>
                        <View style={[styles.roleBadge, { backgroundColor: colors.bg2 }]}>
                            <Text style={[styles.roleText, { color: colors.muted }]}>{member.role}</Text>
                        </View>
                    </View>
                    <View style={styles.memInfo}>
                        <Text style={[styles.memName, { color: colors.text }]}>{member.name}</Text>
                        <Text style={[styles.memPhone, { color: colors.muted }]}>{member.phone}</Text>
                    </View>

                    <TouchableOpacity style={[styles.manageBtn, { backgroundColor: colors.bg2, borderColor: colors.border }]} activeOpacity={0.7}>
                        <Text style={[styles.manageText, { color: colors.textSecondary }]}>Manage</Text>
                    </TouchableOpacity>
                </View>

                {/* Warning Banner */}
                {isAtRisk && (
                    <View style={[styles.riskBanner, { backgroundColor: colors.warningGlow, borderColor: colors.warning + '40' }]}>
                        <View style={[styles.riskDot, { backgroundColor: colors.warning }]} />
                        <Text style={[styles.riskText, { color: colors.warning }]}>{member.risk_flags} unread warning(s)</Text>
                    </View>
                )}

                {/* Spend Overview */}
                <View style={styles.spendRow}>
                    <View style={styles.spendCol}>
                        <Text style={[styles.spendLabel, { color: colors.muted }]}>Spent This Month</Text>
                        <Text style={[styles.spendVal, { color: colors.text }]}>₹{(member.spent).toLocaleString('en-IN')}</Text>
                    </View>
                    <View style={styles.spendDiv} />
                    <View style={styles.spendCol}>
                        <Text style={[styles.spendLabel, { color: colors.muted }]}>Budget Allocated</Text>
                        <Text style={[styles.spendVal, { color: colors.text }]}>₹{(member.budget).toLocaleString('en-IN')}</Text>
                    </View>
                </View>

                <View style={[styles.trackBar, { backgroundColor: colors.bg2 }]}>
                    <LinearGradient
                        colors={[colors.accent, colors.accentDark]}
                        start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}
                        style={[styles.trackFill, { width: `${Math.min((member.spent / member.budget) * 100, 100)}%` as any }]}
                    />
                </View>

                {/* Latest Activity Preview */}
                <View style={styles.activityBox}>
                    <Text style={[styles.activityLabel, { color: colors.mutedDark }]}>Latest Activity</Text>
                    {member.recent_activity.map((act, i) => {
                        const isAlert = act.type === 'alert';
                        return (
                            <View key={i} style={styles.actRow}>
                                <View style={[styles.actDot, { backgroundColor: isAlert ? colors.warning : colors.accent }]} />
                                <Text style={[styles.actText, { color: isAlert ? colors.warning : colors.textSecondary }]} numberOfLines={1}>
                                    {act.desc}
                                </Text>
                            </View>
                        );
                    })}
                </View>
            </TouchableOpacity>
        </Animated.View>
    );
}

export default function FamilyScreen() {
    const colors = useThemeColors();
    const totalFamilySpend = MOCK_FAMILY.reduce((acc, m) => acc + m.spent, 0);

    return (
        <SafeAreaView style={[styles.container, { backgroundColor: colors.bg }]} edges={['top']}>
            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>
                <Animated.View entering={FadeInDown.delay(50)} style={styles.header}>
                    <View>
                        <Text style={[styles.headerTitle, { color: colors.text }]}>Parivar Sync</Text>
                        <Text style={[styles.headerSub, { color: colors.muted }]}>Manage family linked accounts</Text>
                    </View>
                    <TouchableOpacity activeOpacity={0.8}>
                        <LinearGradient colors={[colors.accent, colors.accentDark]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={styles.addBtn}>
                            <Text style={styles.addBtnText}>+ Link Member</Text>
                        </LinearGradient>
                    </TouchableOpacity>
                </Animated.View>

                {/* Summary Card */}
                <Animated.View entering={FadeInDown.delay(100)} style={[styles.summaryCard, { backgroundColor: colors.card, borderColor: colors.borderLight }]}>
                    <Text style={[styles.summaryLabel, { color: colors.muted }]}>Combined Family Spend</Text>
                    <Text style={[styles.summaryVal, { color: colors.text }]}>₹{totalFamilySpend.toLocaleString('en-IN')}</Text>
                    <View style={styles.summaryBadges}>
                        <View style={[styles.badge, { backgroundColor: colors.accentGlow }]}>
                            <View style={[styles.badgeDot, { backgroundColor: colors.accent }]} />
                            <Text style={[styles.badgeText, { color: colors.accentDark }]}>All secured</Text>
                        </View>
                        <View style={[styles.badge, { backgroundColor: colors.bg2 }]}>
                            <Text style={[styles.badgeText, { color: colors.mutedDark }]}>3 Members</Text>
                        </View>
                    </View>
                </Animated.View>

                {/* Member List */}
                <Animated.View entering={FadeInDown.delay(150)}>
                    {MOCK_FAMILY.map((m, i) => <MemberCard key={m.id} member={m} index={i} colors={colors} />)}
                </Animated.View>

                <View style={{ height: 100 }} />
            </ScrollView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1 },
    scroll: { paddingHorizontal: Spacing.base },
    header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: Spacing.md, marginBottom: Spacing.sm },
    headerTitle: { fontFamily: Typography.fontBold, fontSize: Typography['2xl'], letterSpacing: -0.5 },
    headerSub: { fontFamily: Typography.fontBodyMedium, fontSize: Typography.sm, marginTop: 4 },
    addBtn: { paddingHorizontal: 14, paddingVertical: 10, borderRadius: Radii.full },
    addBtnText: { fontFamily: Typography.fontBold, fontSize: Typography.sm, color: '#fff' },

    summaryCard: {
        padding: Spacing.lg,
        borderRadius: Radii.lg,
        borderWidth: 1,
        marginBottom: Spacing.xl,
        alignItems: 'center',
        elevation: 2,
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 10,
    },
    summaryLabel: { fontFamily: Typography.fontBold, fontSize: 10, textTransform: 'uppercase', letterSpacing: 1, marginBottom: 8 },
    summaryVal: { fontFamily: Typography.fontBold, fontSize: 36, letterSpacing: -1, marginBottom: Spacing.md },
    summaryBadges: { flexDirection: 'row', gap: 10 },
    badge: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 12, paddingVertical: 6, borderRadius: Radii.full },
    badgeDot: { width: 6, height: 6, borderRadius: 3 },
    badgeText: { fontFamily: Typography.fontBold, fontSize: 11, letterSpacing: 0.5 },

    memberCard: {
        borderRadius: Radii.lg,
        borderWidth: 1,
        padding: Spacing.lg,
        marginBottom: Spacing.lg,
        elevation: 3,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.06,
        shadowRadius: 10,
    },
    memHeader: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: Spacing.lg },
    memAvatarWrap: { alignItems: 'center' },
    memAvatar: { width: 52, height: 52, borderRadius: 26, alignItems: 'center', justifyContent: 'center' },
    memInit: { fontFamily: Typography.fontBold, fontSize: 22, color: '#fff' },
    roleBadge: { position: 'absolute', bottom: -8, paddingHorizontal: 6, paddingVertical: 2, borderRadius: 8, borderWidth: 1, borderColor: 'transparent' /* Fallback */ },
    roleText: { fontFamily: Typography.fontBold, fontSize: 8, textTransform: 'uppercase' },
    memInfo: { flex: 1 },
    memName: { fontFamily: Typography.fontBold, fontSize: Typography.lg, marginBottom: 2 },
    memPhone: { fontFamily: Typography.fontBodyMedium, fontSize: Typography.xs },

    manageBtn: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: Radii.full, borderWidth: 1 },
    manageText: { fontFamily: Typography.fontBold, fontSize: 11 },

    riskBanner: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 12, paddingVertical: 8, borderRadius: Radii.sm, borderWidth: 1, marginBottom: Spacing.md },
    riskDot: { width: 8, height: 8, borderRadius: 4 },
    riskText: { fontFamily: Typography.fontBold, fontSize: Typography.xs },

    spendRow: { flexDirection: 'row', alignItems: 'center', marginBottom: Spacing.sm },
    spendCol: { flex: 1 },
    spendLabel: { fontFamily: Typography.fontBodyMedium, fontSize: 11, marginBottom: 4 },
    spendVal: { fontFamily: Typography.fontBold, fontSize: Typography.md },
    spendDiv: { width: 1, height: 30, backgroundColor: 'rgba(0,0,0,0.1)', marginHorizontal: Spacing.md }, // A soft hardcoded line, but flex mostly hides it if not visible

    trackBar: { height: 6, borderRadius: 3, overflow: 'hidden', marginBottom: Spacing.lg },
    trackFill: { height: '100%', borderRadius: 3 },

    activityBox: { marginTop: Spacing.xs, gap: 8 },
    activityLabel: { fontFamily: Typography.fontBold, fontSize: 10, textTransform: 'uppercase', letterSpacing: 1, marginBottom: 4 },
    actRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
    actDot: { width: 6, height: 6, borderRadius: 3 },
    actText: { flex: 1, fontFamily: Typography.fontBodyMedium, fontSize: Typography.sm },
});
