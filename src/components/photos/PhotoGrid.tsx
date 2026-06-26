import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Image } from 'expo-image';
import { colors, radii, spacing } from '../../theme/tokens';
import { haptic } from '../../lib/haptics';

interface PhotoGridProps {
  uris: string[];
  canAdd: boolean;
  onAdd: () => void;
  onRemove: (uri: string) => void;
}

export function PhotoGrid({ uris, canAdd, onAdd, onRemove }: PhotoGridProps) {
  return (
    <View style={s.grid}>
      {uris.map((uri) => (
        <View key={uri} style={s.tile}>
          <Image source={{ uri }} style={s.image} contentFit="cover" transition={150} />
          <Pressable
            style={s.remove}
            hitSlop={8}
            onPress={() => {
              haptic.light();
              onRemove(uri);
            }}
          >
            <Text style={s.removeText}>✕</Text>
          </Pressable>
        </View>
      ))}
      {canAdd ? (
        <Pressable style={({ pressed }) => [s.tile, s.addTile, pressed && s.pressed]} onPress={onAdd}>
          <Text style={s.plus}>＋</Text>
          <Text style={s.addLabel}>Add photo</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

const s = StyleSheet.create({
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.md },
  tile: { width: 100, height: 100, borderRadius: radii.md, overflow: 'hidden' },
  image: { width: '100%', height: '100%', backgroundColor: colors.surface },
  remove: {
    position: 'absolute',
    top: 4,
    right: 4,
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: 'rgba(12,11,15,0.8)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  removeText: { color: colors.text, fontSize: 12, lineHeight: 14 },
  addTile: {
    borderWidth: 1,
    borderColor: 'rgba(201,169,110,0.4)',
    borderStyle: 'dashed',
    backgroundColor: colors.goldDim,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
  },
  pressed: { opacity: 0.7 },
  plus: { fontSize: 24, color: colors.gold, lineHeight: 28 },
  addLabel: { fontSize: 11, color: colors.goldLight, letterSpacing: 0.5 },
});
