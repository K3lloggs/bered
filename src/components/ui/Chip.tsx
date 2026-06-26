import { memo } from 'react';
import { Pressable, StyleSheet, Text } from 'react-native';
import { colors, radii, spacing } from '../../theme/tokens';
import { haptic } from '../../lib/haptics';

interface ChipProps {
  label: string;
  icon?: string;
  active: boolean;
  onPress: () => void;
}

export const Chip = memo(function Chip({ label, icon, active, onPress }: ChipProps) {
  const handlePress = () => {
    haptic.select();
    onPress();
  };
  return (
    <Pressable
      onPress={handlePress}
      style={({ pressed }) => [s.chip, active && s.chipActive, pressed && s.pressed]}
    >
      {icon ? <Text style={s.icon}>{icon}</Text> : null}
      <Text style={[s.text, active && s.textActive]}>{label}</Text>
    </Pressable>
  );
});

const s = StyleSheet.create({
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: spacing.sm + 2,
    paddingHorizontal: spacing.md,
    borderRadius: radii.pill,
    borderWidth: 1,
    borderColor: colors.glassBorder,
    backgroundColor: colors.surface,
  },
  chipActive: { borderColor: 'rgba(201,169,110,0.5)', backgroundColor: colors.goldDim },
  pressed: { opacity: 0.7 },
  icon: { fontSize: 14 },
  text: { fontSize: 13, color: colors.textMid, fontWeight: '500' },
  textActive: { color: colors.goldLight, fontWeight: '600' },
});
