// Root layout — font loading + query provider + auth gate
import { useEffect } from 'react';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import {
    useFonts,
    Syne_600SemiBold,
    Syne_700Bold,
    Syne_800ExtraBold,
} from '@expo-google-fonts/syne';
import {
    DMSans_400Regular,
    DMSans_500Medium,
    DMSans_600SemiBold,
} from '@expo-google-fonts/dm-sans';
import * as SplashScreen from 'expo-splash-screen';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { Colors } from '../src/theme';
import { startNotificationListener } from '../src/services/notificationService';
import TransactionCategoryModal from '../src/components/ui/TransactionCategoryModal';

SplashScreen.preventAutoHideAsync();

const queryClient = new QueryClient({
    defaultOptions: {
        queries: {
            retry: 2,
            staleTime: 30_000,
        },
    },
});

export default function RootLayout() {
    const [fontsLoaded] = useFonts({
        Syne_600SemiBold,
        Syne_700Bold,
        Syne_800ExtraBold,
        DMSans_400Regular,
        DMSans_500Medium,
        DMSans_600SemiBold,
    });

    useEffect(() => {
        if (fontsLoaded) {
            SplashScreen.hideAsync();
            // Start listening for payment notifications (Android only, gracefully no-ops on Expo Go)
            startNotificationListener();
        }
    }, [fontsLoaded]);

    if (!fontsLoaded) return null;

    return (
        <GestureHandlerRootView style={{ flex: 1, backgroundColor: Colors.bg }}>
            <QueryClientProvider client={queryClient}>
                <StatusBar style="light" backgroundColor={Colors.bg} />
                <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: Colors.bg } }}>
                    <Stack.Screen name="(auth)" />
                    <Stack.Screen name="(tabs)" />
                </Stack>
                {/* Global modal — shows whenever a payment notification is intercepted */}
                <TransactionCategoryModal />
            </QueryClientProvider>
        </GestureHandlerRootView>
    );
}
