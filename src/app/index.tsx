import { StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated, { FadeIn, FadeInDown } from 'react-native-reanimated';
import { Button } from '../components/ui/Button';
import { colors, spacing } from '../theme/tokens';

export default function Home() {
  const insets = useSafeAreaInsets();
  return (
    <View style={[s.container, { paddingTop: insets.top, paddingBottom: insets.bottom + spacing.lg }]}>
      <View style={s.hero}>
        <Animated.Text entering={FadeIn.duration(600)} style={s.brand}>
          BERED
        </Animated.Text>
        <Animated.Text entering={FadeInDown.delay(200).duration(500)} style={s.sub}>
          Jewelry · Gifts · Repairs
        </Animated.Text>
      </View>

      <Animated.View entering={FadeInDown.delay(350).duration(500)} style={s.actions}>
        <Text style={s.pitch}>Bring your piece back to life. Submit a repair in under two minutes.</Text>
        <Button label="Submit a repair" onPress={() => router.push('/intake/customer')} />
        <Button label="Check repair status" variant="ghost" onPress={() => router.push('/status/lookup')} />
      </Animated.View>

      <Text style={s.address}>104 S 8th St, Unit 3 · Philadelphia, PA</Text>
    </View>
  );
}

const s = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg, paddingHorizontal: spacing.lg },
  hero: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  brand: { fontSize: 44, fontWeight: '300', letterSpacing: 12, color: colors.gold, marginBottom: spacing.sm },
  sub: { fontSize: 11, letterSpacing: 4, textTransform: 'uppercase', color: colors.textDim },
  actions: { gap: spacing.md, marginBottom: spacing.xl },
  pitch: { fontSize: 14, color: colors.textMid, textAlign: 'center', lineHeight: 21, marginBottom: spacing.sm },
  address: { fontSize: 11, letterSpacing: 0.5, color: colors.textDim, textAlign: 'center' },
});
