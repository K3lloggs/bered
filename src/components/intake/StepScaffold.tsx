import { ReactNode } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { Button } from '../ui/Button';
import { colors, spacing } from '../../theme/tokens';

interface StepScaffoldProps {
  title: string;
  subtitle: string;
  continueLabel?: string;
  onContinue: () => void;
  disabled?: boolean;
  loading?: boolean;
  children: ReactNode;
}

export function StepScaffold({
  title,
  subtitle,
  continueLabel = 'Continue',
  onContinue,
  disabled,
  loading,
  children,
}: StepScaffoldProps) {
  const insets = useSafeAreaInsets();
  return (
    <KeyboardAvoidingView style={s.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView
        style={s.flex}
        contentContainerStyle={s.content}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <Animated.View entering={FadeInDown.duration(350).springify().damping(18)}>
          <Text style={s.title}>{title}</Text>
          <Text style={s.sub}>{subtitle}</Text>
          <View style={s.body}>{children}</View>
        </Animated.View>
      </ScrollView>
      <View style={[s.footer, { paddingBottom: insets.bottom + spacing.md }]}>
        <Button label={continueLabel} onPress={onContinue} disabled={disabled} loading={loading} />
      </View>
    </KeyboardAvoidingView>
  );
}

const s = StyleSheet.create({
  flex: { flex: 1, backgroundColor: colors.bg },
  content: { paddingHorizontal: spacing.lg, paddingTop: spacing.lg, paddingBottom: spacing.xl },
  title: { fontSize: 26, fontWeight: '400', color: colors.text, letterSpacing: 0.3, marginBottom: 6 },
  sub: { fontSize: 14, color: colors.textDim, lineHeight: 20, marginBottom: spacing.xl },
  body: { gap: 0 },
  footer: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    borderTopWidth: 1,
    borderTopColor: colors.glassBorder,
    backgroundColor: colors.bg,
  },
});
