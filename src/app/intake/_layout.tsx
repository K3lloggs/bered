import { Stack, router, useSegments } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ProgressBar } from '../../components/ui/ProgressBar';
import { colors, spacing } from '../../theme/tokens';

const STEPS = ['customer', 'item', 'service', 'photos'];

export default function IntakeLayout() {
  const segments = useSegments();
  const current = segments[segments.length - 1];
  const idx = STEPS.indexOf(current);
  const step = idx >= 0 ? idx + 1 : 1;
  const insets = useSafeAreaInsets();

  const goBack = () => {
    if (router.canGoBack()) router.back();
    else router.replace('/');
  };

  return (
    <View style={s.flex}>
      <View style={[s.header, { paddingTop: insets.top + spacing.sm }]}>
        <View style={s.row}>
          <Pressable onPress={goBack} hitSlop={12} style={s.navBtn}>
            <Text style={s.back}>‹ Back</Text>
          </Pressable>
          <Text style={s.count}>Step {step} of 4</Text>
          <Pressable onPress={() => router.replace('/')} hitSlop={12} style={s.navBtn}>
            <Text style={s.close}>✕</Text>
          </Pressable>
        </View>
        <ProgressBar step={step} total={4} />
      </View>
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: colors.bg },
          animation: 'slide_from_right',
        }}
      />
    </View>
  );
}

const s = StyleSheet.create({
  flex: { flex: 1, backgroundColor: colors.bg },
  header: { paddingHorizontal: spacing.lg, paddingBottom: spacing.md, gap: spacing.md },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  navBtn: { minWidth: 56 },
  back: { fontSize: 15, color: colors.textMid },
  count: { fontSize: 11, letterSpacing: 1.5, textTransform: 'uppercase', color: colors.textDim },
  close: { fontSize: 16, color: colors.textMid, textAlign: 'right' },
});
