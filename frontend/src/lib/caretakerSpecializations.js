export const CARETAKER_SPECIALIZATIONS = [
  { id: 'dog_walking', label: 'Dog Walking', icon: 'directions_walk' },
  { id: 'grooming', label: 'Grooming', icon: 'content_cut' },
  { id: 'other_pet_care', label: 'Other Pet Care Services', icon: 'pets' },
];

export const getCaretakerSpecLabel = (id) =>
  CARETAKER_SPECIALIZATIONS.find((s) => s.id === id)?.label || id;
