import { StyleSheet, View } from 'react-native';
import { Chip } from './Chip';
import { spacing } from '../../theme/tokens';

type Option = string | { label: string; icon?: string };

interface ChipGroupProps {
  options: readonly Option[];
  // string => single select, string[] => multi select
  value: string | string[];
  onSelect: (label: string) => void;
}

export function ChipGroup({ options, value, onSelect }: ChipGroupProps) {
  const isActive = (label: string) =>
    Array.isArray(value) ? value.includes(label) : value === label;

  return (
    <View style={s.wrap}>
      {options.map((opt) => {
        const label = typeof opt === 'string' ? opt : opt.label;
        const icon = typeof opt === 'string' ? undefined : opt.icon;
        return (
          <Chip key={label} label={label} icon={icon} active={isActive(label)} onPress={() => onSelect(label)} />
        );
      })}
    </View>
  );
}

const s = StyleSheet.create({
  wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
});
