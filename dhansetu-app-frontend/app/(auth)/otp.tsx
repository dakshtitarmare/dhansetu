import React, { useState, useRef, useEffect } from 'react';
import {
    View,
    Text,
    StyleSheet,
    TextInput,
    TouchableOpacity,
    KeyboardAvoidingView,
    Platform,
    ScrollView,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, {
    FadeInDown,
    FadeInUp,
    FadeOutDown,
    useSharedValue,
    useAnimatedStyle,
    withSequence,
    withTiming,
    withSpring,
    interpolateColor,
} from 'react-native-reanimated';
import { router, useLocalSearchParams } from 'expo-router';
import * as Haptics from 'expo-haptics';
import { useThemeColors, Typography, Spacing, Radii } from '../../src/theme';
import { useAuthStore } from '../../src/store';

const OTP_LENGTH = 6;
const MOCK_OTP = '123456';

export default function OTPScreen() {
    const colors = useThemeColors();
    const { phone } = useLocalSearchParams<{ phone: string }>();
    const [code, setCode] = useState('');
    const [hasError, setHasError] = useState(false);
    const [timer, setTimer] = useState(30);

    const inputRef = useRef<TextInput>(null);
    const setUser = useAuthStore((s) => s.setUser);
    const shakeAnim = useSharedValue(0);

    useEffect(() => {
        let int = setInterval(() => {
            setTimer((t) => (t > 0 ? t - 1 : 0));
        }, 1000);
        return () => clearInterval(int);
    }, []);

    const shakeStyle = useAnimatedStyle(() => ({
        transform: [{ translateX: shakeAnim.value }],
    }));

    const shake = () => {
        shakeAnim.value = withSequence(
            withTiming(-10, { duration: 50 }),
            withTiming(10, { duration: 50 }),
            withTiming(-8, { duration: 50 }),
            withTiming(8, { duration: 50 }),
            withTiming(0, { duration: 50 })
        );
    };

    const handleVerify = async (val: string) => {
        if (val.length !== OTP_LENGTH) return;
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);

        if (val === MOCK_OTP) {
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);

            // Mock server delay
            await new Promise((r) => setTimeout(r, 600));

            setUser({
                id: 'usr_123',
                name: 'Daksh',
                phone: phone ?? '9876543210',
            });
            router.replace('/(tabs)' as any);
        } else {
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
            setHasError(true);
            shake();
            setCode('');
        }
    };

    const handleChange = (val: string) => {
        const digits = val.replace(/\D/g, '').slice(0, OTP_LENGTH);
        setCode(digits);
        setHasError(false);
        if (digits.length === OTP_LENGTH) {
            handleVerify(digits);
        }
    };

    return (
        <KeyboardAvoidingView
            style={[styles.container, { backgroundColor: colors.bg }]}
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        >
            <ScrollView
                contentContainerStyle={styles.scroll}
                keyboardShouldPersistTaps="handled"
                showsVerticalScrollIndicator={false}
            >
                {/* Background accent */}
                <View style={[styles.bgAccent, { backgroundColor: colors.accentGlow }]} />

                <TouchableOpacity
                    style={styles.backBtn}
                    onPress={() => router.back() || router.replace('/')}
                    activeOpacity={0.7}
                >
                    <View style={[styles.backIcon, { borderColor: colors.text }]} />
                </TouchableOpacity>

                <Animated.View entering={FadeInDown.delay(100)} style={styles.header}>
                    <Text style={[styles.title, { color: colors.text }]}>Verify Mobile</Text>
                    <Text style={[styles.subtitle, { color: colors.mutedDark }]}>
                        Enter the 6-digit code sent to{'\n'}
                        <Text style={[styles.phoneBold, { color: colors.textSecondary }]}>+91 {phone}</Text>
                    </Text>
                </Animated.View>

                {/* Hidden input for keyboard handling */}
                <TextInput
                    ref={inputRef}
                    value={code}
                    onChangeText={handleChange}
                    style={styles.hiddenInput}
                    keyboardType="number-pad"
                    maxLength={OTP_LENGTH}
                    autoFocus
                />

                <Animated.View entering={FadeInDown.delay(200)} style={[styles.otpWrap, shakeStyle]}>
                    <TouchableOpacity
                        activeOpacity={1}
                        style={styles.boxesRow}
                        onPress={() => inputRef.current?.focus()}
                    >
                        {Array.from({ length: OTP_LENGTH }).map((_, i) => {
                            const char = code[i] || '';
                            const isFocused = code.length === i;
                            const isFilled = char !== '';

                            return (
                                <View
                                    key={i}
                                    style={[
                                        styles.box,
                                        { backgroundColor: colors.card, borderColor: colors.border },
                                        isFocused && [styles.boxFocused, { borderColor: colors.accent }],
                                        hasError && [styles.boxError, { borderColor: colors.danger, backgroundColor: colors.dangerGlow }],
                                    ]}
                                >
                                    <Text style={[styles.boxText, { color: hasError ? colors.danger : colors.text }]}>
                                        {char}
                                    </Text>
                                    {isFocused && !hasError && (
                                        <Animated.View entering={FadeInDown.springify()} style={[styles.cursor, { backgroundColor: colors.accent }]} />
                                    )}
                                </View>
                            );
                        })}
                    </TouchableOpacity>
                </Animated.View>

                {hasError && (
                    <Animated.Text entering={FadeInDown.springify()} style={[styles.errorText, { color: colors.danger }]}>
                        Incorrect code. Try {MOCK_OTP}.
                    </Animated.Text>
                )}

                <Animated.View entering={FadeInUp.delay(300)} style={styles.footer}>
                    <TouchableOpacity
                        disabled={timer > 0}
                        onPress={() => {
                            setTimer(30);
                            Haptics.selectionAsync();
                        }}
                    >
                        <Text style={[styles.resendText, { color: timer > 0 ? colors.muted : colors.accent }]}>
                            {timer > 0 ? `Resend Code in 00:${timer.toString().padStart(2, '0')}` : 'Resend Code Now'}
                        </Text>
                    </TouchableOpacity>
                </Animated.View>
            </ScrollView>
        </KeyboardAvoidingView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1 },
    bgAccent: {
        position: 'absolute',
        top: -150,
        left: -50,
        width: 300,
        height: 300,
        borderRadius: 150,
        opacity: 0.5,
        transform: [{ scaleY: 0.5 }],
    },
    scroll: { flexGrow: 1, paddingHorizontal: Spacing['2xl'], paddingTop: 80 },

    backBtn: { width: 44, height: 44, justifyContent: 'center', marginBottom: Spacing.xl },
    backIcon: { width: 14, height: 14, borderTopWidth: 2, borderLeftWidth: 2, transform: [{ rotate: '-45deg' }] },

    header: { marginBottom: Spacing['3xl'] },
    title: { fontFamily: Typography.fontBold, fontSize: Typography['4xl'], letterSpacing: -1, marginBottom: Spacing.sm },
    subtitle: { fontFamily: Typography.fontBodyMedium, fontSize: Typography.base, lineHeight: 24 },
    phoneBold: { fontFamily: Typography.fontBold },

    hiddenInput: { position: 'absolute', width: 1, height: 1, opacity: 0 },

    otpWrap: { alignItems: 'center', marginBottom: Spacing.lg },
    boxesRow: { flexDirection: 'row', gap: 10 },
    box: {
        width: 48,
        height: 56,
        borderRadius: Radii.md,
        borderWidth: 1.5,
        alignItems: 'center',
        justifyContent: 'center',
    },
    boxFocused: { borderWidth: 2, transform: [{ scale: 1.05 }] },
    boxError: { borderWidth: 1.5 },
    boxText: { fontFamily: Typography.fontBold, fontSize: Typography['2xl'] },
    cursor: { position: 'absolute', bottom: 12, width: 16, height: 2, borderRadius: 1 },

    errorText: { fontFamily: Typography.fontBodyMedium, fontSize: Typography.sm, textAlign: 'center', marginBottom: Spacing.lg },

    footer: { marginTop: Spacing.xl, alignItems: 'center' },
    resendText: { fontFamily: Typography.fontBold, fontSize: Typography.sm, letterSpacing: 0.5 },
});
