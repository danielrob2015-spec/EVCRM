export const REGIONS = [
  "ArkLaTex",
  "Central Texas",
  "Golden Triangle",
  "Gulf Coast",
  "Houston",
  "Marcellus/Utica",
  "Midwest",
  "New Mexico South",
  "Northwest",
  "Oklahoma",
  "Other",
  "Plains",
  "Rockies",
  "South Louisiana",
  "South Texas",
  "Southeast",
  "West Texas",
] as const;

export const VISIT_KINDS = [
  { value: "in_person", label: "In person" },
  { value: "phone", label: "Phone" },
  { value: "email", label: "Email" },
] as const;

export const QUERY_PRESETS = [30, 60, 90, 120] as const;

export const DEFAULT_CADENCE_DAYS = 30;
