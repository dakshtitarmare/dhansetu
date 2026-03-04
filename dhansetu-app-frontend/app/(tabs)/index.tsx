// Dashboard — Home tab (Fintech Layout)
import React, { useEffect } from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    TouchableOpacity,
    RefreshControl,
    Dimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, {
    FadeInDown,
    FadeInRight,
    useSharedValue,
    useAnimatedStyle,
    withRepeat,
    withSequence,
    withTiming,
    interpolateColor,
} from 'react-native-reanimated';
import { router } from 'expo-router';
import * as Haptics from 'expo-haptics';
import { useThemeColors, Typography, Spacing, Radii, Gradients } from '../../src/theme';
import { useAuthStore, useAppStore, MOCK_TRANSACTIONS, MOCK_SUMMARY } from '../../src/store';
import { formatDistanceToNow } from 'date-fns';
import { triggerMockNotification } from '../../src/services/notificationService';

const { width } = Dimensions.get('window');

// Animated pulsing alert banner (Clean Fintech Version)
function AlertBanner({ onBlock, onDismiss, colors }: { onBlock: () => void; onDismiss: () => void; colors: ReturnType<typeof useThemeColors> }) {
    const borderProgress = useSharedValue(0);

    useEffect(() => {
        borderProgress.value = withRepeat(
            withSequence(withTiming(1, { duration: 1500 }), withTiming(0, { duration: 1500 })),
            -1,
        );
    }, []);

    const bannerStyle = useAnimatedStyle(() => ({
        backgroundColor: interpolateColor(
            borderProgress.value,
            [0, 1],
            [colors.dangerGlow, colors.card]
        ),
        borderColor: interpolateColor(
            borderProgress.value,
            [0, 1],
            [colors.danger, colors.danger + '40']
        ),
    }));

    return (
        <Animated.View style={[styles.alertBanner, bannerStyle]}>
            <View style={styles.alertLeft}>
                <View style={[styles.alertIcon, { backgroundColor: colors.danger }]}>
                    <Text style={{ color: colors.white, fontWeight: '900' }}>!</Text>
                </View>
                <View style={{ flex: 1 }}>
                    <Text style={[styles.alertTitle, { color: colors.dangerDark }]}>Suspicious Transfer Detected</Text>
                    <Text style={[styles.alertSub, { color: colors.textSecondary }]}>
                        ₹50,000 transfer to unknown number flagged.
                    </Text>
                </View>
            </View>
            <View style={styles.alertActions}>
                <TouchableOpacity onPress={onBlock} activeOpacity={0.8} style={[styles.blockBtn, { backgroundColor: colors.danger }]}>
                    <Text style={[styles.btnText, { color: colors.white }]}>Block</Text>
                </TouchableOpacity>
                <TouchableOpacity onPress={() => router.push('/(tabs)/fraud')} activeOpacity={0.8} style={[styles.reviewBtn, { borderColor: colors.border }]}>
                    <Text style={[styles.btnText, { color: colors.text }]}>Review</Text>
                </TouchableOpacity>
            </View>
        </Animated.View>
    );
}

// PhonePe / GPay style Quick Action Grid Item
function ActionButton({ label, color, glow, route, colors }: { label: string; color: string; glow: string; route: string; colors: ReturnType<typeof useThemeColors> }) {
    return (
        <TouchableOpacity
            activeOpacity={0.8}
            onPress={() => router.push(route as any)}
            style={styles.actionItem}
        >
            <View style={[styles.actionCircle, { backgroundColor: glow, borderColor: color + '20' }]}>
                {/* Visual Placeholder for Icon */}
                <View style={[styles.actionInnerShape, { backgroundColor: color }]} />
            </View>
            <Text style={[styles.actionLabel, { color: colors.textSecondary }]} numberOfLines={2}>
                {label}
            </Text>
        </TouchableOpacity>
    );
}

// Minimalist Transaction Row
function TxnRow({ txn, index, colors }: { txn: (typeof MOCK_TRANSACTIONS)[0]; index: number; colors: ReturnType<typeof useThemeColors> }) {
    const isSuspicious = txn.is_suspicious;
    const initial = txn.recipient[0].toUpperCase();

    return (
        <Animated.View entering={FadeInRight.delay(index * 60).springify()}>
            <TouchableOpacity activeOpacity={0.7} style={[styles.txnRow, { borderBottomColor: colors.borderLight }]}>
                <View style={[styles.txnAvatar, { backgroundColor: isSuspicious ? colors.dangerGlow : colors.bg2 }]}>
                    <Text style={[styles.txnInitial, { color: isSuspicious ? colors.danger : colors.text }]}>{initial}</Text>
                </View>

                <View style={styles.txnInfo}>
                    <Text style={[styles.txnName, { color: colors.text }]} numberOfLines={1}>{txn.recipient}</Text>
                    <Text style={[styles.txnMeta, { color: colors.muted }]}>
                        {formatDistanceToNow(new Date(txn.timestamp), { addSuffix: true })}
                    </Text>
                </View>

                <View style={styles.txnRight}>
                    <Text style={[styles.txnAmount, { color: isSuspicious ? colors.danger : colors.text }]}>
                        -{txn.amount >= 1000 ? `₹${(txn.amount / 1000).toFixed(1)}K` : `₹${txn.amount}`}
                    </Text>
                    {isSuspicious ? (
                        <Text style={[styles.txnStatus, { color: colors.danger }]}>Flagged</Text>
                    ) : (
                        <Text style={[styles.txnStatus, { color: colors.muted }]}>Success</Text>
                    )}
                </View>
            </TouchableOpacity>
        </Animated.View>
    );
}

export default function DashboardScreen() {
    const colors = useThemeColors();
    const user = useAuthStore((s) => s.user);
    const { activeAlert, alertCount, setActiveAlert, setAlertCount } = useAppStore();
    const [refreshing, setRefreshing] = React.useState(false);

    const handleBlock = () => {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
        setActiveAlert(false);
        setAlertCount(0);
    };

    const onRefresh = async () => {
        setRefreshing(true);
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        await new Promise((r) => setTimeout(r, 1200));
        setRefreshing(false);
    };

    const hour = new Date().getHours();
    const greeting = hour < 12 ? 'Good Morning,' : hour < 17 ? 'Good Afternoon,' : 'Good Evening,';

    // Spend percentage
    const spendPercent = Math.min((MOCK_SUMMARY.total_spent / 60000) * 100, 100);

    return (
        <SafeAreaView style={[styles.container, { backgroundColor: colors.bg }]} edges={['top']}>
            <ScrollView
                showsVerticalScrollIndicator={false}
                contentContainerStyle={styles.scroll}
                refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.accent} />}
            >
                {/* Header Profile Area (PhonePe Style) */}
                <Animated.View entering={FadeInDown.delay(50)} style={styles.header}>
                    <View style={styles.headerLeft}>
                        <TouchableOpacity style={[styles.avatar, { backgroundColor: colors.accent2 }]} activeOpacity={0.8}>
                            <Text style={styles.avatarText}>{(user?.name ?? 'U')[0].toUpperCase()}</Text>
                        </TouchableOpacity>
                        <View>
                            <Text style={[styles.greeting, { color: colors.muted }]}>{greeting}</Text>
                            <Text style={[styles.userName, { color: colors.text }]}>{user?.name ?? 'User'}</Text>
                        </View>
                    </View>
                    <TouchableOpacity style={[styles.notificationBtn, { backgroundColor: colors.card, borderColor: colors.border }]} activeOpacity={0.7}>
                        {/* Custom Notification Bell lines */}
                        <View style={[styles.bellTop, { backgroundColor: colors.text }]} />
                        <View style={[styles.bellBottom, { backgroundColor: colors.text }]} />
                        {activeAlert && <View style={[styles.bellBadge, { backgroundColor: colors.danger, borderColor: colors.card }]} />}
                    </TouchableOpacity>
                </Animated.View>

                {/* Main Visual: Monthly Spend Card */}
                <Animated.View entering={FadeInDown.delay(100)}>
                    <LinearGradient
                        colors={Gradients.getCard(colors.isDark)}
                        style={[styles.mainCard, { borderColor: colors.border, shadowColor: colors.isDark ? '#000' : colors.muted }]}
                    >
                        <View style={styles.cardHeader}>
                            <Text style={[styles.cardTitle, { color: colors.textSecondary }]}>Total Spend This Month</Text>
                            <View style={[styles.badge, { backgroundColor: colors.warningGlow }]}>
                                <Text style={[styles.badgeText, { color: colors.warning }]}>Budget 90%</Text>
                            </View>
                        </View>

                        <Text style={[styles.hugeAmount, { color: colors.text }]}>
                            ₹{(MOCK_SUMMARY.total_spent).toLocaleString('en-IN')}
                        </Text>

                        {/* Visual Progress/Graph Element */}
                        <View style={styles.trackerVisual}>
                            <View style={styles.trackerLabels}>
                                <Text style={[styles.trackerText, { color: colors.muted }]}>₹0</Text>
                                <Text style={[styles.trackerText, { color: colors.mutedDark }]}>Daily Est.</Text>
                                <Text style={[styles.trackerText, { color: colors.muted }]}>₹60K</Text>
                            </View>
                            <View style={[styles.progressBarBg, { backgroundColor: colors.bg2 }]}>
                                <LinearGradient
                                    colors={[colors.accent, colors.warning, colors.danger]}
                                    start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}
                                    style={[styles.progressBarFill, { width: `${spendPercent}%` as any }]}
                                />
                                <View style={[styles.progressTick, { left: `${spendPercent}%`, backgroundColor: colors.card }]} />
                            </View>
                        </View>
                    </LinearGradient>
                </Animated.View>

                {/* Alerts Positioned High appropriately */}
                {activeAlert && (
                    <Animated.View entering={FadeInDown.delay(150)}>
                        <AlertBanner onBlock={handleBlock} onDismiss={() => { setActiveAlert(false); setAlertCount(0); }} colors={colors} />
                    </Animated.View>
                )}

                {/* Quick Actions Grid (The Familiar UPI Setup) */}
                <Animated.View entering={FadeInDown.delay(200)} style={styles.section}>
                    <Text style={[styles.sectionTitle, { color: colors.text }]}>Money Operations</Text>
                    <View style={styles.grid}>
                        <ActionButton label="To Contact / UPI" color={colors.accent2} glow={colors.accent2Glow} route="/(tabs)/transactions" colors={colors} />
                        <ActionButton label="Check Fraud" color={colors.danger} glow={colors.dangerGlow} route="/(tabs)/fraud" colors={colors} />
                        <ActionButton label="Voice Expense" color={colors.purple} glow={colors.purpleGlow} route="/voice" colors={colors} />
                        <ActionButton label="To Self / Bank" color={colors.accent} glow={colors.accentGlow} route="/(tabs)/transactions" colors={colors} />
                    </View>
                </Animated.View>

                <Animated.View entering={FadeInDown.delay(250)} style={styles.section}>
                    <Text style={[styles.sectionTitle, { color: colors.text }]}>Family & Security</Text>
                    <View style={styles.grid}>
                        <ActionButton label="Parivar Sync" color={colors.gold} glow={colors.goldGlow} route="/(tabs)/family" colors={colors} />
                        <ActionButton label="Track Udhaar" color={colors.pink} glow={colors.pinkGlow} route="/udhaar" colors={colors} />
                        <ActionButton label="Manage Budget" color={colors.warning} glow={colors.warningGlow} route="/budget" colors={colors} />
                        <ActionButton label="Tax Insights" color={colors.indigo} glow={colors.indigoGlow} route="/tax" colors={colors} />
                    </View>
                </Animated.View>

                {/* 🔔 Demo: Simulate a payment notification (visible in Expo Go) */}
                <Animated.View entering={FadeInDown.delay(280)} style={styles.section}>
                    <Text style={[styles.sectionTitle, { color: colors.text }]}>Notification Demo</Text>
                    <TouchableOpacity
                        activeOpacity={0.8}
                        onPress={() => {
                            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
                            triggerMockNotification();
                        }}
                        style={[styles.demoBtn, { backgroundColor: colors.accentGlow, borderColor: colors.accent }]}
                    >
                        <Text style={[styles.demoBtnIcon]}>🔔</Text>
                        <View style={{ flex: 1 }}>
                            <Text style={[styles.demoBtnTitle, { color: colors.accent }]}>Simulate Payment Notification</Text>
                            <Text style={[styles.demoBtnSub, { color: colors.muted }]}>Tap to test the notification → category pipeline</Text>
                        </View>
                        <View style={[styles.demoArrow, { borderColor: colors.accent }]} />
                    </TouchableOpacity>
                </Animated.View>

                {/* Minimalist Transactions List */}
                <Animated.View entering={FadeInDown.delay(300)} style={styles.section}>
                    <View style={styles.sectionHeader}>
                        <Text style={[styles.sectionTitle, { color: colors.text, marginBottom: 0 }]}>Recent Transactions</Text>
                        <TouchableOpacity onPress={() => router.push('/(tabs)/transactions')} activeOpacity={0.7}>
                            <Text style={[styles.sectionLink, { color: colors.accent2 }]}>View All</Text>
                        </TouchableOpacity>
                    </View>

                    <View style={[styles.listCard, { backgroundColor: colors.card, borderColor: colors.borderLight }]}>
                        {MOCK_TRANSACTIONS.slice(0, 5).map((txn, i) => (
                            <TxnRow key={txn.id} txn={txn} index={i} colors={colors} />
                        ))}
                    </View>
                </Animated.View>

                <View style={{ height: 100 }} />
            </ScrollView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1 },
    scroll: { paddingHorizontal: Spacing.base, paddingTop: Spacing.base },

    // Header (PhonePe/GPay Style)
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: Spacing.lg,
    },
    headerLeft: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm },
    avatar: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
    avatarText: { fontFamily: Typography.fontBold, fontSize: 18, color: '#fff' },
    greeting: { fontFamily: Typography.fontBodyMedium, fontSize: Typography.xs },
    userName: { fontFamily: Typography.fontBold, fontSize: Typography.lg, letterSpacing: -0.5 },

    // Notification Bell Placeholder
    notificationBtn: { width: 44, height: 44, borderRadius: 22, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
    bellTop: { width: 14, height: 16, borderTopLeftRadius: 7, borderTopRightRadius: 7, marginBottom: 1 },
    bellBottom: { width: 4, height: 3, borderRadius: 2 },
    bellBadge: { position: 'absolute', top: 10, right: 12, width: 8, height: 8, borderRadius: 4, borderWidth: 1.5 },

    // Alert Banner
    alertBanner: { borderWidth: 1.5, borderRadius: Radii.lg, padding: Spacing.md, marginBottom: Spacing.lg, gap: Spacing.sm },
    alertLeft: { flexDirection: 'row', gap: Spacing.sm, alignItems: 'center' },
    alertIcon: { width: 24, height: 24, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
    alertTitle: { fontFamily: Typography.fontBold, fontSize: Typography.md, marginBottom: 2 },
    alertSub: { fontFamily: Typography.fontBodyMedium, fontSize: Typography.sm, lineHeight: 18 },
    alertActions: { flexDirection: 'row', gap: 10, marginTop: Spacing.sm },
    blockBtn: { flex: 1, height: 44, borderRadius: Radii.sm, alignItems: 'center', justifyContent: 'center' },
    reviewBtn: { flex: 1, height: 44, borderWidth: 1.5, borderRadius: Radii.sm, alignItems: 'center', justifyContent: 'center' },
    btnText: { fontFamily: Typography.fontBold, fontSize: Typography.sm },

    // Main Card
    mainCard: {
        borderRadius: Radii.lg,
        padding: Spacing.lg,
        paddingVertical: Spacing.xl,
        marginBottom: Spacing.lg,
        borderWidth: 1,
        elevation: 6,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.1,
        shadowRadius: 12,
    },
    cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: Spacing.xs },
    cardTitle: { fontFamily: Typography.fontBodyMedium, fontSize: Typography.sm },
    badge: { paddingHorizontal: 8, paddingVertical: 4, borderRadius: Radii.full },
    badgeText: { fontFamily: Typography.fontBold, fontSize: 10, letterSpacing: 0.5 },
    hugeAmount: {
        fontFamily: Typography.fontBold, // Clean DM Sans instead of funky Syne
        fontSize: 48,
        letterSpacing: -2,
        marginBottom: Spacing.xl,
    },

    // Visual Tracker
    trackerVisual: { marginTop: Spacing.xs },
    trackerLabels: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 },
    trackerText: { fontFamily: Typography.fontBodySemiBold, fontSize: 10 },
    progressBarBg: { height: 12, borderRadius: 6, overflow: 'hidden' },
    progressBarFill: { height: '100%', borderRadius: 6 },
    progressTick: { position: 'absolute', top: 0, bottom: 0, width: 4, marginLeft: -2, borderRadius: 2 },

    // Sections
    section: { marginBottom: Spacing.xl },
    sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: Spacing.md },
    sectionTitle: { fontFamily: Typography.fontBold, fontSize: Typography.lg, marginBottom: Spacing.md, letterSpacing: -0.3 },
    sectionLink: { fontFamily: Typography.fontBodySemiBold, fontSize: Typography.sm },

    // Demo button
    demoBtn: { flexDirection: 'row', alignItems: 'center', gap: Spacing.md, padding: Spacing.md, borderRadius: Radii.lg, borderWidth: 1.5 },
    demoBtnIcon: { fontSize: 24 },
    demoBtnTitle: { fontFamily: Typography.fontBold, fontSize: Typography.base, marginBottom: 2 },
    demoBtnSub: { fontFamily: Typography.fontBodyMedium, fontSize: Typography.xs },
    demoArrow: { width: 10, height: 10, borderTopWidth: 2, borderRightWidth: 2, transform: [{ rotate: '45deg' }] },

    // Grid System
    grid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', gap: 10 },
    actionItem: { width: (width - Spacing.base * 2 - 30) / 4, alignItems: 'center', gap: 8, marginBottom: 8 },
    actionCircle: { width: 56, height: 56, borderRadius: 28, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
    actionInnerShape: { width: 20, height: 20, borderRadius: 6 },
    actionLabel: { fontFamily: Typography.fontBodyMedium, fontSize: 11, textAlign: 'center', lineHeight: 14 },

    // List Style
    listCard: { borderRadius: Radii.lg, borderWidth: 1, paddingHorizontal: Spacing.md, paddingVertical: Spacing.sm },
    txnRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.md, paddingVertical: Spacing.md, borderBottomWidth: 1 },
    txnAvatar: { width: 40, height: 40, borderRadius: Radii.full, alignItems: 'center', justifyContent: 'center' },
    txnInitial: { fontFamily: Typography.fontBold, fontSize: 16 },
    txnInfo: { flex: 1, gap: 2 },
    txnName: { fontFamily: Typography.fontBold, fontSize: Typography.md },
    txnMeta: { fontFamily: Typography.fontBodyMedium, fontSize: 11 },
    txnRight: { alignItems: 'flex-end', gap: 4 },
    txnAmount: { fontFamily: Typography.fontBold, fontSize: Typography.md, letterSpacing: -0.5 },
    txnStatus: { fontFamily: Typography.fontBodyMedium, fontSize: 10 },
});
