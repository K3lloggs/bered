import { useState } from 'react';
import { StyleSheet, Text, TextInput, TextInputProps, View } from 'react-native';
import { colors, radii, spacing } from '../../theme/tokens';

interface FieldProps extends TextInputProps {
  label: string;
  optional?: boolean;
  error?: string;
  hint?: string;
}

export function Field({ label, optional, error, hint, style, multiline, ...rest }: FieldProps) {
  const [focused, setFocused] = useState(false);
  return (
    <View style={s.wrap}>
      <View style={s.labelRow}>
        <Text style={s.label}>{label}</Text>
        {optional ? <Text style={s.optional}>Optional</Text> : null}
      </View>
      <TextInput
        style={[s.input, multiline && s.multiline, focused && s.focused, !!error && s.errored, style]}
        placeholderTextColor={colors.textDim}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        multiline={multiline}
        {...rest}
      />
      {error ? <Text style={s.errorText}>{error}</Text> : hint ? <Text style={s.hint}>{hint}</Text> : null}
    </View>
  );
}

const s = StyleSheet.create({
  wrap: { marginBottom: spacing.lg },
  labelRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: spacing.sm },
  label: { fontSize: 10, fontWeight: '600', letterSpacing: 1.5, textTransform: 'uppercase', color: colors.textDim },
  optional: { fontSize: 10, letterSpacing: 0.5, color: 'rgba(240,237,230,0.35)', textTransform: 'uppercase' },
  input: {
    width: '100%',
    paddingVertical: 14,
    paddingHorizontal: spacing.md,
    fontSize: 15,
    color: colors.text,
    backgroundColor: 'rgba(255,255,255,0.03)',
    borderWidth: 1,
    borderColor: colors.glassBorder,
    borderRadius: radii.md,
  },
  multiline: { minHeight: 104, paddingTop: 14, textAlignVertical: 'top' },
  focused: { borderColor: colors.gold, backgroundColor: 'rgba(255,255,255,0.06)' },
  errored: { borderColor: colors.danger },
  errorText: { fontSize: 12, color: colors.danger, marginTop: 6 },
  hint: { fontSize: 12, color: colors.textDim, marginTop: 6, lineHeight: 16 },
});
