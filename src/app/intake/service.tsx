import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { router } from 'expo-router';
import { StepScaffold } from '../../components/intake/StepScaffold';
import { PickerSection } from '../../components/intake/PickerSection';
import { Field } from '../../components/ui/Field';
import { ChipGroup } from '../../components/ui/ChipGroup';
import { useRepairForm } from '../../context/RepairFormContext';
import { RING_TYPES, SIZING_DIRECTIONS, WEAR_OPTIONS } from '../../lib/constants';
import { required } from '../../lib/validators';
import { haptic } from '../../lib/haptics';
import { spacing } from '../../theme/tokens';
import type { SizingDirection } from '../../types/repair';

const dirLabel = (d: SizingDirection | '') => (d === 'up' ? 'Size Up' : d === 'down' ? 'Size Down' : '');

export default function ServiceScreen() {
  const { state, setField, toggleArray } = useRepairForm();
  const [attempted, setAttempted] = useState(false);
  const isRing = RING_TYPES.includes(state.itemType);

  const descErr = !required(state.description) ? 'Please tell us what needs fixing' : '';
  const valid = !descErr;

  const onContinue = () => {
    if (!valid) {
      setAttempted(true);
      haptic.error();
      return;
    }
    haptic.success();
    router.push('/intake/photos');
  };

  return (
    <StepScaffold title="What needs repair?" subtitle="Tell us what’s wrong — in your own words is fine." onContinue={onContinue}>
      {isRing ? (
        <PickerSection title="Ring sizing" optional>
          <View style={s.sizeRow}>
            <View style={s.sizeField}>
              <Field
                label="Current size"
                value={state.currentSize}
                onChangeText={(t) => setField('currentSize', t)}
                placeholder="e.g. 6"
                keyboardType="decimal-pad"
              />
            </View>
            <View style={s.sizeField}>
              <Field
                label="Desired size"
                value={state.requestedSize}
                onChangeText={(t) => setField('requestedSize', t)}
                placeholder="e.g. 7"
                keyboardType="decimal-pad"
              />
            </View>
          </View>
          <ChipGroup
            options={SIZING_DIRECTIONS}
            value={dirLabel(state.sizingDirection)}
            onSelect={(l) => setField('sizingDirection', l === 'Size Up' ? 'up' : 'down')}
          />
        </PickerSection>
      ) : null}

      <PickerSection title="Visible wear" optional>
        <ChipGroup options={WEAR_OPTIONS} value={state.wear} onSelect={(l) => toggleArray('wear', l)} />
      </PickerSection>

      <Field
        label="Describe the issue"
        value={state.description}
        onChangeText={(t) => setField('description', t)}
        placeholder="e.g. The clasp won’t stay closed and one prong looks bent."
        multiline
        error={attempted ? descErr : ''}
      />
    </StepScaffold>
  );
}

const s = StyleSheet.create({
  sizeRow: { flexDirection: 'row', gap: spacing.md, marginBottom: spacing.xs },
  sizeField: { flex: 1 },
});
