import { useMemo, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Download,
  Pencil,
  Plus,
  RotateCcw,
  Search,
  Trash2,
} from 'lucide-react';
import type { DerivedBudget } from '../types';
import {
  downloadCSV,
  formatKRW,
  formatPercent,
  getBudgetHealthLabel,
} from '../lib/format';
import { ProgressBar } from './ProgressBar';

interface BudgetsViewProps {
  derivedBudgets: DerivedBudget[];
  departmentFilter: string;
  onChangeDepartmentFilter: (dept: string) => void;
  schoolName: string;
  fiscalYear: number;
  onOpenNewBudget: () => void;
  onEditBudget: (budget: DerivedBudget) => void;
  onDeleteBudget: (budget: DerivedBudget) => void;
  onOpenBudgetDetail: (budgetId: string) => void;
  onNotify: (message: string) => void;
}

type SortKey =
  | 'name'
  | 'department'
  | 'amount'
  | 'executedAmount'
  | 'pendingAmount'
  | 'remainingAmount'
  | 'executionRate';

export function BudgetsView({
  derivedBudgets,
  departmentFilter,
  onChangeDepartmentFilter,
  schoolName,
  fiscalYear,
  onOpenNewBudget,
  onEditBudget,
  onDeleteBudget,
  onOpenBudgetDetail,
  onNotify,
}: BudgetsViewProps) {
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [sortKey, setSortKey] = useState<SortKey>('executionRate');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('desc');

  const departments = useMemo(
    () => Array.from(new Set(derivedBudgets.map((b) => b.department))).sort(),
    [derivedBudgets]
  );

  const categories = useMemo(
    () => Array.from(new Set(derivedBudgets.map((b) => b.category))).sort(),
    [derivedBudgets]
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return derivedBudgets
      .filter((b) => {
        if (departmentFilter !== 'all' && b.department !== departmentFilter) {
          return false;
        }
        if (categoryFilter !== 'all' && b.category !== categoryFilter) {
          return false;
        }
        if (q) {
          const target = `${b.name} ${b.department} ${b.category} ${b.manager ?? ''} ${b.memo ?? ''}`.toLowerCase();
          return target.includes(q);
        }
        return true;
      })
      .sort((a, b) => {
        const dir = sortDir === 'asc' ? 1 : -1;
        if (sortKey === 'name' || sortKey === 'department') {
          return a[sortKey].localeCompare(b[sortKey], 'ko') * dir;
        }
        return (a[sortKey] - b[sortKey]) * dir;
      });
  }, [derivedBudgets, departmentFilter, categoryFilter, search, sortKey, sortDir]);

  const summary = useMemo(() => {
    const total = filtered.reduce((acc, b) => acc + b.amount, 0);
    const executed = filtered.reduce((acc, b) => acc + b.executedAmount, 0);
    const pending = filtered.reduce((acc, b) => acc + b.pendingAmount, 0);
    const remaining = total - executed - pending;
    return { total, executed, pending, remaining };
  }, [filtered]);

  const hasFilters =
    search.trim() !== '' ||
    departmentFilter !== 'all' ||
    categoryFilter !== 'all';

  const handleSort = (key: SortKey) => {
    if (sortKey === key) {
      setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortKey(key);
      setSortDir(key === 'name' || key === 'department' ? 'asc' : 'desc');
    }
  };

  const renderSortIcon = (key: SortKey) => {
    if (sortKey !== key) return null;
    return sortDir === 'asc' ? (
      <ArrowUp className="w-3 h-3 inline ml-1" />
    ) : (
      <ArrowDown className="w-3 h-3 inline ml-1" />
    );
  };

  const handleExport = () => {
    downloadCSV(
      `${schoolName}_${fiscalYear}_목적사업비_예산현황.csv`,
      ['사업명', '담당부서', '비목', '담당자', '예산액', '지출집행액', '품의진행액', '집행가능잔액', '집행률(%)', '비고'],
      filtered.map((b) => [
        b.name,
        b.department,
        b.category,
        b.manager ?? '',
        b.amount,
        b.executedAmount,
        b.pendingAmount,
        b.remainingAmount,
        b.executionRate.toFixed(1),
        b.memo ?? '',
      ])
    );
    onNotify('사업별 예산 현황 CSV 파일을 내려받았습니다.');
  };

  return (
    <div className="space-y-4">
      {/* Filter & Action Toolbar */}
      <div className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4">
        <div className="flex flex-col lg:flex-row lg:items-center gap-3 justify-between">
          <div className="flex flex-wrap items-center gap-2.5 flex-1">
            <div className="relative flex-1 min-w-[200px] max-w-sm">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="사업명, 담당자, 메모 검색"
                className="w-full pl-9 pr-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-800/70 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-transparent"
              />
            </div>

            <select
              value={departmentFilter}
              onChange={(e) => onChangeDepartmentFilter(e.target.value)}
              aria-label="담당부서 필터"
              className="px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm text-slate-700 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-600"
            >
              <option value="all">전체 부서</option>
              {departments.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>

            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              aria-label="비목 필터"
              className="px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm text-slate-700 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-600"
            >
              <option value="all">전체 비목</option>
              {categories.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>

            {hasFilters && (
              <button
                type="button"
                onClick={() => {
                  setSearch('');
                  onChangeDepartmentFilter('all');
                  setCategoryFilter('all');
                }}
                className="inline-flex items-center gap-1 px-2.5 py-2 rounded-lg text-xs font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors whitespace-nowrap"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                필터 초기화
              </button>
            )}
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleExport}
              disabled={filtered.length === 0}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 disabled:opacity-40 disabled:cursor-not-allowed transition-colors whitespace-nowrap"
            >
              <Download className="w-3.5 h-3.5" />
              CSV
            </button>
            <button
              type="button"
              onClick={onOpenNewBudget}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 dark:bg-slate-100 dark:hover:bg-white text-white dark:text-slate-900 text-xs font-medium transition-colors whitespace-nowrap"
            >
              <Plus className="w-3.5 h-3.5" />
              사업 등록
            </button>
          </div>
        </div>

        {/* Inline filtered subtotal */}
        <div className="mt-3 pt-3 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500 dark:text-slate-400">
          <span>
            표시{' '}
            <strong className="font-mono tabular-nums text-slate-800 dark:text-slate-200">
              {filtered.length}건
            </strong>
          </span>
          <span aria-hidden="true">·</span>
          <span>
            예산{' '}
            <strong className="font-mono tabular-nums text-slate-800 dark:text-slate-200">
              {formatKRW(summary.total)}
            </strong>
          </span>
          <span aria-hidden="true">·</span>
          <span>
            지출{' '}
            <strong className="font-mono tabular-nums text-blue-700 dark:text-blue-400">
              {formatKRW(summary.executed)}
            </strong>
          </span>
          <span aria-hidden="true">·</span>
          <span>
            품의{' '}
            <strong className="font-mono tabular-nums text-amber-700 dark:text-amber-400">
              {formatKRW(summary.pending)}
            </strong>
          </span>
          <span aria-hidden="true">·</span>
          <span>
            잔액{' '}
            <strong
              className={`font-mono tabular-nums ${
                summary.remaining < 0
                  ? 'text-red-600 dark:text-red-400'
                  : 'text-slate-800 dark:text-slate-200'
              }`}
            >
              {formatKRW(summary.remaining)}
            </strong>
          </span>
        </div>
      </div>

      {/* Budgets Table */}
      <div className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 overflow-hidden">
        {derivedBudgets.length === 0 ? (
          <div className="px-6 py-14 text-center">
            <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              아직 등록된 목적사업비가 없습니다
            </h3>
            <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400">
              사업명, 담당부서, 비목, 예산액을 입력하여 첫 사업을 등록하세요.
            </p>
            <button
              type="button"
              onClick={onOpenNewBudget}
              className="mt-4 inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-blue-700 hover:bg-blue-800 dark:bg-blue-600 dark:hover:bg-blue-500 text-white text-xs font-medium transition-colors"
            >
              <Plus className="w-3.5 h-3.5" />
              첫 사업 등록하기
            </button>
          </div>
        ) : filtered.length === 0 ? (
          <div className="px-6 py-14 text-center">
            <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              조건에 일치하는 사업이 없습니다
            </h3>
            <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400">
              검색어 또는 부서·비목 필터를 조정해 보세요.
            </p>
            <button
              type="button"
              onClick={() => {
                setSearch('');
                onChangeDepartmentFilter('all');
                setCategoryFilter('all');
              }}
              className="mt-4 inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
            >
              필터 초기화
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm border-collapse">
              <thead>
                <tr className="bg-slate-50/70 dark:bg-slate-800/40 border-b border-slate-200 dark:border-slate-800 text-xs text-slate-500 dark:text-slate-400">
                  <th className="py-3 px-5 text-left font-medium min-w-[200px]">
                    <button
                      type="button"
                      onClick={() => handleSort('name')}
                      className="hover:text-slate-900 dark:hover:text-slate-100 whitespace-nowrap"
                    >
                      사업명{renderSortIcon('name')}
                    </button>
                  </th>
                  <th className="py-3 px-3 text-left font-medium whitespace-nowrap">
                    <button
                      type="button"
                      onClick={() => handleSort('department')}
                      className="hover:text-slate-900 dark:hover:text-slate-100 whitespace-nowrap"
                    >
                      담당부서{renderSortIcon('department')}
                    </button>
                  </th>
                  <th className="py-3 px-3 text-left font-medium whitespace-nowrap">
                    비목
                  </th>
                  <th className="py-3 px-3 text-right font-medium whitespace-nowrap">
                    <button
                      type="button"
                      onClick={() => handleSort('amount')}
                      className="hover:text-slate-900 dark:hover:text-slate-100 whitespace-nowrap"
                    >
                      예산액{renderSortIcon('amount')}
                    </button>
                  </th>
                  <th className="py-3 px-3 text-right font-medium whitespace-nowrap">
                    <button
                      type="button"
                      onClick={() => handleSort('executedAmount')}
                      className="hover:text-slate-900 dark:hover:text-slate-100 whitespace-nowrap"
                    >
                      지출 집행액{renderSortIcon('executedAmount')}
                    </button>
                  </th>
                  <th className="py-3 px-3 text-right font-medium whitespace-nowrap">
                    <button
                      type="button"
                      onClick={() => handleSort('pendingAmount')}
                      className="hover:text-slate-900 dark:hover:text-slate-100 whitespace-nowrap"
                    >
                      품의 진행액{renderSortIcon('pendingAmount')}
                    </button>
                  </th>
                  <th className="py-3 px-3 text-right font-medium whitespace-nowrap">
                    <button
                      type="button"
                      onClick={() => handleSort('remainingAmount')}
                      className="hover:text-slate-900 dark:hover:text-slate-100 whitespace-nowrap"
                    >
                      집행 가능 잔액{renderSortIcon('remainingAmount')}
                    </button>
                  </th>
                  <th className="py-3 px-3 text-left font-medium min-w-[130px]">
                    <button
                      type="button"
                      onClick={() => handleSort('executionRate')}
                      className="hover:text-slate-900 dark:hover:text-slate-100 whitespace-nowrap"
                    >
                      집행률{renderSortIcon('executionRate')}
                    </button>
                  </th>
                  <th className="py-3 px-5 text-right font-medium whitespace-nowrap">
                    관리
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
                {filtered.map((b) => {
                  const health = getBudgetHealthLabel(b);
                  return (
                    <tr
                      key={b.id}
                      onClick={() => onOpenBudgetDetail(b.id)}
                      className="hover:bg-slate-50 dark:hover:bg-slate-800/40 cursor-pointer transition-colors"
                    >
                      <td className="py-3 px-5">
                        <div className="font-medium text-slate-900 dark:text-slate-100 leading-snug">
                          {b.name}
                        </div>
                        <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 flex items-center gap-1.5">
                          <span>{b.manager || '담당자 미지정'}</span>
                          <span aria-hidden="true">·</span>
                          <span>결의 {b.voucherCount}건</span>
                          {(health.tone === 'danger' || health.tone === 'warning') && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span
                                className={
                                  health.tone === 'danger'
                                    ? 'text-red-600 dark:text-red-400 font-medium'
                                    : 'text-amber-700 dark:text-amber-400 font-medium'
                                }
                              >
                                {health.label}
                              </span>
                            </>
                          )}
                        </div>
                      </td>
                      <td className="py-3 px-3 text-xs text-slate-700 dark:text-slate-300 whitespace-nowrap">
                        {b.department}
                      </td>
                      <td className="py-3 px-3 text-xs text-slate-600 dark:text-slate-400 whitespace-nowrap">
                        {b.category}
                      </td>
                      <td className="py-3 px-3 text-right font-mono tabular-nums text-slate-900 dark:text-slate-100 whitespace-nowrap">
                        {formatKRW(b.amount)}
                      </td>
                      <td className="py-3 px-3 text-right font-mono tabular-nums text-blue-700 dark:text-blue-400 whitespace-nowrap">
                        {formatKRW(b.executedAmount)}
                      </td>
                      <td className="py-3 px-3 text-right font-mono tabular-nums text-amber-700 dark:text-amber-400 whitespace-nowrap">
                        {b.pendingAmount > 0 ? formatKRW(b.pendingAmount) : '—'}
                      </td>
                      <td
                        className={`py-3 px-3 text-right font-mono tabular-nums whitespace-nowrap font-medium ${
                          b.remainingAmount < 0
                            ? 'text-red-600 dark:text-red-400'
                            : 'text-slate-800 dark:text-slate-200'
                        }`}
                      >
                        {formatKRW(b.remainingAmount)}
                      </td>
                      <td className="py-3 px-3">
                        <div className="flex items-center justify-between text-xs font-mono tabular-nums mb-1">
                          <span className="text-slate-700 dark:text-slate-300">
                            {formatPercent(b.executionRate)}
                          </span>
                          {b.pendingAmount > 0 && (
                            <span className="text-amber-700 dark:text-amber-400">
                              +{formatPercent(b.commitmentRate - b.executionRate)}
                            </span>
                          )}
                        </div>
                        <ProgressBar
                          total={b.amount}
                          executed={b.executedAmount}
                          pending={b.pendingAmount}
                        />
                      </td>
                      <td
                        className="py-3 px-5 text-right whitespace-nowrap"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <div className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => onEditBudget(b)}
                            aria-label={`${b.name} 수정`}
                            className="p-1.5 rounded-md text-slate-500 hover:text-blue-700 hover:bg-blue-50 dark:text-slate-400 dark:hover:text-blue-400 dark:hover:bg-blue-950/60 transition-colors"
                          >
                            <Pencil className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => onDeleteBudget(b)}
                            aria-label={`${b.name} 삭제`}
                            className="p-1.5 rounded-md text-slate-500 hover:text-red-600 hover:bg-red-50 dark:text-slate-400 dark:hover:text-red-400 dark:hover:bg-red-950/60 transition-colors"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
      {filtered.length > 0 && (
        <p className="text-xs text-slate-500 dark:text-slate-400 px-1">
          각 사업 행을 클릭하면 해당 사업에 연결된 품의·지출결의 내역을 확인하고 바로 등록할 수 있습니다.
        </p>
      )}
    </div>
  );
}
