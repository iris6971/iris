import {
  STORAGE_KEYS,
  type AppSettings,
  type BudgetItem,
  type Voucher,
} from '../types';
import { DEFAULT_SETTINGS, SEED_BUDGETS, SEED_VOUCHERS } from './seedData';

function safeParse<T>(raw: string | null): T | null {
  if (!raw) return null;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}

export function loadInitialData(): {
  budgets: BudgetItem[];
  vouchers: Voucher[];
  settings: AppSettings;
} {
  if (typeof window === 'undefined') {
    return {
      budgets: SEED_BUDGETS,
      vouchers: SEED_VOUCHERS,
      settings: DEFAULT_SETTINGS,
    };
  }

  const storedSettings = safeParse<AppSettings>(
    window.localStorage.getItem(STORAGE_KEYS.SETTINGS)
  );
  const storedBudgets = safeParse<BudgetItem[]>(
    window.localStorage.getItem(STORAGE_KEYS.BUDGETS)
  );
  const storedVouchers = safeParse<Voucher[]>(
    window.localStorage.getItem(STORAGE_KEYS.VOUCHERS)
  );

  // First visit: seed realistic sample data
  if (!storedSettings || (!storedBudgets && !storedVouchers)) {
    const prefersDark =
      window.matchMedia &&
      window.matchMedia('(prefers-color-scheme: dark)').matches;
    const initialSettings: AppSettings = {
      ...DEFAULT_SETTINGS,
      theme: storedSettings?.theme ?? (prefersDark ? 'dark' : 'light'),
      seeded: true,
    };
    saveBudgets(SEED_BUDGETS);
    saveVouchers(SEED_VOUCHERS);
    saveSettings(initialSettings);
    return {
      budgets: SEED_BUDGETS,
      vouchers: SEED_VOUCHERS,
      settings: initialSettings,
    };
  }

  return {
    budgets: Array.isArray(storedBudgets) ? storedBudgets : [],
    vouchers: Array.isArray(storedVouchers) ? storedVouchers : [],
    settings: {
      schoolName: storedSettings.schoolName || DEFAULT_SETTINGS.schoolName,
      fiscalYear:
        typeof storedSettings.fiscalYear === 'number'
          ? storedSettings.fiscalYear
          : DEFAULT_SETTINGS.fiscalYear,
      theme: storedSettings.theme === 'dark' ? 'dark' : 'light',
      seeded: Boolean(storedSettings.seeded),
    },
  };
}

export function saveBudgets(budgets: BudgetItem[]): void {
  try {
    window.localStorage.setItem(STORAGE_KEYS.BUDGETS, JSON.stringify(budgets));
  } catch {
    // Ignore storage quota errors silently; caller can handle if needed
  }
}

export function saveVouchers(vouchers: Voucher[]): void {
  try {
    window.localStorage.setItem(STORAGE_KEYS.VOUCHERS, JSON.stringify(vouchers));
  } catch {
    // Ignore storage quota errors silently
  }
}

export function saveSettings(settings: AppSettings): void {
  try {
    window.localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(settings));
  } catch {
    // Ignore storage quota errors silently
  }
}

export function generateId(prefix: string): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `${prefix}-${crypto.randomUUID().slice(0, 8)}`;
  }
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}
