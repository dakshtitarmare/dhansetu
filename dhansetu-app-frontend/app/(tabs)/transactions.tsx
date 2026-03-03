// Transactions tab
import React, { useState } from 'react';
import {
    View, Text, StyleSheet, FlatList, TouchableOpacity,
    TextInput, Modal, KeyboardAvoidingView, Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, { FadeInDown, FadeInRight } from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
import { useThemeColors, Typography, Spacing, Radii, CATEGORIES, Gradients } from '../../src/theme';
import { MOCK_TRANSACTIONS } from '../../src/store';
import { formatDistanceToNow } from 'date-fns';

const CATEGORY_FILTERS = ['All', 'Food', 'Transport', 'Bills', 'Shopping', 'Entertainment', 'Health'];

function TxnItem({ item, index, colors }: { item: (typeof MOCK_TRANSACTIONS)[0]; index: number; colors: ReturnType<typeof useThemeColors> }) {
    // Safely parse category or fallback to Other
    const catKeys = Object.keys(CATEGORIES);
    const isValidCat = catKeys.includes(item.category);
    const cat = isValidCat ? CATEGORIES[item.category as keyof typeof CATEGORIES] : CATEGORIES.Other;
    const initial = item.recipient.charAt(0).toUpperCase();

    return (
        <Animated.View entering={FadeInRight.delay(index * 50).springify()}>
            <TouchableOpacity activeOpacity={0.75} style={[styles.txnItem, { paddingVertical: Spacing.md, borderBottomColor: colors.borderLight }]}>
                {/* Visual Avatar */}
                <View style={[styles.txnIcon, { backgroundColor: cat.bg }]}>
                    <Text style={[styles.txnInitial, { color: cat.color }]}>{initial}</Text>
                </View>

                {/* Info Text */}
                <View style={styles.txnMid}>
                    <Text style={[styles.txnName, { color: colors.text }]} numberOfLines={1}>{item.recipient}</Text>
                    <View style={styles.txnMetaRow}>
                        <Text style={[styles.txnMetaText, { color: colors.muted }]}>{item.source}</Text>
                        <View style={[styles.dot, { backgroundColor: colors.mutedDark }]} />
                        <Text style={[styles.txnMetaText, { color: colors.muted }]}>
                            {formatDistanceToNow(new Date(item.timestamp), { addSuffix: true })}
                        </Text>
                    </View>
                </View>

                {/* Amount */}
                <View style={styles.txnEnd}>
                    <Text style={[styles.txnAmt, item.is_suspicious ? { color: colors.danger } : { color: colors.text }]}>
                        -{item.amount >= 1000 ? `₹${(item.amount / 1000).toFixed(1)}K` : `₹${item.amount}`}
                    </Text>
                    <View style={[styles.catPill, { backgroundColor: cat.bg }]}>
                        <Text style={[styles.catPillText, { color: cat.color }]}>{item.category}</Text>
                    </View>
                </View>
            </TouchableOpacity>
        </Animated.View>
    );
}

export default function TransactionsScreen() {
    const colors = useThemeColors();
    const [filter, setFilter] = useState('All');
    const [showAdd, setShowAdd] = useState(false);
    const [form, setForm] = useState({ recipient: '', amount: '', category: 'Food', description: '' });

    const filtered = filter === 'All'
        ? MOCK_TRANSACTIONS
        : MOCK_TRANSACTIONS.filter((t) => t.category === filter);

    const handleAdd = () => {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
        setShowAdd(false);
        setForm({ recipient: '', amount: '', category: 'Food', description: '' });
    };

    return (
        <SafeAreaView style={[styles.container, { backgroundColor: colors.bg }]} edges={['top']}>
            {/* Header */}
            <Animated.View entering={FadeInDown.delay(50)} style={styles.header}>
                <View>
                    <Text style={[styles.headerTitle, { color: colors.text }]}>Activity</Text>
                    <Text style={[styles.headerSub, { color: colors.muted }]}>{MOCK_TRANSACTIONS.length} transactions this month</Text>
                </View>
                <TouchableOpacity onPress={() => setShowAdd(true)} activeOpacity={0.85}>
                    <LinearGradient colors={[colors.accent, colors.accentDark]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={styles.addBtn}>
                        <Text style={styles.addBtnPlusText}>+</Text>
                        <Text style={styles.addBtnText}>Add</Text>
                    </LinearGradient>
                </TouchableOpacity>
            </Animated.View>

            {/* Category filter pills */}
            <Animated.View entering={FadeInDown.delay(100)}>
                <FlatList
                    data={CATEGORY_FILTERS}
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    contentContainerStyle={styles.filterList}
                    keyExtractor={(i) => i}
                    renderItem={({ item }) => {
                        const isActive = filter === item;
                        return (
                            <TouchableOpacity
                                onPress={() => { setFilter(item); Haptics.selectionAsync(); }}
                                activeOpacity={0.8}
                                style={[
                                    styles.filterPill,
                                    { backgroundColor: isActive ? colors.accentGlow : colors.card, borderColor: isActive ? colors.accent : colors.border }
                                ]}
                            >
                                <Text style={[styles.filterText, { color: isActive ? colors.accentDark : colors.muted }]}>{item}</Text>
                            </TouchableOpacity>
                        );
                    }}
                />
            </Animated.View>

            {/* List */}
            <FlatList
                data={filtered}
                keyExtractor={(i) => i.id}
                contentContainerStyle={styles.list}
                showsVerticalScrollIndicator={false}
                renderItem={({ item, index }) => <TxnItem item={item} index={index} colors={colors} />}
                ListEmptyComponent={
                    <View style={styles.empty}>
                        <View style={[styles.emptyIcon, { backgroundColor: colors.card }]} />
                        <Text style={[styles.emptyText, { color: colors.muted }]}>No transactions in this category</Text>
                    </View>
                }
                ItemSeparatorComponent={() => <View style={[styles.separator, { backgroundColor: colors.borderLight }]} />}
                ListFooterComponent={<View style={{ height: 100 }} />}
            />

            {/* Add transaction modal */}
            <Modal visible={showAdd} animationType="slide" presentationStyle="pageSheet" onRequestClose={() => setShowAdd(false)}>
                <KeyboardAvoidingView
                    style={[styles.modal, { backgroundColor: colors.bg2 }]}
                    behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                >
                    <View style={[styles.modalHandle, { backgroundColor: colors.border }]} />
                    <Text style={[styles.modalTitle, { color: colors.text }]}>Add Transaction</Text>

                    {[
                        { key: 'recipient', label: 'Recipient / Merchant', placeholder: 'e.g. Swiggy, Auto Rikshaw' },
                        { key: 'amount', label: 'Amount (₹)', placeholder: '0', keyboardType: 'numeric' as const },
                        { key: 'description', label: 'Note (optional)', placeholder: 'What was this for?' },
                    ].map((f) => (
                        <View key={f.key} style={styles.formField}>
                            <Text style={[styles.formLabel, { color: colors.muted }]}>{f.label}</Text>
                            <TextInput
                                style={[styles.formInput, { backgroundColor: colors.card, borderColor: colors.border, color: colors.text }]}
                                value={form[f.key as keyof typeof form]}
                                onChangeText={(v) => setForm((p) => ({ ...p, [f.key]: v }))}
                                placeholder={f.placeholder}
                                placeholderTextColor={colors.mutedDark}
                                keyboardType={f.keyboardType}
                                selectionColor={colors.accent}
                            />
                        </View>
                    ))}

                    {/* Category picker */}
                    <Text style={[styles.formLabel, { color: colors.muted }]}>Category</Text>
                    <FlatList
                        data={Object.keys(CATEGORIES)}
                        horizontal
                        showsHorizontalScrollIndicator={false}
                        contentContainerStyle={{ gap: 8, paddingBottom: Spacing.base }}
                        keyExtractor={(i) => i}
                        renderItem={({ item }) => {
                            const cat = CATEGORIES[item as keyof typeof CATEGORIES];
                            const active = form.category === item;
                            return (
                                <TouchableOpacity
                                    onPress={() => setForm((p) => ({ ...p, category: item }))}
                                    style={[styles.catChip, {
                                        borderColor: active ? cat.color : colors.border,
                                        backgroundColor: active ? cat.bg : colors.card
                                    }]}
                                    activeOpacity={0.8}
                                >
                                    <Text style={[styles.catChipText, { color: active ? cat.color : colors.muted }]}>{item}</Text>
                                </TouchableOpacity>
                            );
                        }}
                    />

                    <TouchableOpacity onPress={handleAdd} activeOpacity={0.85}>
                        <LinearGradient colors={[colors.accent, colors.accentDark]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={styles.saveBtnGrad}>
                            <Text style={styles.saveBtnText}>Save Transaction</Text>
                        </LinearGradient>
                    </TouchableOpacity>
                </KeyboardAvoidingView>
            </Modal>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1 },
    header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: Spacing.base, paddingTop: Spacing.md, paddingBottom: Spacing.sm },
    headerTitle: { fontFamily: Typography.fontBold, fontSize: Typography['2xl'], letterSpacing: -0.5 },
    headerSub: { fontFamily: Typography.fontBody, fontSize: Typography.sm, marginTop: 2 },

    addBtn: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingVertical: 10, paddingHorizontal: 16, borderRadius: Radii.full },
    addBtnPlusText: { fontFamily: Typography.fontBold, fontSize: 18, color: '#fff', marginTop: -2 },
    addBtnText: { fontFamily: Typography.fontBold, fontSize: Typography.sm, color: '#fff' },

    filterList: { paddingHorizontal: Spacing.base, paddingBottom: Spacing.sm, gap: 10 },
    filterPill: { paddingVertical: 8, paddingHorizontal: 16, borderRadius: Radii.full, borderWidth: 1 },
    filterText: { fontFamily: Typography.fontBodyMedium, fontSize: Typography.xs },

    list: { paddingHorizontal: Spacing.base, paddingVertical: Spacing.sm },
    txnItem: { flexDirection: 'row', alignItems: 'center', gap: 14, borderBottomWidth: 1 },
    txnIcon: { width: 44, height: 44, borderRadius: Radii.full, alignItems: 'center', justifyContent: 'center' },
    txnInitial: { fontFamily: Typography.fontBold, fontSize: 18 },
    txnMid: { flex: 1, gap: 2 },
    txnName: { fontFamily: Typography.fontBodySemiBold, fontSize: Typography.md },
    txnMetaRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
    txnMetaText: { fontFamily: Typography.fontBody, fontSize: Typography.xs },
    dot: { width: 4, height: 4, borderRadius: 2 },

    txnEnd: { alignItems: 'flex-end', gap: 6 },
    txnAmt: { fontFamily: Typography.fontBold, fontSize: Typography.base },
    catPill: { paddingHorizontal: 8, paddingVertical: 4, borderRadius: Radii.full },
    catPillText: { fontFamily: Typography.fontBodyMedium, fontSize: 10 },

    separator: { height: 1, marginLeft: 58 },

    empty: { alignItems: 'center', paddingTop: 60, gap: 12 },
    emptyIcon: { width: 40, height: 40, borderRadius: Radii.sm },
    emptyText: { fontFamily: Typography.fontBody, fontSize: Typography.sm },

    // Modal
    modal: { flex: 1, paddingHorizontal: Spacing.xl, paddingTop: Spacing.md },
    modalHandle: { width: 40, height: 5, borderRadius: 2.5, alignSelf: 'center', marginBottom: Spacing.xl },
    modalTitle: { fontFamily: Typography.fontBold, fontSize: Typography['2xl'], marginBottom: Spacing.xl },
    formField: { marginBottom: Spacing.lg },
    formLabel: { fontFamily: Typography.fontBodyMedium, fontSize: Typography.xs, textTransform: 'uppercase', letterSpacing: 0.8, marginBottom: 8 },
    formInput: { borderWidth: 1.5, borderRadius: Radii.md, paddingHorizontal: Spacing.md, height: 54, fontFamily: Typography.fontBody, fontSize: Typography.base },
    catChip: { paddingVertical: 10, paddingHorizontal: 16, borderRadius: Radii.full, borderWidth: 1.5 },
    catChipText: { fontFamily: Typography.fontBodyMedium, fontSize: Typography.sm },
    saveBtnGrad: { height: 56, borderRadius: Radii.full, alignItems: 'center', justifyContent: 'center', marginTop: Spacing.xl },
    saveBtnText: { fontFamily: Typography.fontBold, fontSize: Typography.base, color: '#fff' },
});
