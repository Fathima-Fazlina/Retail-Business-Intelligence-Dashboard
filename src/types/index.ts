export interface ReportDefinition {
  key: string;
  label: string;
  pageName: string; // internal Power BI page name, see README
  description: string;
}

export interface AppUser {
  name: string;
  email: string;
  initials: string;
}

export type ThemeMode = "light" | "dark";
export type DensityMode = "comfortable" | "compact";

export interface InsightCardData {
  id: string;
  title: string;
  tone: "positive" | "warning" | "neutral";
  summary: string;
  metric?: string;
}

export interface ConnectionStatus {
  state: "connected" | "connecting" | "error";
  workspace: string;
  dataset: string;
  lastRefresh: string;
}
