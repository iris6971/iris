import { useState } from 'react';
import { Download } from 'lucide-react';
import type { DerivedBudget, GroupAggregate } from '../types';
import {
  downloadCSV,
  formatKRW,
  formatPercent,
  getBudgetHealthLabel,
} from '../lib/format';
import { ProgressBar } from './ProgressBar';

interface AnalyticsViewProps {
  derivedBudgets: DerivedBudget[];
  departmentStats: GroupAggregate[];
  categoryStats: GroupAggregate[];
  schoolName: string;
  fiscalYear: number;
  onOpenBudgetDetail: (budgetId: string) => void;
  onNotify: (message: string) => void;
}

type FocusTab = 'all' | 'department' | 'category';

export function AnalyticsView({
  derivedBudgets,
  departmentStats,
  categoryStats,
  schoolName,
  fiscalYear,
  onOpenBudgetDetail,
  onNotify,
}: AnalyticsViewProps) {
  const [focus, setFocus] = useState<FocusTab>('all');

  const tightOrOver = derivedBudgets.filter(
    (b) => b.remainingAmount < 0 || (b.amount > 0 && b.remainingAmount / b.amount < 0.1)
  );
  const lowExecution = derivedBudgets.filter((b) => b.executionRate < 40);

  const handleExportSummary = (type: 'department' | 'category') => {
    const rows = type === 'department' ? departmentStats : categoryStats;
    const label = type === 'department' ? '부서' : '비목';
    downloadCSV(
      `${schoolName}_${fiscalYear}_${label}별_집행현황.csv`,
      [label, '사업수', '예산액', '지출집행액', '품의진행액', '집행가능잔액', '집행률(%)', '원인행위포함률(%)'],
      rows.map((r) => [
        r.key,
        r.budgetCount,
        r.totalBudget,
        r.executedAmount,
        r.pendingAmount,
        r.remainingAmount,
        r.executionRate.toFixed(1),
        r.commitmentRate.toFixed(1),
      ])
    );
    onNotify(`${label}별 집행 현황 CSV 파일을 내려받았습니다.`);
  };

  const renderGroupTable = (
    title: string,
    description: string,
    label: string,
    rows: GroupAggregate[],
    type: 'department' | 'category'
  ) => (
    <section className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 overflow-hidden">
      <div className="px-5 py-4 flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 dark:border-slate-800">
        <div>
          <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
            {title}
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            {description}
          </p>
        </div>
        <button
          type="button"
          onClick={() => handleExportSummary(type)}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors whitespace-nowrap"
        >
          <Download className="w-3.5 h-3.5" />
          CSV 내보내기
        </button>
      </div>

      {rows.length === 0 ? (
        <div className="px-5 py-10 text-center text-sm text-slate-500 dark:text-slate-400">
          집계할 사업 데이터가 없습니다.
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-sm border-collapse">
            <thead>
              <tr className="bg-slate-50/70 dark:bg-slate-800/40 border-b border-slate-200 dark:border-slate-800 text-xs text-slate-500 dark:text-slate-400">
                <th className="py-2.5 px-5 text-left font-medium whitespace-nowrap">{label}</th>
                <th className="py-2.5 px-3 text-right font-medium whitespace-nowrap">사업 수</th>
                <th className="py-2.5 px-3 text-right font-medium whitespace-nowrap">예산액</th>
                <th className="py-2.5 px-3 text-right font-medium whitespace-nowrap">지출 집행액</th>
                <th className="py-2.5 px-3 text-right font-medium whitespace-nowrap">품의 진행액</th>
                <th className="py-2.5 px-3 text-right font-medium whitespace-nowrap">집행 가능 잔액</th>
                <th className="py-2.5 px-3 text-right font-medium whitespace-nowrap">집행률</th>
                <th className="py-2.5 px-5 text-left font-medium min-w-[160px]">진행 현황</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
              {rows.map((r) => (
                <tr
                  key={r.key}
                  className="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors"
                >
                  <td className="py-3 px-5 font-medium text-slate-900 dark:text-slate-100 whitespace-nowrap">
                    {r.key}
                  </td>
                  <td className="py-3 px-3 text-right font-mono tabular-nums text-slate-600 dark:text-slate-400 whitespace-nowrap">
                    {r.budgetCount}
                  </td>
                  <td className="py-3 px-3 text-right font-mono tabular-nums text-slate-800 dark:text-slate-200 whitespace-nowrap">
                    {formatKRW(r.totalBudget)}
                  </td>
                  <td className="py-3 px-3 text-right font-mono tabular-nums text-blue-700 dark:text-blue-400 whitespace-nowrap">
                    {formatKRW(r.executedAmount)}
                  </td>
                  <td className="py-3 px-3 text-right font-mono tabular-nums text-amber-700 dark:text-amber-400 whitespace-nowrap">
                    {formatKRW(r.pendingAmount)}
                  </td>
                  <td
                    className={`py-3 px-3 text-right font-mono tabular-nums whitespace-nowrap ${
                      r.remainingAmount < 0
                        ? 'text-red-600 dark:text-red-400 font-medium'
                        : 'text-slate-700 dark:text-slate-300'
                    }`}
                  >
                    {formatKRW(r.remainingAmount)}
                  </td>
                  <td className="py-3 px-3 text-right font-mono tabular-nums text-slate-800 dark:text-slate-200 whitespace-nowrap">
                    {formatPercent(r.executionRate)}
                  </td>
                  <td className="py-3 px-5">
                    <ProgressBar
                      total={r.totalBudget}
                      executed={r.executedAmount}
                      pending={r.pendingAmount}
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex items-center p-1 rounded-lg bg-slate-200/70 dark:bg-slate-800">
          {(
            [
              { id: 'all', label: '전체 보기' },
              { id: 'department', label: '부서별 집계' },
              { id: 'category', label: '비목별 집계' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFocus(tab.id)}
              className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap ${
                focus === tab.id
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
        <div className="text-xs text-slate-500 dark:text-slate-400">
          파란색: 지출완료 · 주황색: 품의중(원인행위) · 회색: 잔액
        </div>
      </div>

      {(focus === 'all' || focus === 'department') &&
        renderGroupTable(
          '부서별 예산 집행 비교',
          '각 담당 부서가 운영하는 목적사업비 총합 및 집행률입니다.',
          '담당부서',
          departmentStats,
          'department'
        )}

      {(focus === 'all' || focus === 'category') &&
        renderGroupTable(
          '비목별 예산 집행 비교',
          '세출 비목 단위로 묶은 예산 배분 및 소진 현황입니다.',
          '비목',
          categoryStats,
          'category'
        )}

      {/* Attention / Check Items derived from real data */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-stretch">
        <div className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 flex flex-col">
          <div className="mb-3">
            <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              잔액 부족 · 초과 점검 사업
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              집행 가능 잔액이 예산의 10% 미만이거나 초과된 사업입니다.
            </p>
          </div>
          {tightOrOver.length === 0 ? (
            <div className="py-6 text-sm text-slate-500 dark:text-slate-400">
              현재 잔액 부족 또는 초과된 사업이 없습니다.
            </div>
          ) : (
            <ul className="divide-y divide-slate-100 dark:divide-slate-800/80 flex-1">
              {tightOrOver.map((b) => {
                const health = getBudgetHealthLabel(b);
                return (
                  <li key={b.id}>
                    <button
                      type="button"
                      onClick={() => onOpenBudgetDetail(b.id)}
                      className="w-full py-3 flex items-center justify-between gap-4 text-left hover:bg-slate-50 dark:hover:bg-slate-800/40 px-2 -mx-2 rounded-lg transition-colors"
                    >
                      <div className="min-w-0">
                        <div className="text-sm font-medium text-slate-900 dark:text-slate-100 truncate">
                          {b.name}
                        </div>
                        <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                          {b.department} · {b.category}
                        </div>
                      </div>
                      <div className="text-right shrink-0">
                        <div
                          className={`text-sm font-mono tabular-nums font-medium ${
                            health.tone === 'danger'
                              ? 'text-red-600 dark:text-red-400'
                              : 'text-amber-700 dark:text-amber-400'
                          }`}
                        >
                          {formatKRW(b.remainingAmount)}
                        </div>
                        <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                          {health.label}
                        </div>
                      </div>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        <div className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 flex flex-col">
          <div className="mb-3">
            <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              집행 저조 점검 사업
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              지출완료 기준 집행률이 40% 미만인 사업입니다.
            </p>
          </div>
          {lowExecution.length === 0 ? (
            <div className="py-6 text-sm text-slate-500 dark:text-slate-400">
              모든 사업이 지출완료 기준 40% 이상 집행되었습니다.
            </div>
          ) : (
            <ul className="divide-y divide-slate-100 dark:divide-slate-800/80 flex-1">
              {lowExecution.map((b) => (
                <li key={b.id}>
                  <button
                    type="button"
                    onClick={() => onOpenBudgetDetail(b.id)}
                    className="w-full py-3 flex items-center justify-between gap-4 text-left hover:bg-slate-50 dark:hover:bg-slate-800/40 px-2 -mx-2 rounded-lg transition-colors"
                  >
                    <div className="min-w-0">
                      <div className="text-sm font-medium text-slate-900 dark:text-slate-100 truncate">
                        {b.name}
                      </div>
                      <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                        {b.department} · {b.category}
                      </div>
                    </div>
                    <div className="text-right shrink-0">
                      <div className="text-sm font-mono tabular-nums font-medium text-slate-800 dark:text-slate-200">
                        {formatPercent(b.executionRate)}
                      </div>
                      <div className="text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400 mt-0.5">
                        잔액 {formatKRW(b.remainingAmount)}
                      </div>
                    </div>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>
    </div>
  );
}
