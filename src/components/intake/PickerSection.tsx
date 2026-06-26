import { ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { colors, spacing } from '../../theme/tokens';

interface PickerSectionProps {
  title: string;
  optional?: boolean;
  error?: string;
  children: ReactNode;
}

export function PickerSection({ title, optional, error, children }: PickerSectionProps) {
  return (
    <View style={s.wrap}>
      <View style={s.labelRow}>
        <Text style={s.label}>{title}</Text>
        {optional ? <Text style={s.optional}>Optional</Text> : null}
      </View>
      {children}
      {error ? <Text style={s.error}>{error}</Text> : null}
    </View>
  );
}

const s = StyleSheet.create({
  wrap: { marginBottom: spacing.lg },
  labelRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: spacing.md },
  label: { fontSize: 10, fontWeight: '600', letterSpacing: 1.5, textTransform: 'uppercase', color: colors.textDim },
  optional: { fontSize: 10, letterSpacing: 0.5, color: 'rgba(240,237,230,0.35)', textTransform: 'uppercase' },
  error: { fontSize: 12, color: colors.danger, marginTop: 8 },
});
