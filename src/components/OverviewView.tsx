import { ArrowRight, Check, Plus } from 'lucide-react';
import type { DerivedBudget, GroupAggregate, Voucher } from '../types';
import {
  formatCompactKRW,
  formatKRW,
  formatPercent,
} from '../lib/format';
import { ProgressBar } from './ProgressBar';

interface OverviewViewProps {
  derivedBudgets: DerivedBudget[];
  vouchers: Voucher[];
  totals: {
    totalBudget: number;
    executedAmount: number;
    pendingAmount: number;
    remainingAmount: number;
    executionRate: number;
    commitmentRate: number;
    pendingCount: number;
    executedCount: number;
  };
  departmentStats: GroupAggregate[];
  categoryStats: GroupAggregate[];
  onNavigateBudgets: (department?: string) => void;
  onNavigateVouchers: (statusFilter?: 'all' | '품의중' | '지출완료' | '취소') => void;
  onOpenBudgetDetail: (budgetId: string) => void;
  onCompleteVoucher: (voucherId: string) => void;
  onOpenNewBudget: () => void;
  onOpenNewVoucher: () => void;
}

export function OverviewView({
  derivedBudgets,
  vouchers,
  totals,
  departmentStats,
  categoryStats,
  onNavigateBudgets,
  onNavigateVouchers,
  onOpenBudgetDetail,
  onCompleteVoucher,
  onOpenNewBudget,
  onOpenNewVoucher,
}: OverviewViewProps) {
  const budgetNameMap = new Map(derivedBudgets.map((b) => [b.id, b.name]));
  const recentVouchers = [...vouchers]
    .sort((a, b) => b.date.localeCompare(a.date) || b.createdAt.localeCompare(a.createdAt))
    .slice(0, 6);

  const isNegativeRemaining = totals.remainingAmount < 0;

  if (derivedBudgets.length === 0) {
    return (
      <div className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 px-6 py-16 text-center">
        <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
          등록된 목적사업비가 없습니다
        </h2>
        <p className="mt-2 text-sm text-slate-500 dark:text-slate-400 max-w-md mx-auto leading-relaxed">
          첫 번째 목적사업 예산을 등록하면 편성액, 품의 진행액, 지출 집행률 및 부서별 현황을 한눈에 확인할 수 있습니다.
        </p>
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={onOpenNewBudget}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-blue-700 hover:bg-blue-800 dark:bg-blue-600 dark:hover:bg-blue-500 text-white text-sm font-medium transition-colors"
          >
            <Plus className="w-4 h-4" />
            첫 사업 등록하기
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* 4-Column KPI Summary Strip */}
      <section aria-label="예산 요약 지표" className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5">
          <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
            총 편성 예산
          </div>
          <div className="mt-2 text-2xl font-mono font-semibold tabular-nums tracking-tight text-slate-900 dark:text-slate-100">
            {formatKRW(totals.totalBudget)}
          </div>
          <div className="mt-2 text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
            <span>운영 사업</span>
            <span className="font-mono tabular-nums text-slate-700 dark:text-slate-300">
              {derivedBudgets.length}건
            </span>
            <span aria-hidden="true">·</span>
            <span>{departmentStats.length}개 부서</span>
          </div>
        </div>

        <div className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5">
          <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
            지출 집행액
          </div>
          <div className="mt-2 text-2xl font-mono font-semibold tabular-nums tracking-tight text-blue-700 dark:text-blue-400">
            {formatKRW(totals.executedAmount)}
          </div>
          <div className="mt-2 text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
            <span>집행률</span>
            <span className="font-mono tabular-nums font-medium text-blue-700 dark:text-blue-400">
              {formatPercent(totals.executionRate)}
            </span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums">
              {totals.executedCount}건 완료
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={() => onNavigateVouchers('품의중')}
          className="text-left rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 hover:border-slate-300 dark:hover:border-slate-600 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
              품의 진행액 (원인행위)
            </span>
            <ArrowRight className="w-3.5 h-3.5 text-slate-400 shrink-0" />
          </div>
          <div className="mt-2 text-2xl font-mono font-semibold tabular-nums tracking-tight text-amber-700 dark:text-amber-400">
            {formatKRW(totals.pendingAmount)}
          </div>
          <div className="mt-2 text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
            <span>대기 결의</span>
            <span className="font-mono tabular-nums font-medium text-amber-700 dark:text-amber-400">
              {totals.pendingCount}건
            </span>
            <span aria-hidden="true">·</span>
            <span>클릭하여 처리</span>
          </div>
        </button>

        <div className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5">
          <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
            집행 가능 잔액
          </div>
          <div
            className={`mt-2 text-2xl font-mono font-semibold tabular-nums tracking-tight ${
              isNegativeRemaining
                ? 'text-red-600 dark:text-red-400'
                : 'text-slate-900 dark:text-slate-100'
            }`}
          >
            {formatKRW(totals.remainingAmount)}
          </div>
          <div className="mt-2 text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
            <span>원인행위 포함 집행률</span>
            <span
              className={`font-mono tabular-nums font-medium ${
                isNegativeRemaining
                  ? 'text-red-600 dark:text-red-400'
                  : 'text-slate-700 dark:text-slate-300'
              }`}
            >
              {formatPercent(totals.commitmentRate)}
            </span>
          </div>
        </div>
      </section>

      {/* Overall Execution Bar */}
      <section className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5">
        <div className="flex flex-wrap items-baseline justify-between gap-2 mb-3">
          <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
            전체 목적사업비 집행 현황
          </h2>
          <div className="text-xs text-slate-500 dark:text-slate-400 font-mono tabular-nums">
            지출 {formatCompactKRW(totals.executedAmount)} + 품의{' '}
            {formatCompactKRW(totals.pendingAmount)} / 예산{' '}
            {formatCompactKRW(totals.totalBudget)}
          </div>
        </div>
        <ProgressBar
          total={totals.totalBudget}
          executed={totals.executedAmount}
          pending={totals.pendingAmount}
          height="md"
          showLegend
        />
      </section>

      {/* Department & Category Breakdown */}
      <section className="grid grid-cols-1 xl:grid-cols-2 gap-6 items-stretch">
        {/* Department bars */}
        <div className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 flex flex-col">
          <div className="flex items-center justify-between gap-2 mb-4">
            <div>
              <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                부서별 집행 현황
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                부서를 클릭하면 해당 부서 사업 목록으로 이동합니다.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigateBudgets()}
              className="text-xs font-medium text-blue-700 dark:text-blue-400 hover:underline whitespace-nowrap shrink-0"
            >
              사업 관리
            </button>
          </div>

          <div className="space-y-3.5 flex-1">
            {departmentStats.map((dept) => (
              <button
                key={dept.key}
                type="button"
                onClick={() => onNavigateBudgets(dept.key)}
                className="w-full text-left group focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 rounded-md p-1 -mx-1 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors"
              >
                <div className="flex items-baseline justify-between gap-3 mb-1.5 text-xs">
                  <span className="font-medium text-slate-800 dark:text-slate-200 group-hover:text-blue-700 dark:group-hover:text-blue-400 transition-colors truncate">
                    {dept.key}
                    <span className="ml-1.5 text-slate-400 dark:text-slate-500 font-normal">
                      {dept.budgetCount}건
                    </span>
                  </span>
                  <span className="font-mono tabular-nums text-slate-600 dark:text-slate-300 shrink-0">
                    {formatPercent(dept.executionRate)}
                    <span className="text-slate-400 dark:text-slate-500 ml-2">
                      {formatCompactKRW(dept.executedAmount)} / {formatCompactKRW(dept.totalBudget)}
                    </span>
                  </span>
                </div>
                <ProgressBar
                  total={dept.totalBudget}
                  executed={dept.executedAmount}
                  pending={dept.pendingAmount}
                />
              </button>
            ))}
          </div>
        </div>

        {/* Category breakdown table */}
        <div className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex flex-col overflow-hidden">
          <div className="px-5 pt-5 pb-3 flex items-center justify-between gap-2">
            <div>
              <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                비목별 예산 및 집행액
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                지출완료 및 원인행위 기준 합산입니다.
              </p>
            </div>
          </div>

          <div className="overflow-x-auto flex-1">
            <table className="w-full text-sm border-collapse">
              <thead>
                <tr className="border-y border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 text-xs text-slate-500 dark:text-slate-400">
                  <th className="py-2.5 px-5 text-left font-medium">비목</th>
                  <th className="py-2.5 px-3 text-right font-medium whitespace-nowrap">예산액</th>
                  <th className="py-2.5 px-3 text-right font-medium whitespace-nowrap">집행액</th>
                  <th className="py-2.5 px-3 text-right font-medium whitespace-nowrap">잔액</th>
                  <th className="py-2.5 px-5 text-right font-medium whitespace-nowrap">집행률</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
                {categoryStats.map((cat) => (
                  <tr
                    key={cat.key}
                    className="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors"
                  >
                    <td className="py-2.5 px-5 text-slate-800 dark:text-slate-200 font-medium whitespace-nowrap">
                      {cat.key}
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono tabular-nums text-slate-700 dark:text-slate-300 whitespace-nowrap">
                      {formatCompactKRW(cat.totalBudget)}
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono tabular-nums text-blue-700 dark:text-blue-400 whitespace-nowrap">
                      {formatCompactKRW(cat.executedAmount)}
                    </td>
                    <td
                      className={`py-2.5 px-3 text-right font-mono tabular-nums whitespace-nowrap ${
                        cat.remainingAmount < 0
                          ? 'text-red-600 dark:text-red-400 font-medium'
                          : 'text-slate-600 dark:text-slate-300'
                      }`}
                    >
                      {formatCompactKRW(cat.remainingAmount)}
                    </td>
                    <td className="py-2.5 px-5 text-right font-mono tabular-nums text-slate-700 dark:text-slate-300 whitespace-nowrap">
                      {formatPercent(cat.executionRate)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* Recent Vouchers */}
      <section className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 overflow-hidden">
        <div className="px-5 py-4 flex items-center justify-between gap-3 border-b border-slate-200 dark:border-slate-800">
          <div>
            <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              최근 품의·지출결의 내역
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              최근 등록된 6건을 표시합니다.
            </p>
          </div>
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={onOpenNewVoucher}
              className="text-xs font-medium text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white whitespace-nowrap"
            >
              새 건 등록
            </button>
            <button
              type="button"
              onClick={() => onNavigateVouchers('all')}
              className="inline-flex items-center gap-1 text-xs font-medium text-blue-700 dark:text-blue-400 hover:underline whitespace-nowrap"
            >
              전체 보기
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {recentVouchers.length === 0 ? (
          <div className="px-5 py-10 text-center text-sm text-slate-500 dark:text-slate-400">
            아직 등록된 품의·지출결의 내역이 없습니다.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm border-collapse">
              <thead>
                <tr className="bg-slate-50/70 dark:bg-slate-800/40 border-b border-slate-200 dark:border-slate-800 text-xs text-slate-500 dark:text-slate-400">
                  <th className="py-2.5 px-5 text-left font-medium whitespace-nowrap">일자</th>
                  <th className="py-2.5 px-3 text-left font-medium whitespace-nowrap">문서번호</th>
                  <th className="py-2.5 px-3 text-left font-medium whitespace-nowrap">상태</th>
                  <th className="py-2.5 px-3 text-left font-medium">건명 / 사업명</th>
                  <th className="py-2.5 px-3 text-left font-medium whitespace-nowrap">거래처</th>
                  <th className="py-2.5 px-3 text-right font-medium whitespace-nowrap">금액</th>
                  <th className="py-2.5 px-5 text-right font-medium whitespace-nowrap">처리</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
                {recentVouchers.map((v) => {
                  const statusTone =
                    v.status === '지출완료'
                      ? 'text-emerald-700 dark:text-emerald-400'
                      : v.status === '품의중'
                      ? 'text-amber-700 dark:text-amber-400'
                      : 'text-slate-400 dark:text-slate-500 line-through';

                  return (
                    <tr
                      key={v.id}
                      className="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors"
                    >
                      <td className="py-3 px-5 font-mono tabular-nums text-xs text-slate-600 dark:text-slate-400 whitespace-nowrap">
                        {v.date}
                      </td>
                      <td className="py-3 px-3 font-mono tabular-nums text-xs text-slate-500 dark:text-slate-400 whitespace-nowrap">
                        {v.docNumber || '-'}
                      </td>
                      <td className="py-3 px-3 text-xs font-medium whitespace-nowrap">
                        <span className={statusTone}>{v.status}</span>
                      </td>
                      <td className="py-3 px-3 min-w-[220px]">
                        <div className="font-medium text-slate-900 dark:text-slate-100 leading-snug">
                          {v.title}
                        </div>
                        <button
                          type="button"
                          onClick={() => onOpenBudgetDetail(v.budgetId)}
                          className="text-xs text-slate-500 dark:text-slate-400 hover:text-blue-700 dark:hover:text-blue-400 mt-0.5 transition-colors"
                        >
                          {budgetNameMap.get(v.budgetId) ?? '연결 사업 없음'}
                        </button>
                      </td>
                      <td className="py-3 px-3 text-xs text-slate-600 dark:text-slate-300 whitespace-nowrap">
                        {v.vendor || '-'}
                      </td>
                      <td
                        className={`py-3 px-3 text-right font-mono tabular-nums whitespace-nowrap ${
                          v.status === '취소'
                            ? 'text-slate-400 dark:text-slate-500 line-through'
                            : 'text-slate-900 dark:text-slate-100 font-medium'
                        }`}
                      >
                        {formatKRW(v.amount)}
                      </td>
                      <td className="py-3 px-5 text-right whitespace-nowrap">
                        {v.status === '품의중' ? (
                          <button
                            type="button"
                            onClick={() => onCompleteVoucher(v.id)}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md border border-blue-200 dark:border-blue-800 bg-blue-50 dark:bg-blue-950/60 text-xs font-medium text-blue-700 dark:text-blue-300 hover:bg-blue-100 dark:hover:bg-blue-900/60 transition-colors whitespace-nowrap"
                          >
                            <Check className="w-3 h-3" />
                            지출완료
                          </button>
                        ) : (
                          <span className="text-xs text-slate-400 dark:text-slate-500">
                            —
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
