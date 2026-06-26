import { useState } from 'react';
import { router } from 'expo-router';
import { StepScaffold } from '../../components/intake/StepScaffold';
import { PickerSection } from '../../components/intake/PickerSection';
import { Field } from '../../components/ui/Field';
import { ChipGroup } from '../../components/ui/ChipGroup';
import { useRepairForm } from '../../context/RepairFormContext';
import { GEMSTONES, ITEM_TYPES, METALS } from '../../lib/constants';
import { haptic } from '../../lib/haptics';

export default function ItemScreen() {
  const { state, setField, toggleArray } = useRepairForm();
  const [attempted, setAttempted] = useState(false);

  const typeErr = !state.itemType ? 'Please choose what you’re bringing in' : '';
  const metalErr = !state.metal ? 'Please choose a metal (or “Not Sure”)' : '';
  const valid = !typeErr && !metalErr;

  const onContinue = () => {
    if (!valid) {
      setAttempted(true);
      haptic.error();
      return;
    }
    haptic.success();
    router.push('/intake/service');
  };

  return (
    <StepScaffold title="What are you bringing in?" subtitle="A few quick details about your piece." onContinue={onContinue}>
      <PickerSection title="Item type" error={attempted ? typeErr : ''}>
        <ChipGroup options={ITEM_TYPES} value={state.itemType} onSelect={(l) => setField('itemType', l)} />
      </PickerSection>
      <PickerSection title="Metal" error={attempted ? metalErr : ''}>
        <ChipGroup options={METALS} value={state.metal} onSelect={(l) => setField('metal', l)} />
      </PickerSection>
      <PickerSection title="Gemstones" optional>
        <ChipGroup options={GEMSTONES} value={state.gemstones} onSelect={(l) => toggleArray('gemstones', l)} />
      </PickerSection>
      <Field
        label="Anything else about the piece?"
        optional
        value={state.itemNotes}
        onChangeText={(t) => setField('itemNotes', t)}
        placeholder="e.g. it was my grandmother’s, engraving inside the band…"
        multiline
      />
    </StepScaffold>
  );
}
