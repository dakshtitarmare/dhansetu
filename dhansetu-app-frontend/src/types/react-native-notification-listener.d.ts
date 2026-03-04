// Type declarations for react-native-notification-listener
// This native module requires a custom Expo dev build (EAS) — not available in Expo Go.
// The dynamic import in notificationService.ts handles the graceful fallback.

declare module 'react-native-notification-listener' {
    interface Notification {
        packageName: string;
        title: string;
        text: string;
        time?: string;
        extra?: string;
    }

    type PermissionStatus = 'authorized' | 'denied' | 'restricted';

    interface NotificationListener {
        getPermissionStatus(): Promise<PermissionStatus>;
        requestPermission(): Promise<void>;
        startListening(callback: (notification: Notification) => void): void;
        stopListening(): void;
    }

    const NotificationListener: NotificationListener;
    export default NotificationListener;
}
