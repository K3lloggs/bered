import React, { createContext, useContext, useReducer, useCallback } from 'react';
import type { ContactMethod, SizingDirection } from '../types/repair';

export interface RepairFormState {
  name: string; phone: string; email: string; contactMethod: ContactMethod;
  itemType: string; metal: string; gemstones: string[]; itemNotes: string;
  currentSize: string; requestedSize: string; sizingDirection: SizingDirection | '';
  wear: string[]; description: string; photoUris: string[];
}

type Action =
  | { type: 'SET_FIELD'; field: keyof RepairFormState; value: string }
  | { type: 'TOGGLE_ARRAY'; field: 'gemstones' | 'wear'; value: string }
  | { type: 'ADD_PHOTO'; uri: string }
  | { type: 'REMOVE_PHOTO'; uri: string }
  | { type: 'RESET' };

const init: RepairFormState = {
  name: '', phone: '', email: '', contactMethod: 'phone',
  itemType: '', metal: '', gemstones: [], itemNotes: '',
  currentSize: '', requestedSize: '', sizingDirection: '', wear: [], description: '',
  photoUris: [],
};

function reducer(state: RepairFormState, action: Action): RepairFormState {
  switch (action.type) {
    case 'SET_FIELD': return { ...state, [action.field]: action.value };
    case 'TOGGLE_ARRAY': {
      const arr = state[action.field] as string[];
      const next = arr.includes(action.value) ? arr.filter(v => v !== action.value) : [...arr, action.value];
      return { ...state, [action.field]: next };
    }
    case 'ADD_PHOTO':
      return state.photoUris.length >= 5 ? state : { ...state, photoUris: [...state.photoUris, action.uri] };
    case 'REMOVE_PHOTO':
      return { ...state, photoUris: state.photoUris.filter(u => u !== action.uri) };
    case 'RESET': return { ...init };
    default: return state;
  }
}

interface Ctx {
  state: RepairFormState;
  setField: (f: keyof RepairFormState, v: string) => void;
  toggleArray: (f: 'gemstones' | 'wear', v: string) => void;
  addPhoto: (uri: string) => void;
  removePhoto: (uri: string) => void;
  reset: () => void;
}

const RepairFormContext = createContext<Ctx | null>(null);

export function RepairFormProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(reducer, init);
  const setField = useCallback((f: keyof RepairFormState, v: string) => dispatch({ type: 'SET_FIELD', field: f, value: v }), []);
  const toggleArray = useCallback((f: 'gemstones' | 'wear', v: string) => dispatch({ type: 'TOGGLE_ARRAY', field: f, value: v }), []);
  const addPhoto = useCallback((uri: string) => dispatch({ type: 'ADD_PHOTO', uri }), []);
  const removePhoto = useCallback((uri: string) => dispatch({ type: 'REMOVE_PHOTO', uri }), []);
  const reset = useCallback(() => dispatch({ type: 'RESET' }), []);
  return (
    <RepairFormContext.Provider value={{ state, setField, toggleArray, addPhoto, removePhoto, reset }}>
      {children}
    </RepairFormContext.Provider>
  );
}

export function useRepairForm() {
  const ctx = useContext(RepairFormContext);
  if (!ctx) throw new Error('useRepairForm must be inside RepairFormProvider');
  return ctx;
}
