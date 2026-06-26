import { StyleSheet, Text, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated, { FadeIn, FadeInDown } from 'react-native-reanimated';
import { Button } from '../components/ui/Button';
import { colors, radii, spacing } from '../theme/tokens';

export default function Confirmation() {
  const { ref } = useLocalSearchParams<{ ref?: string }>();
  const insets = useSafeAreaInsets();

  return (
    <View style={[s.container, { paddingTop: insets.top, paddingBottom: insets.bottom + spacing.lg }]}>
      <View style={s.center}>
        <Animated.View entering={FadeIn.duration(400)} style={s.checkWrap}>
          <Text style={s.check}>✓</Text>
        </Animated.View>
        <Animated.Text entering={FadeInDown.delay(150).duration(400)} style={s.title}>
          Request submitted
        </Animated.Text>
        <Animated.Text entering={FadeInDown.delay(250).duration(400)} style={s.sub}>
          We’ve got your piece. We’ll review it and contact you within 24 hours with an estimate.
        </Animated.Text>

        {ref ? (
          <Animated.View entering={FadeInDown.delay(350).duration(400)} style={s.refCard}>
            <Text style={s.refLabel}>Your reference number</Text>
            <Text style={s.refNumber}>{ref}</Text>
            <Text style={s.refHint}>Keep this to check your repair status anytime.</Text>
          </Animated.View>
        ) : null}
      </View>

      <View style={s.actions}>
        <Button
          label="Check status"
          variant="ghost"
          onPress={() => router.replace('/status/lookup')}
        />
        <Button label="Done" onPress={() => router.replace('/')} />
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg, paddingHorizontal: spacing.lg },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  checkWrap: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: colors.goldDim,
    borderWidth: 1,
    borderColor: 'rgba(201,169,110,0.4)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.xl,
  },
  check: { fontSize: 34, color: colors.gold, lineHeight: 40 },
  title: { fontSize: 28, fontWeight: '400', color: colors.text, marginBottom: spacing.md, textAlign: 'center' },
  sub: {
    fontSize: 14,
    color: colors.textDim,
    textAlign: 'center',
    lineHeight: 22,
    maxWidth: 320,
    marginBottom: spacing.xl,
  },
  refCard: {
    width: '100%',
    maxWidth: 320,
    padding: spacing.lg,
    borderRadius: radii.lg,
    backgroundColor: colors.glass,
    borderWidth: 1,
    borderColor: colors.glassBorder,
    alignItems: 'center',
  },
  refLabel: { fontSize: 10, letterSpacing: 1.5, textTransform: 'uppercase', color: colors.textDim, marginBottom: spacing.sm },
  refNumber: { fontSize: 26, fontWeight: '500', letterSpacing: 2, color: colors.gold, marginBottom: spacing.sm },
  refHint: { fontSize: 12, color: colors.textDim, textAlign: 'center', lineHeight: 16 },
  actions: { gap: spacing.md },
});
