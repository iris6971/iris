import { useMemo, useState } from 'react';
import {
  Ban,
  Check,
  Download,
  Pencil,
  Plus,
  RotateCcw,
  Search,
  Trash2,
} from 'lucide-react';
import type { DerivedBudget, Voucher, VoucherStatus } from '../types';
import { downloadCSV, formatKRW } from '../lib/format';

interface VouchersViewProps {
  vouchers: Voucher[];
  derivedBudgets: DerivedBudget[];
  statusFilter: 'all' | VoucherStatus;
  onChangeStatusFilter: (status: 'all' | VoucherStatus) => void;
  schoolName: string;
  fiscalYear: number;
  onOpenNewVoucher: (presetBudgetId?: string) => void;
  onEditVoucher: (voucher: Voucher) => void;
  onCompleteVoucher: (voucherId: string) => void;
  onCancelVoucher: (voucherId: string) => void;
  onRestoreVoucher: (voucherId: string) => void;
  onDeleteVoucher: (voucher: Voucher) => void;
  onOpenBudgetDetail: (budgetId: string) => void;
  onNotify: (message: string) => void;
}

type VoucherSort = 'date_desc' | 'date_asc' | 'amount_desc' | 'amount_asc' | 'doc_asc';

export function VouchersView({
  vouchers,
  derivedBudgets,
  statusFilter,
  onChangeStatusFilter,
  schoolName,
  fiscalYear,
  onOpenNewVoucher,
  onEditVoucher,
  onCompleteVoucher,
  onCancelVoucher,
  onRestoreVoucher,
  onDeleteVoucher,
  onOpenBudgetDetail,
  onNotify,
}: VouchersViewProps) {
  const [search, setSearch] = useState('');
  const [budgetFilter, setBudgetFilter] = useState('all');
  const [sortBy, setSortBy] = useState<VoucherSort>('date_desc');

  const budgetMap = useMemo(
    () => new Map(derivedBudgets.map((b) => [b.id, b])),
    [derivedBudgets]
  );

  const counts = useMemo(() => {
    let pending = 0;
    let executed = 0;
    let canceled = 0;
    for (const v of vouchers) {
      if (v.status === '품의중') pending += 1;
      else if (v.status === '지출완료') executed += 1;
      else canceled += 1;
    }
    return { all: vouchers.length, pending, executed, canceled };
  }, [vouchers]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return vouchers
      .filter((v) => {
        if (statusFilter !== 'all' && v.status !== statusFilter) return false;
        if (budgetFilter !== 'all' && v.budgetId !== budgetFilter) return false;
        if (q) {
          const bName = budgetMap.get(v.budgetId)?.name ?? '';
          const target = `${v.docNumber} ${v.title} ${v.vendor} ${v.drafter} ${bName} ${v.memo ?? ''}`.toLowerCase();
          return target.includes(q);
        }
        return true;
      })
      .sort((a, b) => {
        switch (sortBy) {
          case 'date_asc':
            return a.date.localeCompare(b.date);
          case 'amount_desc':
            return b.amount - a.amount;
          case 'amount_asc':
            return a.amount - b.amount;
          case 'doc_asc':
            return a.docNumber.localeCompare(b.docNumber, 'ko');
          case 'date_desc':
          default:
            return b.date.localeCompare(a.date) || b.createdAt.localeCompare(a.createdAt);
        }
      });
  }, [vouchers, statusFilter, budgetFilter, search, sortBy, budgetMap]);

  const subtotals = useMemo(() => {
    let executed = 0;
    let pending = 0;
    for (const v of filtered) {
      if (v.status === '지출완료') executed += v.amount;
      else if (v.status === '품의중') pending += v.amount;
    }
    return { executed, pending };
  }, [filtered]);

  const hasFilters =
    statusFilter !== 'all' || budgetFilter !== 'all' || search.trim() !== '';

  const handleExport = () => {
    downloadCSV(
      `${schoolName}_${fiscalYear}_품의_지출결의내역.csv`,
      ['처리일자', '문서번호', '구분', '상태', '연결사업', '건명', '거래처', '기안자', '금액', '비고'],
      filtered.map((v) => [
        v.date,
        v.docNumber,
        v.type,
        v.status,
        budgetMap.get(v.budgetId)?.name ?? '',
        v.title,
        v.vendor,
        v.drafter,
        v.amount,
        v.memo ?? '',
      ])
    );
    onNotify('품의·지출결의 내역 CSV 파일을 내려받았습니다.');
  };

  const tabs: Array<{ id: 'all' | VoucherStatus; label: string; count: number }> = [
    { id: 'all', label: '전체', count: counts.all },
    { id: '품의중', label: '품의중', count: counts.pending },
    { id: '지출완료', label: '지출완료', count: counts.executed },
    { id: '취소', label: '취소', count: counts.canceled },
  ];

  return (
    <div className="space-y-4">
      {/* Status Tabs + Toolbar */}
      <div className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="inline-flex items-center p-1 rounded-lg bg-slate-100 dark:bg-slate-800 overflow-x-auto max-w-full">
            {tabs.map((tab) => {
              const active = statusFilter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => onChangeStatusFilter(tab.id)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap ${
                    active
                      ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-sm'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                  }`}
                >
                  <span>{tab.label}</span>
                  <span
                    className={`font-mono tabular-nums ${
                      active
                        ? 'text-blue-700 dark:text-blue-400'
                        : 'text-slate-400 dark:text-slate-500'
                    }`}
                  >
                    {tab.count}
                  </span>
                </button>
              );
            })}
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
              onClick={() =>
                onOpenNewVoucher(budgetFilter !== 'all' ? budgetFilter : undefined)
              }
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-blue-700 hover:bg-blue-800 dark:bg-blue-600 dark:hover:bg-blue-500 text-white text-xs font-medium transition-colors whitespace-nowrap"
            >
              <Plus className="w-3.5 h-3.5" />
              품의·지출 등록
            </button>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="relative flex-1 min-w-[200px] max-w-sm">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="건명, 문서번호, 거래처, 기안자 검색"
              className="w-full pl-9 pr-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-800/70 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-transparent"
            />
          </div>

          <select
            value={budgetFilter}
            onChange={(e) => setBudgetFilter(e.target.value)}
            aria-label="연결 사업 필터"
            className="px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm text-slate-700 dark:text-slate-200 max-w-[260px] focus:outline-none focus:ring-2 focus:ring-blue-600"
          >
            <option value="all">전체 목적사업</option>
            {derivedBudgets.map((b) => (
              <option key={b.id} value={b.id}>
                {b.name} ({b.department})
              </option>
            ))}
          </select>

          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as VoucherSort)}
            aria-label="정렬 기준"
            className="px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm text-slate-700 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-600"
          >
            <option value="date_desc">최신 일자순</option>
            <option value="date_asc">오래된 일자순</option>
            <option value="amount_desc">금액 높은순</option>
            <option value="amount_asc">금액 낮은순</option>
            <option value="doc_asc">문서번호순</option>
          </select>

          {hasFilters && (
            <button
              type="button"
              onClick={() => {
                onChangeStatusFilter('all');
                setBudgetFilter('all');
                setSearch('');
              }}
              className="inline-flex items-center gap-1 px-2.5 py-2 rounded-lg text-xs font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors whitespace-nowrap"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              필터 초기화
            </button>
          )}
        </div>

        <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500 dark:text-slate-400">
          <span>
            표시{' '}
            <strong className="font-mono tabular-nums text-slate-800 dark:text-slate-200">
              {filtered.length}건
            </strong>
          </span>
          <span aria-hidden="true">·</span>
          <span>
            지출완료 합계{' '}
            <strong className="font-mono tabular-nums text-blue-700 dark:text-blue-400">
              {formatKRW(subtotals.executed)}
            </strong>
          </span>
          <span aria-hidden="true">·</span>
          <span>
            품의중 합계{' '}
            <strong className="font-mono tabular-nums text-amber-700 dark:text-amber-400">
              {formatKRW(subtotals.pending)}
            </strong>
          </span>
        </div>
      </div>

      {/* Vouchers Ledger Table */}
      <div className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 overflow-hidden">
        {vouchers.length === 0 ? (
          <div className="px-6 py-14 text-center">
            <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              등록된 품의·지출결의 내역이 없습니다
            </h3>
            <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400">
              건별 품의 또는 지출결의를 등록하면 해당 사업의 잔액과 집행률이 자동 계산됩니다.
            </p>
            <button
              type="button"
              onClick={() => onOpenNewVoucher()}
              className="mt-4 inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-blue-700 hover:bg-blue-800 dark:bg-blue-600 dark:hover:bg-blue-500 text-white text-xs font-medium transition-colors"
            >
              <Plus className="w-3.5 h-3.5" />
              첫 내역 등록하기
            </button>
          </div>
        ) : filtered.length === 0 ? (
          <div className="px-6 py-14 text-center">
            <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              조건에 일치하는 내역이 없습니다
            </h3>
            <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400">
              검색어 또는 상태·사업 필터를 변경해 보세요.
            </p>
            <button
              type="button"
              onClick={() => {
                onChangeStatusFilter('all');
                setBudgetFilter('all');
                setSearch('');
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
                  <th className="py-3 px-5 text-left font-medium whitespace-nowrap">일자</th>
                  <th className="py-3 px-3 text-left font-medium whitespace-nowrap">문서번호</th>
                  <th className="py-3 px-3 text-left font-medium whitespace-nowrap">구분 · 상태</th>
                  <th className="py-3 px-3 text-left font-medium min-w-[230px]">건명 / 연결사업</th>
                  <th className="py-3 px-3 text-left font-medium whitespace-nowrap">거래처</th>
                  <th className="py-3 px-3 text-left font-medium whitespace-nowrap">기안자</th>
                  <th className="py-3 px-3 text-right font-medium whitespace-nowrap">금액</th>
                  <th className="py-3 px-5 text-right font-medium whitespace-nowrap">처리 / 관리</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
                {filtered.map((v) => {
                  const budget = budgetMap.get(v.budgetId);
                  const statusClass =
                    v.status === '지출완료'
                      ? 'text-emerald-700 dark:text-emerald-400'
                      : v.status === '품의중'
                      ? 'text-amber-700 dark:text-amber-400'
                      : 'text-slate-400 dark:text-slate-500';

                  return (
                    <tr
                      key={v.id}
                      className="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors"
                    >
                      <td className="py-3 px-5 font-mono tabular-nums text-xs text-slate-600 dark:text-slate-400 whitespace-nowrap">
                        {v.date}
                      </td>
                      <td className="py-3 px-3 font-mono tabular-nums text-xs text-slate-500 dark:text-slate-400 whitespace-nowrap">
                        {v.docNumber || '—'}
                      </td>
                      <td className="py-3 px-3 text-xs whitespace-nowrap">
                        <span className="text-slate-500 dark:text-slate-400">
                          {v.type}
                        </span>
                        <span className="mx-1 text-slate-300 dark:text-slate-600" aria-hidden="true">
                          ·
                        </span>
                        <span className={`font-medium ${statusClass}`}>
                          {v.status}
                        </span>
                      </td>
                      <td className="py-3 px-3">
                        <div
                          className={`font-medium leading-snug ${
                            v.status === '취소'
                              ? 'text-slate-400 dark:text-slate-500 line-through'
                              : 'text-slate-900 dark:text-slate-100'
                          }`}
                        >
                          {v.title}
                        </div>
                        <div className="mt-0.5 text-xs text-slate-500 dark:text-slate-400 flex flex-wrap items-center gap-1">
                          {budget ? (
                            <button
                              type="button"
                              onClick={() => onOpenBudgetDetail(budget.id)}
                              className="hover:text-blue-700 dark:hover:text-blue-400 transition-colors"
                            >
                              {budget.name}
                            </button>
                          ) : (
                            <span>연결 사업 없음</span>
                          )}
                          {v.memo && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span className="truncate max-w-[200px]">{v.memo}</span>
                            </>
                          )}
                        </div>
                      </td>
                      <td className="py-3 px-3 text-xs text-slate-600 dark:text-slate-300 whitespace-nowrap">
                        {v.vendor || '—'}
                      </td>
                      <td className="py-3 px-3 text-xs text-slate-600 dark:text-slate-400 whitespace-nowrap">
                        {v.drafter || '—'}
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
                        <div className="inline-flex items-center gap-1">
                          {v.status === '품의중' && (
                            <button
                              type="button"
                              onClick={() => onCompleteVoucher(v.id)}
                              className="inline-flex items-center gap-1 px-2 py-1 rounded-md border border-blue-200 dark:border-blue-800 bg-blue-50 dark:bg-blue-950/60 text-xs font-medium text-blue-700 dark:text-blue-300 hover:bg-blue-100 dark:hover:bg-blue-900/60 transition-colors mr-1"
                            >
                              <Check className="w-3 h-3" />
                              지출완료
                            </button>
                          )}
                          {v.status === '취소' && (
                            <button
                              type="button"
                              onClick={() => onRestoreVoucher(v.id)}
                              className="inline-flex items-center gap-1 px-2 py-1 rounded-md border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors mr-1"
                            >
                              복원
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => onEditVoucher(v)}
                            aria-label={`${v.title} 수정`}
                            className="p-1.5 rounded-md text-slate-500 hover:text-blue-700 hover:bg-blue-50 dark:text-slate-400 dark:hover:text-blue-400 dark:hover:bg-blue-950/60 transition-colors"
                          >
                            <Pencil className="w-3.5 h-3.5" />
                          </button>
                          {v.status !== '취소' && (
                            <button
                              type="button"
                              onClick={() => onCancelVoucher(v.id)}
                              aria-label={`${v.title} 취소 처리`}
                              title="취소 처리 (집계에서 제외)"
                              className="p-1.5 rounded-md text-slate-500 hover:text-amber-700 hover:bg-amber-50 dark:text-slate-400 dark:hover:text-amber-400 dark:hover:bg-amber-950/60 transition-colors"
                            >
                              <Ban className="w-3.5 h-3.5" />
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => onDeleteVoucher(v)}
                            aria-label={`${v.title} 삭제`}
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
    </div>
  );
}
