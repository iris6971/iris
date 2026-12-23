import type {
  BudgetItem,
  DerivedBudget,
  GroupAggregate,
  Voucher,
} from '../types';

export function formatKRW(amount: number): string {
  const safe = Number.isFinite(amount) ? Math.round(amount) : 0;
  return `${safe.toLocaleString('ko-KR')}원`;
}

export function formatNumber(value: number): string {
  const safe = Number.isFinite(value) ? Math.round(value) : 0;
  return safe.toLocaleString('ko-KR');
}

export function formatCompactKRW(amount: number): string {
  const abs = Math.abs(amount);
  const sign = amount < 0 ? '-' : '';
  if (abs >= 100000000) {
    return `${sign}${(abs / 100000000).toFixed(1).replace(/\.0$/, '')}억원`;
  }
  if (abs >= 10000) {
    return `${sign}${Math.round(abs / 10000).toLocaleString('ko-KR')}만원`;
  }
  return `${sign}${Math.round(abs).toLocaleString('ko-KR')}원`;
}

export function formatPercent(rate: number): string {
  if (!Number.isFinite(rate)) return '0.0%';
  return `${rate.toFixed(1)}%`;
}

export function getTodayString(): string {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function deriveBudgets(
  budgets: BudgetItem[],
  vouchers: Voucher[]
): DerivedBudget[] {
  const byBudget = new Map<
    string,
    { executed: number; pending: number; count: number; pCount: number; eCount: number }
  >();

  for (const v of vouchers) {
    const entry = byBudget.get(v.budgetId) ?? {
      executed: 0,
      pending: 0,
      count: 0,
      pCount: 0,
      eCount: 0,
    };
    entry.count += 1;
    if (v.status === '지출완료') {
      entry.executed += v.amount;
      entry.eCount += 1;
    } else if (v.status === '품의중') {
      entry.pending += v.amount;
      entry.pCount += 1;
    }
    byBudget.set(v.budgetId, entry);
  }

  return budgets.map((b) => {
    const stats = byBudget.get(b.id) ?? {
      executed: 0,
      pending: 0,
      count: 0,
      pCount: 0,
      eCount: 0,
    };
    const remainingAmount = b.amount - stats.executed - stats.pending;
    const availableAfterExecuted = b.amount - stats.executed;
    const executionRate = b.amount > 0 ? (stats.executed / b.amount) * 100 : 0;
    const commitmentRate =
      b.amount > 0 ? ((stats.executed + stats.pending) / b.amount) * 100 : 0;

    return {
      ...b,
      executedAmount: stats.executed,
      pendingAmount: stats.pending,
      remainingAmount,
      availableAfterExecuted,
      executionRate,
      commitmentRate,
      voucherCount: stats.count,
      pendingCount: stats.pCount,
      executedCount: stats.eCount,
    };
  });
}

export function calculateTotals(derived: DerivedBudget[]) {
  const totalBudget = derived.reduce((acc, b) => acc + b.amount, 0);
  const executedAmount = derived.reduce((acc, b) => acc + b.executedAmount, 0);
  const pendingAmount = derived.reduce((acc, b) => acc + b.pendingAmount, 0);
  const remainingAmount = totalBudget - executedAmount - pendingAmount;
  const executionRate =
    totalBudget > 0 ? (executedAmount / totalBudget) * 100 : 0;
  const commitmentRate =
    totalBudget > 0
      ? ((executedAmount + pendingAmount) / totalBudget) * 100
      : 0;
  const pendingCount = derived.reduce((acc, b) => acc + b.pendingCount, 0);
  const executedCount = derived.reduce((acc, b) => acc + b.executedCount, 0);

  return {
    totalBudget,
    executedAmount,
    pendingAmount,
    remainingAmount,
    executionRate,
    commitmentRate,
    pendingCount,
    executedCount,
  };
}

export function aggregateByField(
  derived: DerivedBudget[],
  field: 'department' | 'category'
): GroupAggregate[] {
  const map = new Map<
    string,
    { budgetCount: number; totalBudget: number; executed: number; pending: number }
  >();

  for (const b of derived) {
    const key = b[field] || '미지정';
    const curr = map.get(key) ?? {
      budgetCount: 0,
      totalBudget: 0,
      executed: 0,
      pending: 0,
    };
    curr.budgetCount += 1;
    curr.totalBudget += b.amount;
    curr.executed += b.executedAmount;
    curr.pending += b.pendingAmount;
    map.set(key, curr);
  }

  return Array.from(map.entries())
    .map(([key, v]) => {
      const remainingAmount = v.totalBudget - v.executed - v.pending;
      const executionRate =
        v.totalBudget > 0 ? (v.executed / v.totalBudget) * 100 : 0;
      const commitmentRate =
        v.totalBudget > 0 ? ((v.executed + v.pending) / v.totalBudget) * 100 : 0;
      return {
        key,
        budgetCount: v.budgetCount,
        totalBudget: v.totalBudget,
        executedAmount: v.executed,
        pendingAmount: v.pending,
        remainingAmount,
        executionRate,
        commitmentRate,
      };
    })
    .sort((a, b) => b.totalBudget - a.totalBudget);
}

export function getBudgetHealthLabel(item: DerivedBudget): {
  label: string;
  tone: 'danger' | 'warning' | 'ok' | 'low';
} {
  if (item.remainingAmount < 0) {
    return { label: '예산초과', tone: 'danger' };
  }
  if (item.amount > 0 && item.remainingAmount / item.amount < 0.1) {
    return { label: '잔액부족', tone: 'warning' };
  }
  if (item.executionRate < 40) {
    return { label: '집행저조', tone: 'low' };
  }
  return { label: '정상집행', tone: 'ok' };
}

export function downloadCSV(
  filename: string,
  headers: string[],
  rows: Array<Array<string | number>>
): void {
  const escapeCell = (val: string | number) => {
    const str = String(val ?? '');
    if (/[",\n\r]/.test(str)) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };
  const csv = [headers, ...rows].map((row) => row.map(escapeCell).join(',')).join('\r\n');
  // UTF-8 BOM for proper Korean display in Excel
  const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
