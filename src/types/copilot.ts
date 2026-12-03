import type { ExpertiseLevel, TerrainPreset } from "./product";

export type UIActionType =
  | "SET_EXPERTISE"
  | "SELECT_SIZE"
  | "SET_TERRAIN"
  | "HIGHLIGHT_HOTSPOT"
  | "SET_LOT_QUANTITY"
  | "TOGGLE_ZEN_MODE"
  | "OPEN_SECOND_LIFE"
  | "FILTER_REVIEWS"
  | "SWITCH_PRODUCT";

export interface CopilotUIAction {
  type: UIActionType;
  value: string | number | boolean;
  label: string;
}

export interface SecurityAuditMeta {
  status: "CLEAN" | "BLOCKED_INJECTION" | "RATE_LIMITED" | "SANITIZED";
  riskScore: number; // 0-100
  checksPassed: string[];
  blockedReason?: string;
  engineUsed: "gemini" | "openai" | "mistral" | "local-smart-engine";
  latencyMs: number;
}

export interface CopilotVerdictCard {
  compatibilityScore: number; // 0-100
  verdictLabel: string;
  recommendedSize?: string;
  recommendedWeightKg?: number;
  payloadRemainingKg?: number;
  recommendedTirePressureBar?: string;
  highlights: string[];
  honestWarnings: string[];
}

export interface CopilotMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: string;
  verdict?: CopilotVerdictCard;
  actions?: CopilotUIAction[];
  security?: SecurityAuditMeta;
}

export interface CopilotRequestPayload {
  productSlug: string;
  message: string;
  currentLevel: ExpertiseLevel;
  currentTerrain?: TerrainPreset;
  selectedSize?: string;
  userHeightCm?: number;
  userWeightKg?: number;
}

export interface CopilotResponsePayload {
  reply: string;
  verdict?: CopilotVerdictCard;
  actions: CopilotUIAction[];
  security: SecurityAuditMeta;
}
