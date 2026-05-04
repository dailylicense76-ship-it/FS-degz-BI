export type Quarter = 1 | 2 | 3 | 4;

export interface AccountEntry {
  code: string;
  name: string;
  category: 'Asset' | 'Liability' | 'Equity' | 'Revenue' | 'Expense';
  subCategory?: string;
  q1: number;
  q2: number;
  q3: number;
  q4: number;
}

export interface FSReport {
  assets: AccountEntry[];
  liabilities: AccountEntry[];
  equity: AccountEntry[];
  revenue: AccountEntry[];
  expenses: AccountEntry[];
}

export interface AIAnalysisResult {
  complianceScore: number;
  warnings: string[];
  recommendations: string[];
  anomalies: string[];
}
