import { useEffect } from 'react';
import { Check, Pencil, Plus, Trash2, X } from 'lucide-react';
import type { DerivedBudget, Voucher } from '../types';
import {
  formatKRW,
  formatPercent,
  getBudgetHealthLabel,
} from '../lib/format';
import { ProgressBar } from './ProgressBar';

interface BudgetDetailDrawerProps {
  budget: DerivedBudget | null;
  vouchers: Voucher[];
  onClose: () => void;
  onEditBudget: (budget: DerivedBudget) => void;
  onDeleteBudget: (budget: DerivedBudget) => void;
  onAddVoucherForBudget: (budgetId: string) => void;
  onEditVoucher: (voucher: Voucher) => void;
  onCompleteVoucher: (voucherId: string) => void;
  onDeleteVoucher: (voucher: Voucher) => void;
}

export function BudgetDetailDrawer({
  budget,
  vouchers,
  onClose,
  onEditBudget,
  onDeleteBudget,
  onAddVoucherForBudget,
  onEditVoucher,
  onCompleteVoucher,
  onDeleteVoucher,
}: BudgetDetailDrawerProps) {
  useEffect(() => {
    if (!budget) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [budget, onClose]);

  if (!budget) return null;

  const health = getBudgetHealthLabel(budget);
  const linked = [...vouchers]
    .filter((v) => v.budgetId === budget.id)
    .sort((a, b) => b.date.localeCompare(a.date) || b.createdAt.localeCompare(a.createdAt));

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-labelledby="budget-drawer-title"
    >
      <div
        className="fixed inset-0 bg-slate-950/50 backdrop-blur-[1px]"
        onClick={onClose}
        aria-hidden="true"
      />
      <div className="relative z-10 w-full max-w-xl h-full bg-white dark:bg-slate-900 border-l border-slate-200 dark:border-slate-800 shadow-2xl flex flex-col">
        {/* Header */}
        <div className="px-6 py-5 border-b border-slate-200 dark:border-slate-800 flex items-start justify-between gap-4 shrink-0">
          <div className="min-w-0">
            <div className="text-xs text-slate-500 dark:text-slate-400 flex flex-wrap items-center gap-1.5">
              <span>{budget.department}</span>
              <span aria-hidden="true">·</span>
              <span>{budget.category}</span>
              {budget.manager && (
                <>
                  <span aria-hidden="true">·</span>
                  <span>담당 {budget.manager}</span>
                </>
              )}
              <span aria-hidden="true">·</span>
              <span
                className={
                  health.tone === 'danger'
                    ? 'text-red-600 dark:text-red-400 font-medium'
                    : health.tone === 'warning'
                    ? 'text-amber-700 dark:text-amber-400 font-medium'
                    : health.tone === 'low'
                    ? 'text-slate-600 dark:text-slate-300 font-medium'
                    : 'text-emerald-700 dark:text-emerald-400 font-medium'
                }
              >
                {health.label}
              </span>
            </div>
            <h2
              id="budget-drawer-title"
              className="mt-1 text-lg font-semibold text-slate-900 dark:text-slate-100 leading-snug"
            >
              {budget.name}
            </h2>
          </div>
          <div className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              onClick={() => onEditBudget(budget)}
              aria-label="사업 수정"
              className="p-2 rounded-md text-slate-500 hover:text-blue-700 hover:bg-blue-50 dark:text-slate-400 dark:hover:text-blue-400 dark:hover:bg-blue-950/60 transition-colors"
            >
              <Pencil className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => onDeleteBudget(budget)}
              aria-label="사업 삭제"
              className="p-2 rounded-md text-slate-500 hover:text-red-600 hover:bg-red-50 dark:text-slate-400 dark:hover:text-red-400 dark:hover:bg-red-950/60 transition-colors"
            >
              <Trash2 className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="패널 닫기"
              className="p-2 rounded-md text-slate-400 hover:text-slate-700 hover:bg-slate-100 dark:hover:text-slate-200 dark:hover:bg-slate-800 transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-6">
          {/* Metrics Grid */}
          <div className="grid grid-cols-2 gap-4">
            <div className="pb-3 border-b border-slate-100 dark:border-slate-800">
              <div className="text-xs text-slate-500 dark:text-slate-400">예산액</div>
              <div className="mt-1 text-lg font-mono tabular-nums font-semibold text-slate-900 dark:text-slate-100">
                {formatKRW(budget.amount)}
              </div>
            </div>
            <div className="pb-3 border-b border-slate-100 dark:border-slate-800">
              <div className="text-xs text-slate-500 dark:text-slate-400">지출 집행액</div>
              <div className="mt-1 text-lg font-mono tabular-nums font-semibold text-blue-700 dark:text-blue-400">
                {formatKRW(budget.executedAmount)}
              </div>
            </div>
            <div className="pb-3 border-b border-slate-100 dark:border-slate-800">
              <div className="text-xs text-slate-500 dark:text-slate-400">품의 진행액</div>
              <div className="mt-1 text-lg font-mono tabular-nums font-semibold text-amber-700 dark:text-amber-400">
                {formatKRW(budget.pendingAmount)}
              </div>
            </div>
            <div className="pb-3 border-b border-slate-100 dark:border-slate-800">
              <div className="text-xs text-slate-500 dark:text-slate-400">집행 가능 잔액</div>
              <div
                className={`mt-1 text-lg font-mono tabular-nums font-semibold ${
                  budget.remainingAmount < 0
                    ? 'text-red-600 dark:text-red-400'
                    : 'text-slate-900 dark:text-slate-100'
                }`}
              >
                {formatKRW(budget.remainingAmount)}
              </div>
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between text-xs mb-2">
              <span className="font-medium text-slate-700 dark:text-slate-300">
                집행률 {formatPercent(budget.executionRate)}
              </span>
              <span className="font-mono tabular-nums text-slate-500 dark:text-slate-400">
                원인행위 포함 {formatPercent(budget.commitmentRate)}
              </span>
            </div>
            <ProgressBar
              total={budget.amount}
              executed={budget.executedAmount}
              pending={budget.pendingAmount}
              height="md"
              showLegend
            />
          </div>

          {budget.memo && (
            <div className="pt-4 border-t border-slate-100 dark:border-slate-800">
              <div className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">
                사업 개요 / 비고
              </div>
              <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed whitespace-pre-line">
                {budget.memo}
              </p>
            </div>
          )}

          {/* Linked Vouchers */}
          <div className="pt-4 border-t border-slate-200 dark:border-slate-800">
            <div className="flex items-center justify-between gap-3 mb-3">
              <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                연결된 품의·지출결의 ({linked.length}건)
              </h3>
              <button
                type="button"
                onClick={() => onAddVoucherForBudget(budget.id)}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-blue-700 hover:bg-blue-800 dark:bg-blue-600 dark:hover:bg-blue-500 text-white text-xs font-medium transition-colors whitespace-nowrap"
              >
                <Plus className="w-3.5 h-3.5" />
                품의·지출 등록
              </button>
            </div>

            {linked.length === 0 ? (
              <div className="py-10 text-center text-sm text-slate-500 dark:text-slate-400 border border-dashed border-slate-200 dark:border-slate-800 rounded-lg">
                아직 이 사업에 등록된 품의·지출결의 내역이 없습니다.
              </div>
            ) : (
              <ul className="divide-y divide-slate-100 dark:divide-slate-800">
                {linked.map((v) => {
                  const statusClass =
                    v.status === '지출완료'
                      ? 'text-emerald-700 dark:text-emerald-400'
                      : v.status === '품의중'
                      ? 'text-amber-700 dark:text-amber-400'
                      : 'text-slate-400 dark:text-slate-500';
                  return (
                    <li key={v.id} className="py-3.5 space-y-1.5">
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <div
                            className={`text-sm font-medium leading-snug ${
                              v.status === '취소'
                                ? 'text-slate-400 dark:text-slate-500 line-through'
                                : 'text-slate-900 dark:text-slate-100'
                            }`}
                          >
                            {v.title}
                          </div>
                          <div className="mt-0.5 text-xs text-slate-500 dark:text-slate-400 flex flex-wrap items-center gap-x-1.5 gap-y-0.5">
                            <span className="font-mono tabular-nums">{v.date}</span>
                            {v.docNumber && (
                              <>
                                <span aria-hidden="true">·</span>
                                <span className="font-mono tabular-nums">{v.docNumber}</span>
                              </>
                            )}
                            <span aria-hidden="true">·</span>
                            <span className={`font-medium ${statusClass}`}>{v.status}</span>
                          </div>
                        </div>
                        <div
                          className={`text-sm font-mono tabular-nums font-medium shrink-0 ${
                            v.status === '취소'
                              ? 'text-slate-400 dark:text-slate-500 line-through'
                              : 'text-slate-900 dark:text-slate-100'
                          }`}
                        >
                          {formatKRW(v.amount)}
                        </div>
                      </div>

                      <div className="flex items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
                        <span className="truncate">
                          {v.vendor || '거래처 미기재'}
                          {v.drafter ? ` · 기안 ${v.drafter}` : ''}
                        </span>
                        <div className="inline-flex items-center gap-1 shrink-0">
                          {v.status === '품의중' && (
                            <button
                              type="button"
                              onClick={() => onCompleteVoucher(v.id)}
                              className="inline-flex items-center gap-1 px-2 py-1 rounded border border-blue-200 dark:border-blue-800 bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 hover:bg-blue-100 dark:hover:bg-blue-900/60 font-medium transition-colors"
                            >
                              <Check className="w-3 h-3" />
                              지출완료
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => onEditVoucher(v)}
                            aria-label="내역 수정"
                            className="p-1 rounded text-slate-400 hover:text-blue-700 hover:bg-blue-50 dark:hover:text-blue-400 dark:hover:bg-blue-950/60 transition-colors"
                          >
                            <Pencil className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => onDeleteVoucher(v)}
                            aria-label="내역 삭제"
                            className="p-1 rounded text-slate-400 hover:text-red-600 hover:bg-red-50 dark:hover:text-red-400 dark:hover:bg-red-950/60 transition-colors"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                      {v.memo && (
                        <div className="text-xs text-slate-500 dark:text-slate-400">
                          {v.memo}
                        </div>
                      )}
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
