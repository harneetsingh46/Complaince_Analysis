// Maps backend enum values (including backend typos like "diagonistic",
// "complaint", "non_complaint") to clean display labels and Tailwind badge tones.

export const PRODUCT_TYPES = [
  { value: "drug", label: "Drug" },
  { value: "medical_device", label: "Medical device" },
  { value: "software", label: "Software" },
  { value: "ai_system", label: "AI system" },
  { value: "diagonistic", label: "Diagnostic" },
  { value: "other", label: "Other" },
];

export const RISK_CATEGORIES = [
  { value: "low", label: "Low" },
  { value: "medium", label: "Medium" },
  { value: "high", label: "High" },
  { value: "critical", label: "Critical" },
];

export const RISK_TONES = {
  low: "success",
  medium: "warning",
  high: "error",
  critical: "error",
};

export const COMPLIANCE_STATUS = {
  draft: { label: "Draft", tone: "neutral" },
  under_review: { label: "Under review", tone: "warning" },
  complaint: { label: "Compliant", tone: "success" },
  non_complaint: { label: "Non-compliant", tone: "error" },
};

const PRODUCT_TYPE_MAP = Object.fromEntries(
  PRODUCT_TYPES.map((item) => [item.value, item.label]),
);

const RISK_LABEL_MAP = Object.fromEntries(
  RISK_CATEGORIES.map((item) => [item.value, item.label]),
);

export const formatProductType = (type) => {
  if (!type) return "-";
  if (PRODUCT_TYPE_MAP[type]) return PRODUCT_TYPE_MAP[type];
  return type
    .replace(/_/g, " ")
    .replace(/^\w/, (ch) => ch.toUpperCase());
};

export const formatRiskLevel = (risk) => {
  if (!risk) return "-";
  return RISK_LABEL_MAP[risk] || risk.replace(/^\w/, (ch) => ch.toUpperCase());
};

export const getStatusMeta = (status) => {
  const key = status || "draft";
  return (
    COMPLIANCE_STATUS[key] || {
      label: key.replace(/_/g, " ").replace(/^\w/, (ch) => ch.toUpperCase()),
      tone: "neutral",
    }
  );
};
