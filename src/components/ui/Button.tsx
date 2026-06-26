import { ActivityIndicator, Pressable, StyleSheet, Text, ViewStyle } from 'react-native';
import { colors, radii, spacing } from '../../theme/tokens';
import { haptic } from '../../lib/haptics';

interface ButtonProps {
  label: string;
  onPress: () => void;
  variant?: 'primary' | 'ghost';
  disabled?: boolean;
  loading?: boolean;
  style?: ViewStyle;
}

export function Button({ label, onPress, variant = 'primary', disabled, loading, style }: ButtonProps) {
  const primary = variant === 'primary';
  const blocked = disabled || loading;

  const handlePress = () => {
    if (blocked) return;
    haptic.light();
    onPress();
  };

  return (
    <Pressable
      onPress={handlePress}
      disabled={blocked}
      style={({ pressed }) => [
        s.base,
        primary ? s.primary : s.ghost,
        disabled && s.disabled,
        pressed && !blocked && s.pressed,
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={primary ? colors.bg : colors.text} />
      ) : (
        <Text style={[s.text, primary ? s.primaryText : s.ghostText]}>{label}</Text>
      )}
    </Pressable>
  );
}

const s = StyleSheet.create({
  base: {
    width: '100%',
    minHeight: 54,
    paddingVertical: spacing.md,
    borderRadius: radii.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primary: { backgroundColor: colors.gold },
  ghost: { borderWidth: 1, borderColor: colors.glassBorder, backgroundColor: 'transparent' },
  disabled: { opacity: 0.4 },
  pressed: { opacity: 0.85, transform: [{ scale: 0.99 }] },
  text: { fontSize: 13, fontWeight: '600', letterSpacing: 1.5, textTransform: 'uppercase' },
  primaryText: { color: colors.bg },
  ghostText: { color: colors.textMid },
});
