import React, { useState, useRef } from 'react';
import {
    View,
    Text,
    StyleSheet,
    TextInput,
    TouchableOpacity,
    KeyboardAvoidingView,
    Platform,
    ScrollView,
    Dimensions,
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
} from 'react-native-reanimated';
import { router } from 'expo-router';
import * as Haptics from 'expo-haptics';
import { useThemeColors, Typography, Spacing, Radii } from '../../src/theme';

const { width } = Dimensions.get('window');
const COUNTRY_CODE = '+91';

export default function PhoneScreen() {
    const colors = useThemeColors();
    const [phone, setPhone] = useState('');
    const [loading, setLoading] = useState(false);
    const inputRef = useRef<TextInput>(null);
    const shakeAnim = useSharedValue(0);

    const shakeStyle = useAnimatedStyle(() => ({
        transform: [{ translateX: shakeAnim.value }],
    }));

    const handlePhoneChange = (text: string) => {
        // Only digits, max 10
        const digits = text.replace(/\D/g, '').slice(0, 10);
        setPhone(digits);
    };

    const formatDisplay = (raw: string) => {
        if (raw.length <= 5) return raw;
        return `${raw.slice(0, 5)} ${raw.slice(5)}`;
    };

    const shake = () => {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
        shakeAnim.value = withSequence(
            withTiming(-12, { duration: 60 }),
            withTiming(12, { duration: 60 }),
            withTiming(-8, { duration: 60 }),
            withTiming(8, { duration: 60 }),
            withTiming(0, { duration: 60 }),
        );
    };

    const handleContinue = async () => {
        if (phone.length !== 10) {
            shake();
            return;
        }

        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
        setLoading(true);

        // Mock: simulate OTP send delay
        await new Promise((r) => setTimeout(r, 600));
        setLoading(false);

        // Navigate to OTP screen with phone number
        router.push({ pathname: '/(auth)/otp', params: { phone } });
    };

    const isValid = phone.length === 10;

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
                {/* Background gradient accent */}
                <View style={styles.bgAccent} pointerEvents="none">
                    <LinearGradient
                        colors={[colors.accentGlow, 'transparent']}
                        style={StyleSheet.absoluteFill}
                        start={{ x: 0.5, y: 0 }}
                        end={{ x: 0.5, y: 1 }}
                    />
                </View>

                {/* Logo mark */}
                <Animated.View entering={FadeInDown.delay(100).springify()} style={styles.logoWrap}>
                    <View style={[styles.logoBox, { backgroundColor: colors.card, shadowColor: colors.border }]}>
                        <LinearGradient
                            colors={[colors.accent, colors.accent2]}
                            start={{ x: 0, y: 0 }}
                            end={{ x: 1, y: 1 }}
                            style={styles.logoGradient}
                        >
                            <View style={styles.logoMark}>
                                <View style={styles.logoBarLeft} />
                                <View style={styles.logoBridge} />
                                <View style={styles.logoBarRight} />
                            </View>
                        </LinearGradient>
                    </View>

                    <Animated.Text entering={FadeInDown.delay(200)} style={[styles.appName, { color: colors.text }]}>
                        DhanSetu
                    </Animated.Text>
                </Animated.View>

                {/* Heading */}
                <Animated.View entering={FadeInDown.delay(350)} style={styles.headingWrap}>
                    <Text style={[styles.heading, { color: colors.text }]}>Enter your{'\n'}mobile number</Text>
                    <Text style={[styles.subheading, { color: colors.mutedDark }]}>
                        Secure your family's finances with AI-powered fraud protection
                    </Text>
                </Animated.View>

                {/* Input section */}
                <Animated.View
                    entering={FadeInDown.delay(450)}
                    style={[styles.inputSection, shakeStyle]}
                >
                    <TouchableOpacity
                        activeOpacity={0.9}
                        onPress={() => inputRef.current?.focus()}
                        style={[
                            styles.inputWrap,
                            { backgroundColor: colors.card, borderColor: isValid ? colors.accent : colors.border }
                        ]}
                    >
                        {/* Country code */}
                        <View style={styles.countryCode}>
                            <Text style={[styles.flag, { color: colors.muted }]}>IN</Text>
                            <Text style={[styles.code, { color: colors.textSecondary }]}>{COUNTRY_CODE}</Text>
                        </View>
                        <View style={[styles.divider, { backgroundColor: colors.border }]} />
                        <TextInput
                            ref={inputRef}
                            style={[styles.input, { color: colors.text }]}
                            value={formatDisplay(phone)}
                            onChangeText={handlePhoneChange}
                            keyboardType="phone-pad"
                            maxLength={11}
                            placeholder="00000 00000"
                            placeholderTextColor={colors.muted}
                            selectionColor={colors.accent}
                            autoFocus
                        />
                        {isValid && (
                            <View style={[styles.validDot, { backgroundColor: colors.accent }]} />
                        )}
                    </TouchableOpacity>

                    <Text style={[styles.inputHint, { color: colors.mutedDark }]}>
                        We'll securely verify this number via OTP
                    </Text>
                </Animated.View>

                {/* CTA */}
                <Animated.View entering={FadeInUp.delay(550)} exiting={FadeOutDown}>
                    <TouchableOpacity
                        activeOpacity={0.85}
                        onPress={handleContinue}
                        disabled={loading || !isValid}
                    >
                        <LinearGradient
                            colors={isValid ? [colors.accent, colors.accentDark] : [colors.bg3, colors.bg3]}
                            start={{ x: 0, y: 0 }}
                            end={{ x: 1, y: 0 }}
                            style={[styles.ctaButton, !isValid && styles.ctaDisabled]}
                        >
                            <Text style={[styles.ctaText, { color: isValid ? colors.white : colors.muted }]}>
                                {loading ? 'Sending OTP...' : 'Proceed Securely'}
                            </Text>
                            {!loading && isValid && (
                                <View style={styles.ctaArrow}>
                                    <View style={[styles.arrowLine, { backgroundColor: colors.white }]} />
                                    <View style={[styles.arrowHead, { borderColor: colors.white }]} />
                                </View>
                            )}
                        </LinearGradient>
                    </TouchableOpacity>

                    <Text style={[styles.terms, { color: colors.mutedDark }]}>
                        By continuing, you agree to our{' '}
                        <Text style={[styles.termsLink, { color: colors.textSecondary }]}>Terms Service</Text> &{' '}
                        <Text style={[styles.termsLink, { color: colors.textSecondary }]}>Privacy Policy</Text>
                    </Text>
                </Animated.View>
            </ScrollView>
        </KeyboardAvoidingView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    scroll: {
        flexGrow: 1,
        paddingHorizontal: Spacing['2xl'],
        paddingTop: 100,
        paddingBottom: 48,
    },
    bgAccent: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        height: 250,
    },

    // Logo
    logoWrap: {
        marginBottom: Spacing['3xl'],
        alignItems: 'flex-start',
    },
    logoBox: {
        width: 56,
        height: 56,
        borderRadius: Radii.md,
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: Spacing.md,
        elevation: 10,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.1,
        shadowRadius: 12,
    },
    logoGradient: {
        width: 56,
        height: 56,
        borderRadius: Radii.md,
        alignItems: 'center',
        justifyContent: 'center',
    },
    logoMark: {
        flexDirection: 'row',
        alignItems: 'center',
        height: 24,
        gap: 3,
    },
    logoBarLeft: { width: 3, height: 20, backgroundColor: '#fff', borderRadius: 2 },
    logoBridge: { width: 14, height: 3, backgroundColor: '#fff', borderRadius: 2, marginTop: -8, alignSelf: 'center' },
    logoBarRight: { width: 3, height: 16, backgroundColor: '#fff', borderRadius: 2 },

    appName: {
        fontFamily: Typography.fontDisplay,
        fontSize: Typography.xl,
        letterSpacing: -0.5,
    },

    // Heading
    headingWrap: {
        marginBottom: Spacing['2xl'],
    },
    heading: {
        fontFamily: Typography.fontBold,
        fontSize: Typography['4xl'],
        lineHeight: 44,
        letterSpacing: -1,
        marginBottom: Spacing.sm,
    },
    subheading: {
        fontFamily: Typography.fontBodyMedium,
        fontSize: Typography.base,
        lineHeight: 22,
    },

    // Input
    inputSection: {
        marginBottom: Spacing['2xl'],
    },
    inputWrap: {
        flexDirection: 'row',
        alignItems: 'center',
        borderRadius: Radii.lg,
        borderWidth: 2,
        height: 64,
        paddingHorizontal: Spacing.md,
        gap: Spacing.sm,
    },
    countryCode: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
    },
    flag: {
        fontFamily: Typography.fontBodySemiBold,
        fontSize: Typography.sm,
        letterSpacing: 0.5,
    },
    code: {
        fontFamily: Typography.fontBold,
        fontSize: Typography.lg,
    },
    divider: {
        width: 1.5,
        height: 28,
    },
    input: {
        flex: 1,
        fontFamily: Typography.fontBold,
        fontSize: Typography['2xl'],
        letterSpacing: 2,
        paddingVertical: 0,
        marginTop: 2,
    },
    validDot: {
        width: 10,
        height: 10,
        borderRadius: 5,
    },
    inputHint: {
        fontFamily: Typography.fontBodyMedium,
        fontSize: Typography.sm,
        marginTop: Spacing.md,
    },

    // CTA
    ctaButton: {
        height: 60,
        borderRadius: Radii.full,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 12,
    },
    ctaDisabled: {
        opacity: 0.9,
    },
    ctaText: {
        fontFamily: Typography.fontBold,
        fontSize: Typography.lg,
        letterSpacing: 0.3,
    },
    ctaArrow: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    arrowLine: { width: 14, height: 2, borderRadius: 1 },
    arrowHead: {
        width: 8, height: 8, borderTopWidth: 2, borderRightWidth: 2,
        transform: [{ rotate: '45deg' }], marginLeft: -4,
    },
    terms: {
        fontFamily: Typography.fontBodyMedium,
        fontSize: Typography.xs,
        textAlign: 'center',
        marginTop: Spacing.lg,
        lineHeight: 18,
    },
    termsLink: {
        fontFamily: Typography.fontBold,
        textDecorationLine: 'underline',
    },
});
