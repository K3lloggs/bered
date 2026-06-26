import { useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { Field } from '../../components/ui/Field';
import { Button } from '../../components/ui/Button';
import { lookupOrder, type LookupResult } from '../../lib/orders';
import { formatPhone } from '../../lib/validators';
import { haptic } from '../../lib/haptics';
import { colors, radii, spacing } from '../../theme/tokens';

const FLOW: { key: string; label: string }[] = [
  { key: 'submitted', label: 'Submitted' },
  { key: 'reviewed', label: 'Reviewed by our jeweler' },
  { key: 'quoted', label: 'Estimate sent' },
  { key: 'approved', label: 'Estimate approved' },
  { key: 'in_progress', label: 'Repair in progress' },
  { key: 'ready', label: 'Ready for pickup' },
  { key: 'picked_up', label: 'Picked up' },
];

export default function StatusLookup() {
  const insets = useSafeAreaInsets();
  const [refNum, setRefNum] = useState('');
  const [phone, setPhone] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<LookupResult | null>(null);
  const [notFound, setNotFound] = useState(false);

  const canSubmit = refNum.trim().length > 0 && phone.trim().length > 0;

  const onLookup = async () => {
    setLoading(true);
    setNotFound(false);
    setResult(null);
    try {
      const order = await lookupOrder(refNum, phone);
      if (order) {
        haptic.success();
        setResult(order);
      } else {
        haptic.error();
        setNotFound(true);
      }
    } catch {
      haptic.error();
      setNotFound(true);
    } finally {
      setLoading(false);
    }
  };

  const currentIdx = result ? FLOW.findIndex((f) => f.key === result.status) : -1;

  return (
    <KeyboardAvoidingView style={s.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <View style={[s.header, { paddingTop: insets.top + spacing.sm }]}>
        <Pressable onPress={() => router.replace('/')} hitSlop={12}>
          <Text style={s.back}>‹ Back</Text>
        </Pressable>
      </View>
      <ScrollView
        contentContainerStyle={[s.content, { paddingBottom: insets.bottom + spacing.xl }]}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <Text style={s.title}>Check your repair</Text>
        <Text style={s.sub}>Enter your reference number and phone to see where things stand.</Text>

        <Field
          label="Reference number"
          value={refNum}
          onChangeText={(t) => setRefNum(t.toUpperCase())}
          placeholder="BRD-2026-0042"
          autoCapitalize="characters"
        />
        <Field
          label="Phone number"
          value={phone}
          onChangeText={(t) => setPhone(formatPhone(t))}
          placeholder="(215) 555-0199"
          keyboardType="phone-pad"
        />
        <Button label="Look up repair" onPress={onLookup} loading={loading} disabled={!canSubmit} />

        {notFound ? (
          <Animated.View entering={FadeInDown.duration(300)} style={s.notFound}>
            <Text style={s.notFoundText}>
              We couldn’t find a repair with those details. Double-check your reference number and phone, then try
              again.
            </Text>
          </Animated.View>
        ) : null}

        {result ? (
          <Animated.View entering={FadeInDown.duration(350)} style={s.resultCard}>
            <Text style={s.resultRef}>{result.referenceNumber}</Text>
            <Text style={s.resultItem}>{result.itemType}</Text>
            <View style={s.timeline}>
              {FLOW.map((stage, i) => {
                const done = i < currentIdx;
                const active = i === currentIdx;
                return (
                  <View key={stage.key} style={s.stageRow}>
                    <View style={s.railCol}>
                      <View style={[s.dot, (done || active) && s.dotOn, active && s.dotActive]} />
                      {i < FLOW.length - 1 ? <View style={[s.rail, done && s.railOn]} /> : null}
                    </View>
                    <Text style={[s.stageLabel, active && s.stageActive, done && s.stageDone]}>{stage.label}</Text>
                  </View>
                );
              })}
            </View>
            {result.estimate ? (
              <View style={s.estimate}>
                <Text style={s.estimateLabel}>Estimate</Text>
                <Text style={s.estimateAmount}>${result.estimate.amount}</Text>
                <Text style={s.estimateTurn}>{result.estimate.turnaround}</Text>
              </View>
            ) : null}
          </Animated.View>
        ) : null}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const s = StyleSheet.create({
  flex: { flex: 1, backgroundColor: colors.bg },
  header: { paddingHorizontal: spacing.lg, paddingBottom: spacing.md },
  back: { fontSize: 15, color: colors.textMid },
  content: { paddingHorizontal: spacing.lg, paddingTop: spacing.sm },
  title: { fontSize: 26, fontWeight: '400', color: colors.text, marginBottom: 6 },
  sub: { fontSize: 14, color: colors.textDim, lineHeight: 20, marginBottom: spacing.xl },
  notFound: {
    marginTop: spacing.lg,
    padding: spacing.md,
    borderRadius: radii.md,
    backgroundColor: 'rgba(232,93,93,0.08)',
    borderWidth: 1,
    borderColor: 'rgba(232,93,93,0.3)',
  },
  notFoundText: { fontSize: 13, color: colors.text, lineHeight: 19 },
  resultCard: {
    marginTop: spacing.xl,
    padding: spacing.lg,
    borderRadius: radii.lg,
    backgroundColor: colors.glass,
    borderWidth: 1,
    borderColor: colors.glassBorder,
  },
  resultRef: { fontSize: 18, fontWeight: '500', letterSpacing: 1, color: colors.gold },
  resultItem: { fontSize: 13, color: colors.textDim, marginBottom: spacing.lg },
  timeline: { marginTop: spacing.xs },
  stageRow: { flexDirection: 'row', alignItems: 'flex-start' },
  railCol: { width: 24, alignItems: 'center' },
  dot: { width: 12, height: 12, borderRadius: 6, borderWidth: 1.5, borderColor: colors.glassBorder, backgroundColor: 'transparent' },
  dotOn: { borderColor: colors.gold, backgroundColor: colors.gold },
  dotActive: { backgroundColor: colors.goldLight, borderColor: colors.goldLight },
  rail: { width: 2, height: 22, backgroundColor: colors.glassBorder, marginVertical: 2 },
  railOn: { backgroundColor: colors.gold },
  stageLabel: { flex: 1, fontSize: 14, color: colors.textDim, paddingBottom: spacing.md, marginLeft: spacing.sm, lineHeight: 16 },
  stageActive: { color: colors.text, fontWeight: '600' },
  stageDone: { color: colors.textMid },
  estimate: {
    marginTop: spacing.md,
    padding: spacing.md,
    borderRadius: radii.md,
    backgroundColor: colors.goldDim,
    borderWidth: 1,
    borderColor: 'rgba(201,169,110,0.3)',
  },
  estimateLabel: { fontSize: 10, letterSpacing: 1.5, textTransform: 'uppercase', color: colors.textDim, marginBottom: 4 },
  estimateAmount: { fontSize: 24, fontWeight: '500', color: colors.gold },
  estimateTurn: { fontSize: 13, color: colors.textMid, marginTop: 2 },
});
