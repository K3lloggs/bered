import { useState } from 'react';
import { Alert, Platform, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { StepScaffold } from '../../components/intake/StepScaffold';
import { PhotoGrid } from '../../components/photos/PhotoGrid';
import { useRepairForm } from '../../context/RepairFormContext';
import { usePhotoUpload } from '../../hooks/usePhotoUpload';
import { submitRepairOrder } from '../../lib/orders';
import { haptic } from '../../lib/haptics';
import { colors, spacing } from '../../theme/tokens';

export default function PhotosScreen() {
  const { state, addPhoto, removePhoto, reset } = useRepairForm();
  const [submitting, setSubmitting] = useState(false);

  const { pickFromGallery, takePhoto, canAdd } = usePhotoUpload({
    count: state.photoUris.length,
    onAdd: (uris) => uris.forEach(addPhoto),
  });

  const choosePhotoSource = () => {
    if (Platform.OS === 'web') {
      pickFromGallery();
      return;
    }
    Alert.alert('Add a photo', undefined, [
      { text: 'Take photo', onPress: takePhoto },
      { text: 'Choose from library', onPress: pickFromGallery },
      { text: 'Cancel', style: 'cancel' },
    ]);
  };

  const onSubmit = async () => {
    setSubmitting(true);
    try {
      const referenceNumber = await submitRepairOrder(state);
      haptic.success();
      reset();
      router.replace({ pathname: '/confirmation', params: { ref: referenceNumber } });
    } catch (e) {
      haptic.error();
      Alert.alert(
        'Something went wrong',
        "We couldn't submit your request just now. Please check your connection and try again.",
      );
    } finally {
      setSubmitting(false);
    }
  };

  const count = state.photoUris.length;

  return (
    <StepScaffold
      title="Show us your piece"
      subtitle="Clear photos help us give you an accurate estimate."
      continueLabel="Submit repair request"
      onContinue={onSubmit}
      loading={submitting}
    >
      <PhotoGrid uris={state.photoUris} canAdd={canAdd} onAdd={choosePhotoSource} onRemove={removePhoto} />
      <Text style={s.hint}>
        {count === 0
          ? 'Add 1–5 photos. Optional, but it speeds things up.'
          : `${count} of 5 added${count < 5 ? ' — add more if it helps show the damage.' : '.'}`}
      </Text>
      <View style={s.reassure}>
        <Text style={s.reassureText}>
          You’re all set. After you submit, we’ll review your piece and text or email you within 24 hours with an
          estimate.
        </Text>
      </View>
    </StepScaffold>
  );
}

const s = StyleSheet.create({
  hint: { fontSize: 13, color: colors.textDim, marginTop: spacing.md, lineHeight: 18 },
  reassure: {
    marginTop: spacing.xl,
    padding: spacing.md,
    borderRadius: 10,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.glassBorder,
  },
  reassureText: { fontSize: 13, color: colors.textMid, lineHeight: 20 },
});
