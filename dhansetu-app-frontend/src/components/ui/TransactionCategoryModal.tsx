import React, { useEffect } from 'react';
import {
    Modal,
    View,
    Text,
    TouchableOpacity,
    StyleSheet,
    ScrollView,
    Pressable,
} from 'react-native';
import Animated, {
    FadeIn,
    FadeOut,
    SlideInDown,
    SlideOutDown,
} from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';
import * as Haptics from 'expo-haptics';
import { useThemeColors, Typography, Spacing, Radii, CATEGORIES } from '../../theme';
import { useNotificationStore } from '../../store/notificationStore';
import { mockConfirmNotification } from '../../services/mockApi';
// BACKEND WIRE: import { api } from '../../services/api';
//   Replace mockConfirmNotification with api.confirmNotification(...)

// ── Category icons (emoji — no icon lib needed) ──────────────────────────────
const CATEGORY_ICONS: Record<string, string> = {
    Food: '🍜',
    Transport: '🚌',
    Bills: '⚡',
    Shopping: '🛍️',
    Entertainment: '🎬',
    Health: '💊',
    Education: '📚',
    Savings: '💰',
    Other: '📦',
};

const ALL_CATEGORIES = Object.keys(CATEGORIES) as (keyof typeof CATEGORIES)[];

// ── Format currency ───────────────────────────────────────────────────────────
function formatAmount(amount: number): string {
    return new Intl.NumberFormat('en-IN', {
        style: 'currency',
        currency: 'INR',
        maximumFractionDigits: 0,
    }).format(amount);
}

// ─────────────────────────────────────────────────────────────────────────────

export default function TransactionCategoryModal() {
    const colors = useThemeColors();
    const { pendingPayment, isModalVisible, clearPendingPayment } = useNotificationStore();
    const [selected, setSelected] = React.useState<string | null>(null);
    const [saving, setSaving] = React.useState(false);

    // Reset selection when a new payment comes in
    useEffect(() => {
        if (pendingPayment) setSelected(null);
    }, [pendingPayment]);

    const handleSelect = (cat: string) => {
        Haptics.selectionAsync();
        setSelected(cat);
    };

    const handleSave = async () => {
        if (!selected || !pendingPayment) return;
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
        setSaving(true);

        try {
            // BACKEND WIRE: replace mock with:
            //   await api.confirmNotification(parsed, selected);
            await mockConfirmNotification(
                {
                    id: `txn_${Date.now()}`,
                    amount: pendingPayment.amount,
                    recipient: pendingPayment.recipient,
                    upi_id: pendingPayment.upiId,
                    category: selected,
                    source: pendingPayment.sourceApp,
                    timestamp: pendingPayment.timestamp,
                    is_suspicious: pendingPayment.amount > 10000,
                    risk_level: pendingPayment.amount > 10000 ? 'high' : 'low',
                    risk_score: pendingPayment.amount > 10000 ? 70 : 5,
                },
                selected,
            );
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        } finally {
            setSaving(false);
            clearPendingPayment();
        }
    };

    const handleDismiss = () => {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        clearPendingPayment();
    };

    if (!pendingPayment) return null;

    const isSuspicious = pendingPayment.amount > 10000;

    return (
        <Modal
            visible={isModalVisible}
            transparent
            animationType="none"
            statusBarTranslucent
            onRequestClose={handleDismiss}
        >
            {/* Backdrop */}
            <Animated.View entering={FadeIn} exiting={FadeOut} style={styles.backdrop}>
                <Pressable style={StyleSheet.absoluteFill} onPress={handleDismiss} />

                {/* Bottom sheet */}
                <Animated.View
                    entering={SlideInDown.springify().damping(18)}
                    exiting={SlideOutDown.duration(250)}
                    style={[styles.sheet, { backgroundColor: colors.card }]}
                >
                    {/* Handle bar */}
                    <View style={[styles.handle, { backgroundColor: colors.border }]} />

                    {/* Payment summary */}
                    <View style={styles.paymentSummary}>
                        <LinearGradient
                            colors={isSuspicious
                                ? [colors.dangerGlow, 'transparent']
                                : [colors.accentGlow, 'transparent']}
                            style={styles.amountBadge}
                            start={{ x: 0, y: 0 }}
                            end={{ x: 1, y: 0 }}
                        >
                            <Text style={[styles.amountText, {
                                color: isSuspicious ? colors.danger : colors.accent,
                            }]}>
                                {formatAmount(pendingPayment.amount)}
                            </Text>
                        </LinearGradient>

                        <View style={styles.paymentMeta}>
                            <Text style={[styles.recipientLabel, { color: colors.muted }]}>
                                Payment to
                            </Text>
                            <Text style={[styles.recipientName, { color: colors.text }]} numberOfLines={1}>
                                {pendingPayment.recipient}
                            </Text>
                            <Text style={[styles.sourceLabel, { color: colors.mutedDark }]}>
                                via {pendingPayment.sourceApp}
                            </Text>
                        </View>

                        {isSuspicious && (
                            <View style={[styles.warningTag, { backgroundColor: colors.dangerGlow }]}>
                                <Text style={[styles.warningTagText, { color: colors.danger }]}>
                                    ⚠️ Large payment
                                </Text>
                            </View>
                        )}
                    </View>

                    {/* Divider */}
                    <View style={[styles.divider, { backgroundColor: colors.border }]} />

                    {/* Category picker */}
                    <Text style={[styles.sectionLabel, { color: colors.muted }]}>
                        What's this payment for?
                    </Text>

                    <ScrollView
                        horizontal={false}
                        showsVerticalScrollIndicator={false}
                        style={styles.categoryScroll}
                        contentContainerStyle={styles.categoryGrid}
                    >
                        {ALL_CATEGORIES.map((cat) => {
                            const config = CATEGORIES[cat];
                            const isSelected = selected === cat;
                            return (
                                <TouchableOpacity
                                    key={cat}
                                    activeOpacity={0.7}
                                    onPress={() => handleSelect(cat)}
                                    style={[
                                        styles.categoryChip,
                                        {
                                            backgroundColor: isSelected ? config.color : colors.bg2,
                                            borderColor: isSelected ? config.color : colors.border,
                                        },
                                    ]}
                                >
                                    <Text style={styles.categoryIcon}>{CATEGORY_ICONS[cat]}</Text>
                                    <Text style={[
                                        styles.categoryName,
                                        { color: isSelected ? '#fff' : colors.textSecondary },
                                    ]}>
                                        {cat}
                                    </Text>
                                </TouchableOpacity>
                            );
                        })}
                    </ScrollView>

                    {/* Actions */}
                    <View style={styles.actions}>
                        <TouchableOpacity
                            onPress={handleDismiss}
                            style={[styles.skipBtn, { borderColor: colors.border }]}
                        >
                            <Text style={[styles.skipText, { color: colors.muted }]}>Skip</Text>
                        </TouchableOpacity>

                        <TouchableOpacity
                            activeOpacity={selected ? 0.8 : 1}
                            onPress={handleSave}
                            disabled={!selected || saving}
                            style={{ flex: 1 }}
                        >
                            <LinearGradient
                                colors={selected
                                    ? [colors.accent, colors.accentDark]
                                    : [colors.bg3, colors.bg3]}
                                start={{ x: 0, y: 0 }}
                                end={{ x: 1, y: 0 }}
                                style={[styles.saveBtn, !selected && { opacity: 0.5 }]}
                            >
                                <Text style={[styles.saveBtnText, {
                                    color: selected ? '#fff' : colors.muted,
                                }]}>
                                    {saving ? 'Saving...' : 'Save Transaction'}
                                </Text>
                            </LinearGradient>
                        </TouchableOpacity>
                    </View>
                </Animated.View>
            </Animated.View>
        </Modal>
    );
}

// ─────────────────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
    backdrop: {
        flex: 1,
        justifyContent: 'flex-end',
        backgroundColor: 'rgba(0,0,0,0.55)',
    },
    sheet: {
        borderTopLeftRadius: 28,
        borderTopRightRadius: 28,
        paddingTop: 12,
        paddingHorizontal: Spacing['2xl'],
        paddingBottom: 40,
        maxHeight: '85%',
    },
    handle: {
        width: 40,
        height: 4,
        borderRadius: 2,
        alignSelf: 'center',
        marginBottom: Spacing.xl,
    },

    // Payment summary
    paymentSummary: {
        marginBottom: Spacing.lg,
    },
    amountBadge: {
        borderRadius: Radii.md,
        paddingHorizontal: Spacing.base,
        paddingVertical: Spacing.sm,
        marginBottom: Spacing.sm,
        alignSelf: 'flex-start',
    },
    amountText: {
        fontFamily: Typography.fontBold,
        fontSize: Typography['2xl'],
        letterSpacing: -0.5,
    },
    paymentMeta: {
        gap: 3,
    },
    recipientLabel: {
        fontFamily: Typography.fontBodyMedium,
        fontSize: Typography.sm,
    },
    recipientName: {
        fontFamily: Typography.fontBold,
        fontSize: Typography.xl,
        letterSpacing: -0.3,
    },
    sourceLabel: {
        fontFamily: Typography.fontBodyMedium,
        fontSize: Typography.sm,
    },
    warningTag: {
        marginTop: Spacing.sm,
        borderRadius: Radii.full,
        paddingHorizontal: Spacing.md,
        paddingVertical: 4,
        alignSelf: 'flex-start',
    },
    warningTagText: {
        fontFamily: Typography.fontBodySemiBold,
        fontSize: Typography.xs,
    },

    divider: {
        height: 1,
        marginBottom: Spacing.lg,
    },

    sectionLabel: {
        fontFamily: Typography.fontBodySemiBold,
        fontSize: Typography.sm,
        letterSpacing: 0.5,
        textTransform: 'uppercase',
        marginBottom: Spacing.md,
    },

    // Category grid
    categoryScroll: {
        maxHeight: 200,
    },
    categoryGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 10,
        paddingBottom: Spacing.sm,
    },
    categoryChip: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
        paddingHorizontal: Spacing.md,
        paddingVertical: 10,
        borderRadius: Radii.full,
        borderWidth: 1.5,
    },
    categoryIcon: {
        fontSize: 16,
    },
    categoryName: {
        fontFamily: Typography.fontBodySemiBold,
        fontSize: Typography.sm,
    },

    // Actions
    actions: {
        flexDirection: 'row',
        gap: Spacing.md,
        marginTop: Spacing.xl,
    },
    skipBtn: {
        height: 56,
        paddingHorizontal: Spacing.xl,
        borderRadius: Radii.full,
        borderWidth: 1.5,
        alignItems: 'center',
        justifyContent: 'center',
    },
    skipText: {
        fontFamily: Typography.fontBodySemiBold,
        fontSize: Typography.base,
    },
    saveBtn: {
        height: 56,
        borderRadius: Radii.full,
        alignItems: 'center',
        justifyContent: 'center',
    },
    saveBtnText: {
        fontFamily: Typography.fontBold,
        fontSize: Typography.base,
    },
});
