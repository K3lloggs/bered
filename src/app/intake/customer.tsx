import { useState } from 'react';
import { router } from 'expo-router';
import { StepScaffold } from '../../components/intake/StepScaffold';
import { PickerSection } from '../../components/intake/PickerSection';
import { Field } from '../../components/ui/Field';
import { ChipGroup } from '../../components/ui/ChipGroup';
import { useRepairForm } from '../../context/RepairFormContext';
import { CONTACT_METHODS } from '../../lib/constants';
import { formatPhone, isValidEmail, isValidPhone, required } from '../../lib/validators';
import { haptic } from '../../lib/haptics';
import type { ContactMethod } from '../../types/repair';

const cap = (v: string) => v.charAt(0).toUpperCase() + v.slice(1);

export default function CustomerScreen() {
  const { state, setField } = useRepairForm();
  const [attempted, setAttempted] = useState(false);

  const nameErr = !required(state.name) ? 'Please enter your name' : '';
  const phoneErr = !required(state.phone)
    ? 'Please enter a phone number'
    : !isValidPhone(state.phone)
      ? 'Enter a valid phone number'
      : '';
  const emailErr = state.email && !isValidEmail(state.email) ? 'Enter a valid email' : '';
  const valid = !nameErr && !phoneErr && !emailErr;

  const onContinue = () => {
    if (!valid) {
      setAttempted(true);
      haptic.error();
      return;
    }
    haptic.success();
    router.push('/intake/item');
  };

  return (
    <StepScaffold title="Tell us about you" subtitle="So we can reach you about your repair." onContinue={onContinue}>
      <Field
        label="Full name"
        value={state.name}
        onChangeText={(t) => setField('name', t)}
        placeholder="Jane Doe"
        autoCapitalize="words"
        autoComplete="name"
        error={attempted ? nameErr : ''}
      />
      <Field
        label="Phone number"
        value={state.phone}
        onChangeText={(t) => setField('phone', formatPhone(t))}
        placeholder="(215) 555-0199"
        keyboardType="phone-pad"
        autoComplete="tel"
        error={attempted ? phoneErr : ''}
      />
      <Field
        label="Email"
        optional
        value={state.email}
        onChangeText={(t) => setField('email', t)}
        placeholder="jane@email.com"
        keyboardType="email-address"
        autoCapitalize="none"
        autoComplete="email"
        error={attempted ? emailErr : ''}
      />
      <PickerSection title="Preferred contact method">
        <ChipGroup
          options={CONTACT_METHODS}
          value={cap(state.contactMethod)}
          onSelect={(label) => setField('contactMethod', label.toLowerCase() as ContactMethod)}
        />
      </PickerSection>
    </StepScaffold>
  );
}
