import { Alert, Platform } from 'react-native';

/**
 * Cross-platform single-button alert that works reliably on both Web and Native.
 * React Native Web's `Alert.alert` is a no-op, so Web uses `window.alert`.
 */
export function showAlert(title: string, message?: string, onAcknowledge?: () => void): void {
  const body = message ? `${title}\n\n${message}` : title;
  if (Platform.OS === 'web' && typeof window !== 'undefined') {
    window.alert(body);
    onAcknowledge?.();
    return;
  }
  Alert.alert(
    title,
    message,
    onAcknowledge ? [{ text: 'OK', onPress: onAcknowledge }] : undefined,
  );
}

/**
 * Cross-platform destructive/confirmation dialog that invokes `onConfirm` on both Web and Native.
 */
export function showConfirm(
  title: string,
  message: string,
  onConfirm: () => void,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
): void {
  if (Platform.OS === 'web' && typeof window !== 'undefined') {
    if (window.confirm(`${title}\n\n${message}`)) {
      onConfirm();
    }
    return;
  }
  Alert.alert(title, message, [
    { text: cancelLabel, style: 'cancel' },
    { text: confirmLabel, style: 'destructive', onPress: onConfirm },
  ]);
}
