import { useCallback } from 'react';
import { Platform } from 'react-native';
import * as ImagePicker from 'expo-image-picker';

interface Options {
  count: number; // how many photos are already selected (lives in form context)
  max?: number;
  onAdd: (uris: string[]) => void;
}

// Controlled photo picker: the selected URIs live in the form context so they
// survive navigation between steps. This hook just opens the camera/gallery and
// hands the picked URIs back via onAdd.
export function usePhotoUpload({ count, max = 5, onAdd }: Options) {
  const remaining = max - count;
  const canAdd = remaining > 0;

  const pickFromGallery = useCallback(async () => {
    if (remaining <= 0) return;
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      quality: 0.8,
      allowsMultipleSelection: true,
      selectionLimit: remaining,
    });
    if (!result.canceled) onAdd(result.assets.map((a) => a.uri));
  }, [remaining, onAdd]);

  const takePhoto = useCallback(async () => {
    if (remaining <= 0 || Platform.OS === 'web') return;
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    if (status !== 'granted') return;
    const result = await ImagePicker.launchCameraAsync({ quality: 0.8 });
    if (!result.canceled) onAdd(result.assets.map((a) => a.uri));
  }, [remaining, onAdd]);

  return { pickFromGallery, takePhoto, canAdd };
}
