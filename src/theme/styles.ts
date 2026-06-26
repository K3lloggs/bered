import { StyleSheet } from 'react-native';
import { colors, spacing, radii } from './tokens';

export const sharedStyles = StyleSheet.create({
  card: {
    backgroundColor: colors.glass,
    borderColor: colors.glassBorder,
    borderWidth: 1,
    borderRadius: radii.lg,
    padding: 28,
  },
  label: {
    fontSize: 10, fontWeight: '600', letterSpacing: 1.5,
    textTransform: 'uppercase', color: colors.textDim, marginBottom: spacing.sm,
  },
  input: {
    width: '100%', paddingVertical: 14, paddingHorizontal: spacing.md,
    fontSize: 15, color: colors.text,
    backgroundColor: 'rgba(255,255,255,0.03)',
    borderWidth: 1, borderColor: colors.glassBorder, borderRadius: radii.md,
  },
  inputFocused: {
    borderColor: colors.gold, backgroundColor: 'rgba(255,255,255,0.06)',
  },
  chip: {
    paddingVertical: spacing.sm, paddingHorizontal: spacing.md,
    borderRadius: radii.pill, borderWidth: 1,
    borderColor: colors.glassBorder, backgroundColor: colors.surface,
  },
  chipActive: {
    borderColor: 'rgba(201,169,110,0.4)', backgroundColor: colors.goldDim,
  },
  sectionTitle: {
    fontSize: 24, fontWeight: '400', color: colors.text,
    letterSpacing: 0.5, marginBottom: 4,
  },
  sectionSub: {
    fontSize: 13, color: colors.textDim, lineHeight: 20, marginBottom: spacing.lg,
  },
});
