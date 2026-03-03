import { Tabs } from 'expo-router';
import { View, StyleSheet, Platform } from 'react-native';
import { BlurView } from 'expo-blur';
import { useThemeColors, Typography, Radii } from '../../src/theme';
import { useAppStore } from '../../src/store';
import Animated, {
    useSharedValue,
    useAnimatedStyle,
} from 'react-native-reanimated';

// Minimal SVG-free tab icons using View compositions
function HomeIcon({ active, colors }: { active: boolean, colors: ReturnType<typeof useThemeColors> }) {
    const c = active ? colors.accent : colors.muted;
    return (
        <View style={{ width: 22, height: 20, alignItems: 'center' }}>
            <View style={{ width: 16, height: 10, borderWidth: 1.5, borderColor: c, borderRadius: 3, position: 'absolute', top: 8 }} />
            <View style={{ width: 0, height: 0, borderLeftWidth: 11, borderRightWidth: 11, borderBottomWidth: 10, borderLeftColor: 'transparent', borderRightColor: 'transparent', borderBottomColor: c, position: 'absolute', top: 0 }} />
        </View>
    );
}

function SwapIcon({ active, colors }: { active: boolean, colors: ReturnType<typeof useThemeColors> }) {
    const c = active ? colors.accent : colors.muted;
    return (
        <View style={{ width: 20, height: 20 }}>
            <View style={{ position: 'absolute', left: 4, top: 2, width: 2, height: 14, backgroundColor: c, borderRadius: 1 }} />
            <View style={{ position: 'absolute', left: 2, top: 0, width: 6, height: 0, borderBottomWidth: 6, borderLeftWidth: 3, borderRightWidth: 3, borderBottomColor: c, borderLeftColor: 'transparent', borderRightColor: 'transparent' }} />
            <View style={{ position: 'absolute', right: 4, top: 4, width: 2, height: 14, backgroundColor: c, borderRadius: 1 }} />
            <View style={{ position: 'absolute', right: 2, bottom: 0, width: 6, height: 0, borderTopWidth: 6, borderLeftWidth: 3, borderRightWidth: 3, borderTopColor: c, borderLeftColor: 'transparent', borderRightColor: 'transparent' }} />
        </View>
    );
}

function ShieldIcon({ active, colors }: { active: boolean, colors: ReturnType<typeof useThemeColors> }) {
    const c = active ? colors.danger : colors.muted;
    return (
        <View style={{ width: 18, height: 22 }}>
            <View style={{ width: 18, height: 16, borderWidth: 1.5, borderColor: c, borderRadius: 3, borderBottomLeftRadius: 0, borderBottomRightRadius: 0 }} />
            <View style={{ width: 18, height: 8, borderLeftWidth: 1.5, borderRightWidth: 1.5, borderBottomWidth: 1.5, borderColor: c, borderBottomLeftRadius: 9, borderBottomRightRadius: 9 }} />
        </View>
    );
}

function FamilyIcon({ active, colors }: { active: boolean, colors: ReturnType<typeof useThemeColors> }) {
    const c = active ? colors.accent2 : colors.muted;
    return (
        <View style={{ flexDirection: 'row', gap: 3, alignItems: 'flex-end', height: 22 }}>
            <View>
                <View style={{ width: 8, height: 8, borderRadius: 4, borderWidth: 1.5, borderColor: c }} />
                <View style={{ width: 8, height: 10, borderWidth: 1.5, borderColor: c, borderRadius: 2, marginTop: 1 }} />
            </View>
            <View>
                <View style={{ width: 10, height: 10, borderRadius: 5, borderWidth: 1.5, borderColor: c }} />
                <View style={{ width: 10, height: 11, borderWidth: 1.5, borderColor: c, borderRadius: 2, marginTop: 1 }} />
            </View>
            <View>
                <View style={{ width: 7, height: 7, borderRadius: 3.5, borderWidth: 1.5, borderColor: c }} />
                <View style={{ width: 7, height: 9, borderWidth: 1.5, borderColor: c, borderRadius: 2, marginTop: 1 }} />
            </View>
        </View>
    );
}

function MoreIcon({ active, colors }: { active: boolean, colors: ReturnType<typeof useThemeColors> }) {
    const c = active ? colors.accent : colors.muted;
    return (
        <View style={{ gap: 4 }}>
            {[14, 14, 8].map((w, i) => (
                <View key={i} style={{ width: w, height: 2, backgroundColor: c, borderRadius: 1 }} />
            ))}
        </View>
    );
}

// Animated tab bar icon wrapper
function TabIcon({ children, active, colors }: { children: React.ReactNode; active: boolean; colors: ReturnType<typeof useThemeColors> }) {
    const scale = useSharedValue(active ? 1.05 : 1);
    const style = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));
    return (
        <Animated.View style={[styles.iconWrap, active && [styles.iconWrapActive, { backgroundColor: colors.accentGlow }], style]}>
            {children}
        </Animated.View>
    );
}

export default function TabsLayout() {
    const colors = useThemeColors();
    const alertCount = useAppStore((s) => s.alertCount);

    return (
        <Tabs
            screenOptions={{
                headerShown: false,
                tabBarStyle: [styles.tabBar, { borderTopColor: colors.borderLight }],
                tabBarBackground: () => (
                    Platform.OS === 'ios' ? (
                        <BlurView tint={colors.isDark ? "dark" : "light"} intensity={90} style={StyleSheet.absoluteFill} />
                    ) : (
                        <View style={[StyleSheet.absoluteFill, { backgroundColor: colors.bg2 }]} />
                    )
                ),
                tabBarActiveTintColor: colors.accentDark,
                tabBarInactiveTintColor: colors.mutedDark,
                tabBarLabelStyle: styles.tabLabel,
                tabBarShowLabel: true,
            }}
        >
            <Tabs.Screen
                name="index"
                options={{
                    title: 'Home',
                    tabBarIcon: ({ focused }) => (
                        <TabIcon active={focused} colors={colors}><HomeIcon active={focused} colors={colors} /></TabIcon>
                    ),
                }}
            />
            <Tabs.Screen
                name="transactions"
                options={{
                    title: 'Transactions',
                    tabBarIcon: ({ focused }) => (
                        <TabIcon active={focused} colors={colors}><SwapIcon active={focused} colors={colors} /></TabIcon>
                    ),
                }}
            />
            <Tabs.Screen
                name="fraud"
                options={{
                    title: 'Fraud',
                    tabBarBadge: alertCount > 0 ? alertCount : undefined,
                    tabBarBadgeStyle: [styles.badge, { backgroundColor: colors.danger, color: colors.white }],
                    tabBarIcon: ({ focused }) => (
                        <TabIcon active={focused} colors={colors}><ShieldIcon active={focused} colors={colors} /></TabIcon>
                    ),
                }}
            />
            <Tabs.Screen
                name="family"
                options={{
                    title: 'Family',
                    tabBarIcon: ({ focused }) => (
                        <TabIcon active={focused} colors={colors}><FamilyIcon active={focused} colors={colors} /></TabIcon>
                    ),
                }}
            />
            <Tabs.Screen
                name="more"
                options={{
                    title: 'More',
                    tabBarIcon: ({ focused }) => (
                        <TabIcon active={focused} colors={colors}><MoreIcon active={focused} colors={colors} /></TabIcon>
                    ),
                }}
            />
        </Tabs>
    );
}

const styles = StyleSheet.create({
    tabBar: {
        position: 'absolute',
        borderTopWidth: 1,
        height: Platform.OS === 'ios' ? 88 : 70,
        paddingBottom: Platform.OS === 'ios' ? 28 : 10,
        paddingTop: 10,
        backgroundColor: 'transparent',
        elevation: 0,
    },
    tabLabel: {
        fontFamily: Typography.fontBodyMedium,
        fontSize: 10,
        letterSpacing: 0.2,
        marginTop: 4,
    },
    iconWrap: {
        alignItems: 'center',
        justifyContent: 'center',
        width: 44,
        height: 30,
        borderRadius: Radii.full,
    },
    iconWrapActive: {
        // dynamic color handled in style array
    },
    badge: {
        fontSize: 10,
        fontFamily: Typography.fontBold,
        minWidth: 18,
        height: 18,
        borderRadius: 9,
    },
});
