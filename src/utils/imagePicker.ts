import * as ImagePicker from 'expo-image-picker';
import { Alert, Linking } from 'react-native';

function showPermissionDeniedAlert(label: string, canAskAgain: boolean) {
  if (!canAskAgain) {
    Alert.alert(
      `${label} Permission Revoked`,
      `${label} access was denied. Enable it in device Settings to continue.`,
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Open Settings', onPress: () => Linking.openSettings().catch(() => {}) },
      ]
    );
    return;
  }

  Alert.alert(
    `${label} Permission Denied`,
    `Allow ${label.toLowerCase()} access when prompted to select an image.`
  );
}

export async function pickGalleryImage(): Promise<string | null> {
  try {
    const current = await ImagePicker.getMediaLibraryPermissionsAsync();
    if (!current.granted) {
      if (!current.canAskAgain) {
        showPermissionDeniedAlert('Photo Library', false);
        return null;
      }
      const requested = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!requested.granted) {
        showPermissionDeniedAlert('Photo Library', requested.canAskAgain);
        return null;
      }
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.75,
    });

    if (result.canceled || !result.assets || result.assets.length === 0) {
      return null;
    }

    return result.assets[0].uri;
  } catch {
    Alert.alert('Gallery Error', 'Unable to open photo library right now.');
    return null;
  }
}

export async function captureCameraImage(): Promise<string | null> {
  try {
    const current = await ImagePicker.getCameraPermissionsAsync();
    if (!current.granted) {
      if (!current.canAskAgain) {
        showPermissionDeniedAlert('Camera', false);
        return null;
      }
      const requested = await ImagePicker.requestCameraPermissionsAsync();
      if (!requested.granted) {
        showPermissionDeniedAlert('Camera', requested.canAskAgain);
        return null;
      }
    }

    const result = await ImagePicker.launchCameraAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.75,
    });

    if (result.canceled || !result.assets || result.assets.length === 0) {
      return null;
    }

    return result.assets[0].uri;
  } catch {
    Alert.alert(
      'Camera Unavailable',
      'Camera capture is not available on this simulator or device.'
    );
    return null;
  }
}

export const pickLocalImage = pickGalleryImage;
