// app/index.tsx — redirect to auth or tabs based on auth state
import { Redirect } from 'expo-router';
import { useAuthStore } from '../src/store';

export default function Index() {
    const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
    return <Redirect href={(isAuthenticated ? '/(tabs)' : '/(auth)/phone') as any} />;
}
