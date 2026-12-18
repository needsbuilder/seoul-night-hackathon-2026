export type StoreRole = "primary" | "secondary";
export type StoreStatus = "accepted" | "negotiating" | "rejected" | "standby" | "full";
export type AuthorityLevel = "auto" | "chair_approval" | "auto_stop";

export interface Store {
  id: string;
  name: string;
  licenseMgtNo: string | null;
  licenseCategory: string;
  displayCategory: string;
  address: string;
  lat: number;
  lng: number;
  role: StoreRole;
  ownerName: string;
  walkMinFromHub: number;
  defaultBenefit: string;
  benefitCost: number;
  avgTicket: number;
  status: StoreStatus;
  conditions: string | null;
  maxTables: number | null;
  usedTables: number;
  capacity: number;
  occupancy: number;
  availableUntil: string;
  closingSalesBand: string | null;
  note: string;
}

export interface Campaign {
  id: string;
  areaName: string;
  goal: string;
  budgetLimitWon: number;
  budgetSpentWon: number;
  prohibitions: string;
  status: "draft" | "pending_approval" | "active" | "adjusted_21h" | "settled";
  simulatedTime: string;
  endTime: string;
  planSummary: string;
  planReasons: string[];
  requiresChairApproval: boolean;
  approvalReason: string | null;
  weatherMode: "clear" | "rain";
  retentionRelayActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface ChatMessage {
  id: string;
  storeId: string;
  sender: "agent" | "owner" | "system";
  text: string;
  timestamp: string;
  toolCalls?: Array<{ tool: string; summary: string }>;
}

export interface DecisionLog {
  id: string;
  timestamp: string;
  simTime: string;
  phase: "plan" | "negotiate" | "execute" | "adjust" | "settle";
  authority: AuthorityLevel;
  title: string;
  situation: string;
  reasoning: string;
  actionTaken: string;
  toolsUsed: string[];
  affectedStoreIds: string[];
}

export interface GuestTrip {
  id: string;
  guestCode: string;
  fromStoreId: string;
  fromStoreName: string;
  toStoreId?: string;
  toStoreName?: string;
  thirdStoreId?: string;
  thirdStoreName?: string;
  stage: "checked_in_1st" | "redeemed_2nd" | "redeemed_3rd";
  benefitText?: string;
  thirdBenefitText?: string;
  benefitCostWon: number;
  estimatedSpendWon: number;
  checkedInAt: string;
  redeemedAt?: string;
  thirdRedeemedAt?: string;
  dwellMinutes?: number;
}

export interface SettlementReport {
  generatedAt: string;
  campaignGoal: string;
  totalBudgetWon: number;
  spentBenefitWon: number;
  remainingBudgetWon: number;
  primaryCheckIns: number;
  secondaryRedemptions: number;
  thirdRoundRetentions: number;
  conversionRatePct: number;
  medianDwellMin: number;
  grossAlleySalesEstimateWon: number;
  baselineOffNightEstimateWon: number;
  rawNetIncrementalSalesWon: number;
  populationCorrectionFactor: number;
  adjustedNetSalesWon: number;
  roiPerWon: number;
  workedCombos: Array<{ pair: string; count: number; note: string }>;
  weakCombos: Array<{ pair: string; reason: string; nextAction: string }>;
  nextPlanRecommendation: string;
  autoStopTriggered: boolean;
  modelUsed: string;
}

export interface AppState {
  version: number;
  campaign: Campaign;
  stores: Store[];
  messages: ChatMessage[];
  decisions: DecisionLog[];
  trips: GuestTrip[];
  settlement: SettlementReport | null;
}

export interface LiveAreaSnapshot {
  areaName: string;
  areaCode: string;
  population: {
    time: string;
    congestLevel: string;
    congestMsg?: string;
    min: number;
    max: number;
    rate20s: number;
    rate30s: number;
    forecast: Array<{ time: string; level: string; min: number; max: number }>;
  } | null;
  commercial: {
    time: string | null;
    level: string | null;
    paymentCount: number;
    paymentMin: number;
    paymentMax: number;
    categories: Array<{
      large: string;
      mid: string;
      level: string;
      paymentCount: number;
      merchantCount: number;
    }>;
  };
  weather: {
    time: string;
    temp: number;
    sensibleTemp: number;
    precipitation: string;
    precptType: string;
    message?: string;
  } | null;
  bikes: Array<{ name: string; id: string; available: number; lat: number; lng: number }>;
  events: Array<{ name: string; period: string; place: string }>;
}

export interface LastTrainInfo {
  line: string;
  station: string;
  direction: string;
  lastTime: string;
  destination: string;
}

export interface SeoulLivePayload {
  mode: "live" | "replay";
  fetchedAt: string;
  cacheTtlSec: number;
  seongsu: LiveAreaSnapshot | null;
  ttukseom: LiveAreaSnapshot | null;
  lastTrains: LastTrainInfo[];
  replayFrames: Array<{
    index: number;
    capturedAt: string;
    seongsu: LiveAreaSnapshot | null;
    ttukseom: LiveAreaSnapshot | null;
  }>;
  dataSources: Array<{ id: string; name: string; collectedAt: string; note?: string }>;
}
