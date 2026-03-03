// Fraud tab — Vitt-Rakshak screen
import React, { useState } from 'react';
import {
    View, Text, StyleSheet, ScrollView, TouchableOpacity,
    TextInput, Dimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, {
    FadeInDown, FadeInRight,
    useSharedValue, useAnimatedStyle, withTiming, withSpring,
} from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
import { router } from 'expo-router';
import { useThemeColors, Typography, Spacing, Radii, Gradients } from '../../src/theme';
import { MOCK_FRAUD_ALERTS, useAppStore } from '../../src/store';

const { width } = Dimensions.get('window');

// Helper to determine risk colors per alert since they depend on the theme Hook now
const getRiskConfig = (level: string, colors: ReturnType<typeof useThemeColors>) => {
    switch (level) {
        case 'critical': return { color: colors.danger, bg: colors.dangerGlow, label: 'Critical Risk' };
        case 'high': return { color: colors.danger, bg: colors.dangerGlow, label: 'High Risk' };
        case 'medium': return { color: colors.warning, bg: colors.warningGlow, label: 'Medium Risk' };
        default: return { color: colors.accent, bg: colors.accentGlow, label: 'Low Risk' };
    }
};

// Risk meter arc
function RiskMeter({ score, colors }: { score: number; colors: ReturnType<typeof useThemeColors> }) {
    const clamp = Math.min(Math.max(score, 0), 100);
    const color = clamp >= 80 ? colors.danger : clamp >= 50 ? colors.warning : colors.accent;

    return (
        <View style={[meterStyles.wrap, { backgroundColor: colors.bg2 }]}>
            <View style={[meterStyles.track, { backgroundColor: colors.card }]}>
                <LinearGradient
                    colors={[colors.accent, colors.warning, colors.danger]}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 0 }}
                    style={[meterStyles.fill, { width: `${clamp}%` as any }]}
                />
            </View>
            <View style={meterStyles.scoreWrap}>
                <Text style={[meterStyles.scoreNum, { color }]}>{clamp}</Text>
                <Text style={[meterStyles.scoreLabel, { color: colors.muted }]}>Risk Score</Text>
            </View>
        </View>
    );
}

const meterStyles = StyleSheet.create({
    wrap: { borderRadius: Radii.md, padding: Spacing.md, marginBottom: Spacing.md },
    track: { height: 10, borderRadius: 5, overflow: 'hidden', marginBottom: 12 },
    fill: { height: '100%', borderRadius: 5 },
    scoreWrap: { flexDirection: 'row', alignItems: 'baseline', gap: 6 },
    scoreNum: { fontFamily: Typography.fontBold, fontSize: Typography['3xl'] },
    scoreLabel: { fontFamily: Typography.fontBodyMedium, fontSize: Typography.sm },
});

// Single fraud alert card
function AlertCard({ alert, index, colors }: { alert: (typeof MOCK_FRAUD_ALERTS)[0]; index: number; colors: ReturnType<typeof useThemeColors> }) {
    const cfg = getRiskConfig(alert.risk_level, colors);
    const { setActiveAlert, setAlertCount } = useAppStore();

    const handleBlock = () => {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
        setActiveAlert(false);
        setAlertCount(0);
    };

    return (
        <Animated.View entering={FadeInRight.delay(index * 80).springify()}>
            <View style={[styles.alertCard, { borderColor: colors.borderLight, backgroundColor: colors.card, shadowColor: colors.border }]}>
                {/* Top status indicator line */}
                <View style={[styles.sevBar, { backgroundColor: cfg.color }]} />

                <View style={styles.alertCardInner}>
                    {/* Header row */}
                    <View style={styles.alertCardHeader}>
                        <View style={[styles.sevPill, { backgroundColor: cfg.bg }]}>
                            <View style={[styles.sevDot, { backgroundColor: cfg.color }]} />
                            <Text style={[styles.sevLabel, { color: cfg.color }]}>{cfg.label.toUpperCase()}</Text>
                        </View>
                        <Text style={[styles.alertAmt, { color: colors.text }]}>
                            ₹{alert.amount >= 1000 ? `${(alert.amount / 1000).toFixed(0)}K` : alert.amount}
                        </Text>
                    </View>

                    {/* Recipient */}
                    <Text style={[styles.alertRecipient, { color: colors.textSecondary }]}>{alert.recipient}</Text>

                    {/* Reasons */}
                    <View style={styles.reasonList}>
                        {alert.reasons.map((r, i) => (
                            <View key={i} style={styles.reasonRow}>
                                <View style={[styles.reasonDot, { backgroundColor: cfg.color }]} />
                                <Text style={[styles.reasonText, { color: colors.muted }]}>{r}</Text>
                            </View>
                        ))}
                    </View>

                    <RiskMeter score={alert.risk_score} colors={colors} />

                    {/* Recommendation */}
                    <View style={[styles.recBox, { backgroundColor: colors.bg }]}>
                        <Text style={[styles.recLabel, { color: colors.mutedDark }]}>Recommendation</Text>
                        <Text style={[styles.recText, { color: colors.textSecondary }]}>{alert.recommendation}</Text>
                    </View>

                    {/* Actions */}
                    <View style={styles.actionRow}>
                        <TouchableOpacity onPress={handleBlock} activeOpacity={0.85} style={[styles.blockBtn, { backgroundColor: colors.danger }]}>
                            <Text style={styles.blockText}>Block User</Text>
                        </TouchableOpacity>
                        <TouchableOpacity activeOpacity={0.8} style={[styles.callBtn, { borderColor: colors.border }]}>
                            <Text style={[styles.callText, { color: colors.text }]}>Review Request</Text>
                        </TouchableOpacity>
                    </View>

                    {alert.family_notified && (
                        <View style={styles.notifiedBadge}>
                            <View style={[styles.notifiedDot, { backgroundColor: colors.accent }]} />
                            <Text style={[styles.notifiedText, { color: colors.textSecondary }]}>Family notified securely</Text>
                        </View>
                    )}
                </View>
            </View>
        </Animated.View>
    );
}

// Fraud check form
function FraudCheckForm({ colors }: { colors: ReturnType<typeof useThemeColors> }) {
    const [recipient, setRecipient] = useState('');
    const [amount, setAmount] = useState('');
    const [result, setResult] = useState<null | { safe: boolean; score: number }>(null);

    const check = async () => {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
        const amt = parseFloat(amount);
        const isRisky = amt > 10000 || recipient.startsWith('+91') || recipient.includes('@ybl') || recipient.includes('@paytm');
        const score = isRisky ? Math.round(60 + Math.random() * 35) : Math.round(Math.random() * 30);
        setResult({ safe: !isRisky, score });
    };

    return (
        <View style={[styles.checkCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Text style={[styles.checkTitle, { color: colors.text }]}>Check a Transaction</Text>

            <View style={styles.checkField}>
                <Text style={[styles.checkLabel, { color: colors.muted }]}>Recipient VPA or Number</Text>
                <TextInput
                    style={[styles.checkInput, { backgroundColor: colors.bg, borderColor: colors.border, color: colors.text }]}
                    value={recipient}
                    onChangeText={setRecipient}
                    placeholder="e.g. rohit@axis"
                    placeholderTextColor={colors.mutedDark}
                    selectionColor={colors.accent}
                    autoCapitalize="none"
                />
            </View>

            <View style={styles.checkField}>
                <Text style={[styles.checkLabel, { color: colors.muted }]}>Amount</Text>
                <TextInput
                    style={[styles.checkInput, { backgroundColor: colors.bg, borderColor: colors.border, color: colors.text }]}
                    value={amount}
                    onChangeText={setAmount}
                    placeholder="₹0"
                    placeholderTextColor={colors.mutedDark}
                    keyboardType="numeric"
                    selectionColor={colors.accent}
                />
            </View>

            <TouchableOpacity onPress={check} activeOpacity={0.85}>
                <LinearGradient colors={[colors.accent, colors.accentDark]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={styles.checkBtn}>
                    <Text style={styles.checkBtnText}>Analyse Risk</Text>
                </LinearGradient>
            </TouchableOpacity>

            {result && (
                <Animated.View
                    entering={FadeInDown.springify()}
                    style={[styles.resultBox, { borderColor: result.safe ? colors.accent + '40' : colors.danger + '40', backgroundColor: result.safe ? colors.accentGlow : colors.dangerGlow }]}
                >
                    <View style={[styles.resultDot, { backgroundColor: result.safe ? colors.accent : colors.danger }]} />
                    <View>
                        <Text style={[styles.resultStatus, { color: result.safe ? colors.accent : colors.danger }]}>
                            {result.safe ? 'Appears Safe' : 'Potentially Fraudulent'}
                        </Text>
                        <Text style={[styles.resultScore, { color: colors.muted }]}>AI Risk Score: {result.score}/100</Text>
                    </View>
                </Animated.View>
            )}
        </View>
    );
}

export default function FraudScreen() {
    const colors = useThemeColors();
    const stats = [
        { label: 'Saved vs Scams', value: '₹50K', color: colors.danger },
        { label: 'Alerts Active', value: '1', color: colors.warning },
        { label: 'Safe Transfers', value: '23', color: colors.accent },
    ];

    return (
        <SafeAreaView style={[styles.container, { backgroundColor: colors.bg }]} edges={['top']}>
            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>
                <Animated.View entering={FadeInDown.delay(50)} style={styles.header}>
                    <Text style={[styles.headerTitle, { color: colors.text }]}>Fraud Shield</Text>
                    <Text style={[styles.headerSub, { color: colors.muted }]}>AI-powered monitoring across your money</Text>
                </Animated.View>

                {/* Stats row */}
                <Animated.View entering={FadeInDown.delay(100)} style={[styles.statsRow, { backgroundColor: colors.card, borderColor: colors.borderLight }]}>
                    {stats.map((s, i) => (
                        <View key={i} style={styles.statItem}>
                            <Text style={[styles.statValue, { color: colors.text }]}>{s.value}</Text>
                            <Text style={[styles.statLabel, { color: colors.muted }]}>{s.label}</Text>
                        </View>
                    ))}
                </Animated.View>

                {/* Active alerts */}
                <Animated.View entering={FadeInDown.delay(150)}>
                    <Text style={[styles.sectionTitle, { color: colors.text }]}>Actions Required</Text>
                    {MOCK_FRAUD_ALERTS.length === 0 ? (
                        <View style={styles.noAlerts}>
                            <View style={[styles.noAlertsIcon, { backgroundColor: colors.accentGlow, borderColor: colors.accent + '30' }]} />
                            <Text style={[styles.noAlertsText, { color: colors.muted }]}>No active fraud alerts. Your funds are secure.</Text>
                        </View>
                    ) : (
                        MOCK_FRAUD_ALERTS.map((a, i) => <AlertCard key={a.id} alert={a} index={i} colors={colors} />)
                    )}
                </Animated.View>

                {/* Manual check */}
                <Animated.View entering={FadeInDown.delay(250)} style={{ marginTop: Spacing.xl }}>
                    <FraudCheckForm colors={colors} />
                </Animated.View>

                <View style={{ height: 100 }} />
            </ScrollView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1 },
    scroll: { paddingHorizontal: Spacing.base },
    header: { paddingVertical: Spacing.md },
    headerTitle: { fontFamily: Typography.fontBold, fontSize: Typography['2xl'], letterSpacing: -0.5 },
    headerSub: { fontFamily: Typography.fontBodyMedium, fontSize: Typography.sm, marginTop: 4 },

    statsRow: {
        flexDirection: 'row',
        borderWidth: 1,
        borderRadius: Radii.lg,
        paddingVertical: Spacing.md,
        paddingHorizontal: Spacing.sm,
        marginBottom: Spacing.xl,
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 8,
        elevation: 2,
    },
    statItem: { flex: 1, alignItems: 'flex-start', paddingHorizontal: Spacing.sm, borderRightWidth: 1, borderRightColor: 'transparent' /* Placeholder for separators if needed */ },
    statValue: { fontFamily: Typography.fontBold, fontSize: Typography.xl, marginBottom: 2 },
    statLabel: { fontFamily: Typography.fontBodyMedium, fontSize: 11 },

    sectionTitle: { fontFamily: Typography.fontBold, fontSize: Typography.lg, marginBottom: Spacing.md, letterSpacing: -0.3 },

    alertCard: { borderWidth: 1, borderRadius: Radii.lg, marginBottom: Spacing.lg, overflow: 'hidden', elevation: 4, shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.08, shadowRadius: 10 },
    sevBar: { height: 6, width: '100%' },
    alertCardInner: { padding: Spacing.lg },
    alertCardHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: Spacing.md },
    sevPill: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingVertical: 6, paddingHorizontal: 10, borderRadius: Radii.full },
    sevDot: { width: 8, height: 8, borderRadius: 4 },
    sevLabel: { fontFamily: Typography.fontBold, fontSize: 10, letterSpacing: 0.5 },
    alertAmt: { fontFamily: Typography.fontBold, fontSize: Typography['2xl'], letterSpacing: -0.5 },
    alertRecipient: { fontFamily: Typography.fontBold, fontSize: Typography.lg, marginBottom: Spacing.sm },
    reasonList: { gap: 8, marginBottom: Spacing.lg },
    reasonRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
    reasonDot: { width: 6, height: 6, borderRadius: 3 },
    reasonText: { fontFamily: Typography.fontBodyMedium, fontSize: Typography.sm, flex: 1, lineHeight: 20 },

    recBox: { borderRadius: Radii.md, padding: Spacing.md, marginBottom: Spacing.lg },
    recLabel: { fontFamily: Typography.fontBold, fontSize: 10, textTransform: 'uppercase', letterSpacing: 1, marginBottom: 6 },
    recText: { fontFamily: Typography.fontBodyMedium, fontSize: Typography.sm, lineHeight: 20 },

    actionRow: { flexDirection: 'row', gap: 12 },
    blockBtn: { flex: 1, height: 48, borderRadius: Radii.full, alignItems: 'center', justifyContent: 'center' },
    blockText: { fontFamily: Typography.fontBold, fontSize: Typography.base, color: '#fff' },
    callBtn: { flex: 1, borderWidth: 1.5, height: 48, borderRadius: Radii.full, alignItems: 'center', justifyContent: 'center' },
    callText: { fontFamily: Typography.fontBold, fontSize: Typography.base },

    notifiedBadge: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: Spacing.lg, alignSelf: 'center' },
    notifiedDot: { width: 8, height: 8, borderRadius: 4 },
    notifiedText: { fontFamily: Typography.fontBodyMedium, fontSize: Typography.sm },

    noAlerts: { alignItems: 'center', paddingVertical: 40, gap: 12 },
    noAlertsIcon: { width: 56, height: 56, borderRadius: 28, borderWidth: 1 },
    noAlertsText: { fontFamily: Typography.fontBodyMedium, fontSize: Typography.sm },

    checkCard: { borderWidth: 1, borderRadius: Radii.lg, padding: Spacing.lg },
    checkTitle: { fontFamily: Typography.fontBold, fontSize: Typography.lg, marginBottom: Spacing.lg },
    checkField: { marginBottom: Spacing.lg },
    checkLabel: { fontFamily: Typography.fontBold, fontSize: 10, textTransform: 'uppercase', letterSpacing: 1, marginBottom: 8 },
    checkInput: { borderWidth: 1, borderRadius: Radii.md, paddingHorizontal: Spacing.md, height: 54, fontFamily: Typography.fontBody, fontSize: Typography.base },
    checkBtn: { height: 56, borderRadius: Radii.full, alignItems: 'center', justifyContent: 'center', marginTop: 8 },
    checkBtnText: { fontFamily: Typography.fontBold, fontSize: Typography.base, color: '#fff' },

    resultBox: { flexDirection: 'row', alignItems: 'center', gap: 12, borderWidth: 1, borderRadius: Radii.md, padding: Spacing.md, marginTop: Spacing.lg },
    resultDot: { width: 12, height: 12, borderRadius: 6 },
    resultStatus: { fontFamily: Typography.fontBold, fontSize: Typography.base },
    resultScore: { fontFamily: Typography.fontBodyMedium, fontSize: Typography.xs, marginTop: 4 },
});
