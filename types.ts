export enum ActionType {
  INIT = 'INIT',
  SHIFT = 'SHIFT',
  REDUCE = 'REDUCE',
  ACCEPT = 'ACCEPT',
  ERROR = 'ERROR'
}

export interface ParserStep {
  stepId: number;
  stack: string[];
  buffer: string[];
  actionType: ActionType;
  ruleApplied?: string; // e.g., "S -> SELECT <cols> FROM <table>"
  explanation: string;
}

export interface ParsingResult {
  steps: ParserStep[];
  success: boolean;
  error?: string;
}
