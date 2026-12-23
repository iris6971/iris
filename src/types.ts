export type ThemeMode = 'light' | 'dark';

export type NavSection =
  | 'overview'
  | 'budgets'
  | 'vouchers'
  | 'analytics'
  | 'settings';

export type VoucherType = '품의' | '지출결의';

export type VoucherStatus = '품의중' | '지출완료' | '취소';

export interface BudgetItem {
  id: string;
  name: string;
  department: string;
  category: string;
  amount: number;
  manager?: string;
  memo?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Voucher {
  id: string;
  budgetId: string;
  type: VoucherType;
  status: VoucherStatus;
  date: string; // YYYY-MM-DD
  docNumber: string;
  title: string;
  vendor: string;
  amount: number;
  drafter: string;
  memo?: string;
  createdAt: string;
  updatedAt: string;
}

export interface AppSettings {
  schoolName: string;
  fiscalYear: number;
  theme: ThemeMode;
  seeded: boolean;
}

export interface DerivedBudget extends BudgetItem {
  executedAmount: number; // 지출완료 합계
  pendingAmount: number; // 품의중 합계 (원인행위액)
  remainingAmount: number; // 예산액 - 집행액 - 원인행위액
  availableAfterExecuted: number; // 예산액 - 집행액
  executionRate: number; // 지출완료 / 예산액 (%)
  commitmentRate: number; // (지출완료 + 품의중) / 예산액 (%)
  voucherCount: number;
  pendingCount: number;
  executedCount: number;
}

export interface GroupAggregate {
  key: string;
  budgetCount: number;
  totalBudget: number;
  executedAmount: number;
  pendingAmount: number;
  remainingAmount: number;
  executionRate: number;
  commitmentRate: number;
}

export interface ToastItem {
  id: string;
  message: string;
  tone: 'success' | 'info' | 'warning' | 'error';
}

export interface ConfirmModalState {
  title: string;
  description: string;
  confirmLabel: string;
  tone: 'danger' | 'primary';
  onConfirm: () => void;
}

export const DEFAULT_DEPARTMENTS: string[] = [
  '교무기획부',
  '교육과정부',
  '연구부',
  '정보교육부',
  '독서미디어부',
  '생활안전부',
  '학생자치부',
  '과학환경부',
  '다문화지원부',
  '행정실',
];

export const DEFAULT_CATEGORIES: string[] = [
  '교육운영비',
  '일반수용비',
  '강사수당',
  '자산및물품취득비',
  '여비',
  '업무추진비',
  '학생복지비',
];

export const STORAGE_KEYS = {
  BUDGETS: 'school_budget_items',
  VOUCHERS: 'school_budget_vouchers',
  SETTINGS: 'school_budget_settings',
} as const;
