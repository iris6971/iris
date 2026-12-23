import { useEffect, useMemo, useState } from 'react';
import { AlertTriangle, X } from 'lucide-react';
import type {
  DerivedBudget,
  Voucher,
  VoucherStatus,
  VoucherType,
} from '../types';
import { formatKRW, getTodayString } from '../lib/format';

interface VoucherModalProps {
  open: boolean;
  editing: Voucher | null;
  presetBudgetId?: string;
  derivedBudgets: DerivedBudget[];
  onClose: () => void;
  onSave: (data: {
    id?: string;
    budgetId: string;
    type: VoucherType;
    status: VoucherStatus;
    date: string;
    docNumber: string;
    title: string;
    vendor: string;
    amount: number;
    drafter: string;
    memo: string;
  }) => void;
}

export function VoucherModal({
  open,
  editing,
  presetBudgetId,
  derivedBudgets,
  onClose,
  onSave,
}: VoucherModalProps) {
  const [budgetId, setBudgetId] = useState('');
  const [status, setStatus] = useState<VoucherStatus>('품의중');
  const [date, setDate] = useState(getTodayString());
  const [docNumber, setDocNumber] = useState('');
  const [title, setTitle] = useState('');
  const [vendor, setVendor] = useState('');
  const [amountInput, setAmountInput] = useState('');
  const [drafter, setDrafter] = useState('');
  const [memo, setMemo] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (!open) return;
    if (editing) {
      setBudgetId(editing.budgetId);
      setStatus(editing.status);
      setDate(editing.date);
      setDocNumber(editing.docNumber);
      setTitle(editing.title);
      setVendor(editing.vendor);
      setAmountInput(String(editing.amount));
      setDrafter(editing.drafter);
      setMemo(editing.memo ?? '');
    } else {
      const initialBudget =
        presetBudgetId && derivedBudgets.some((b) => b.id === presetBudgetId)
          ? presetBudgetId
          : derivedBudgets[0]?.id ?? '';
      const targetBudget = derivedBudgets.find((b) => b.id === initialBudget);
      setBudgetId(initialBudget);
      setStatus('품의중');
      setDate(getTodayString());
      setDocNumber('');
      setTitle('');
      setVendor('');
      setAmountInput('');
      setDrafter(targetBudget?.manager ?? '');
      setMemo('');
    }
    setError('');
  }, [open, editing, presetBudgetId, derivedBudgets]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  const selectedBudget = useMemo(
    () => derivedBudgets.find((b) => b.id === budgetId),
    [derivedBudgets, budgetId]
  );

  const parsedAmount = Number(amountInput.replace(/,/g, '').trim());
  const validAmount = Number.isFinite(parsedAmount) && parsedAmount > 0 ? Math.round(parsedAmount) : 0;

  // Exclude editing voucher's previous active amount when calculating projected remaining balance
  const baseRemaining = useMemo(() => {
    if (!selectedBudget) return 0;
    let rem = selectedBudget.remainingAmount;
    if (
      editing &&
      editing.budgetId === selectedBudget.id &&
      (editing.status === '품의중' || editing.status === '지출완료')
    ) {
      rem += editing.amount;
    }
    return rem;
  }, [selectedBudget, editing]);

  const projectedRemaining =
    status === '취소' ? baseRemaining : baseRemaining - validAmount;
  const isOverBudget =
    selectedBudget !== undefined && status !== '취소' && validAmount > 0 && projectedRemaining < 0;

  if (!open) return null;

  const derivedType: VoucherType = status === '지출완료' ? '지출결의' : '품의';

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (derivedBudgets.length === 0) {
      setError('먼저 목적사업을 하나 이상 등록해 주세요.');
      return;
    }
    if (!budgetId) {
      setError('연결할 목적사업을 선택해 주세요.');
      return;
    }
    if (!date) {
      setError('처리일자를 선택해 주세요.');
      return;
    }
    if (!title.trim()) {
      setError('건명(적요)을 입력해 주세요.');
      return;
    }
    if (validAmount <= 0) {
      setError('금액은 0원보다 큰 숫자로 입력해 주세요.');
      return;
    }

    onSave({
      id: editing?.id,
      budgetId,
      type: derivedType,
      status,
      date,
      docNumber: docNumber.trim(),
      title: title.trim(),
      vendor: vendor.trim(),
      amount: validAmount,
      drafter: drafter.trim(),
      memo: memo.trim(),
    });
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="voucher-modal-title"
    >
      <div
        className="fixed inset-0 bg-slate-950/50 backdrop-blur-[1px]"
        onClick={onClose}
        aria-hidden="true"
      />
      <form
        onSubmit={handleSubmit}
        className="relative z-10 w-full max-w-xl rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 shadow-xl overflow-hidden"
      >
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 dark:border-slate-800">
          <h2
            id="voucher-modal-title"
            className="text-base font-semibold text-slate-900 dark:text-slate-100"
          >
            {editing ? '품의·지출결의 수정' : '새 품의·지출결의 등록'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="닫기"
            className="p-1.5 -mr-1.5 rounded-md text-slate-400 hover:text-slate-700 hover:bg-slate-100 dark:hover:text-slate-200 dark:hover:bg-slate-800 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 space-y-4 max-h-[75vh] overflow-y-auto">
          {derivedBudgets.length === 0 ? (
            <div className="rounded-lg border border-amber-200 dark:border-amber-900 bg-amber-50 dark:bg-amber-950/40 px-4 py-3 text-sm text-amber-800 dark:text-amber-200">
              등록된 목적사업이 없습니다. 먼저 사업별 예산 관리에서 사업을 등록해 주세요.
            </div>
          ) : (
            <>
              <div>
                <label
                  htmlFor="voucher-budget"
                  className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5"
                >
                  연결 목적사업 <span className="text-red-500">*</span>
                </label>
                <select
                  id="voucher-budget"
                  value={budgetId}
                  onChange={(e) => {
                    const nextId = e.target.value;
                    setBudgetId(nextId);
                    if (!editing && !drafter) {
                      const next = derivedBudgets.find((b) => b.id === nextId);
                      if (next?.manager) setDrafter(next.manager);
                    }
                    if (error) setError('');
                  }}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-600"
                >
                  {derivedBudgets.map((b) => (
                    <option key={b.id} value={b.id}>
                      {b.name} · {b.department} (잔액 {formatKRW(b.remainingAmount)})
                    </option>
                  ))}
                </select>
              </div>

              {selectedBudget && (
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 rounded-lg bg-slate-50 dark:bg-slate-800/60 px-4 py-3 text-xs border border-slate-200/80 dark:border-slate-700/70">
                  <div>
                    <div className="text-slate-500 dark:text-slate-400">예산액</div>
                    <div className="mt-0.5 font-mono tabular-nums font-medium text-slate-900 dark:text-slate-100">
                      {formatKRW(selectedBudget.amount)}
                    </div>
                  </div>
                  <div>
                    <div className="text-slate-500 dark:text-slate-400">지출 집행액</div>
                    <div className="mt-0.5 font-mono tabular-nums font-medium text-blue-700 dark:text-blue-400">
                      {formatKRW(selectedBudget.executedAmount)}
                    </div>
                  </div>
                  <div>
                    <div className="text-slate-500 dark:text-slate-400">품의 진행액</div>
                    <div className="mt-0.5 font-mono tabular-nums font-medium text-amber-700 dark:text-amber-400">
                      {formatKRW(selectedBudget.pendingAmount)}
                    </div>
                  </div>
                  <div>
                    <div className="text-slate-500 dark:text-slate-400">반영 후 잔액</div>
                    <div
                      className={`mt-0.5 font-mono tabular-nums font-semibold ${
                        projectedRemaining < 0
                          ? 'text-red-600 dark:text-red-400'
                          : 'text-slate-900 dark:text-slate-100'
                      }`}
                    >
                      {formatKRW(projectedRemaining)}
                    </div>
                  </div>
                </div>
              )}

              <div>
                <span className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                  결의 상태 <span className="text-red-500">*</span>
                </span>
                <div className="grid grid-cols-3 gap-2">
                  {(
                    [
                      { id: '품의중', desc: '품의 (원인행위)' },
                      { id: '지출완료', desc: '지출결의 완료' },
                      { id: '취소', desc: '취소 (집계 제외)' },
                    ] as const
                  ).map((opt) => {
                    const active = status === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setStatus(opt.id)}
                        className={`px-3 py-2 rounded-lg border text-xs font-medium transition-colors ${
                          active
                            ? opt.id === '품의중'
                              ? 'border-amber-500 bg-amber-50 text-amber-800 dark:border-amber-500 dark:bg-amber-950/60 dark:text-amber-300'
                              : opt.id === '지출완료'
                              ? 'border-blue-600 bg-blue-50 text-blue-800 dark:border-blue-500 dark:bg-blue-950/60 dark:text-blue-300'
                              : 'border-slate-500 bg-slate-100 text-slate-800 dark:border-slate-500 dark:bg-slate-800 dark:text-slate-200'
                            : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800'
                        }`}
                      >
                        {opt.desc}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="voucher-date"
                    className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5"
                  >
                    처리일자 <span className="text-red-500">*</span>
                  </label>
                  <input
                    id="voucher-date"
                    type="date"
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm font-mono text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-600"
                  />
                </div>
                <div>
                  <label
                    htmlFor="voucher-doc"
                    className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5"
                  >
                    문서번호 (선택)
                  </label>
                  <input
                    id="voucher-doc"
                    type="text"
                    value={docNumber}
                    onChange={(e) => setDocNumber(e.target.value)}
                    placeholder="예: 정보-2026-048"
                    className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm font-mono text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-600"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="voucher-title"
                  className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5"
                >
                  건명 / 적요 <span className="text-red-500">*</span>
                </label>
                <input
                  id="voucher-title"
                  type="text"
                  value={title}
                  onChange={(e) => {
                    setTitle(e.target.value);
                    if (error) setError('');
                  }}
                  placeholder="예: 무선 미러링 동글 및 케이블 구매"
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-600"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="voucher-amount"
                    className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5"
                  >
                    금액 (원) <span className="text-red-500">*</span>
                  </label>
                  <input
                    id="voucher-amount"
                    type="text"
                    inputMode="numeric"
                    value={amountInput}
                    onChange={(e) => {
                      const cleaned = e.target.value.replace(/[^\d]/g, '');
                      setAmountInput(cleaned);
                      if (error) setError('');
                    }}
                    placeholder="예: 850000"
                    className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm font-mono tabular-nums text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-600"
                  />
                  {validAmount > 0 && (
                    <div className="mt-1 text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400">
                      {formatKRW(validAmount)}
                    </div>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="voucher-vendor"
                    className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5"
                  >
                    거래처 / 지급처 (선택)
                  </label>
                  <input
                    id="voucher-vendor"
                    type="text"
                    value={vendor}
                    onChange={(e) => setVendor(e.target.value)}
                    placeholder="예: (주)미래교육테크"
                    className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-600"
                  />
                </div>
              </div>

              {isOverBudget && (
                <div className="flex items-start gap-2 rounded-lg border border-red-200 dark:border-red-900/80 bg-red-50 dark:bg-red-950/40 px-3.5 py-2.5 text-xs text-red-700 dark:text-red-300 leading-relaxed">
                  <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>
                    입력 금액이 집행 가능 잔액을{' '}
                    <strong className="font-mono tabular-nums">
                      {formatKRW(Math.abs(projectedRemaining))}
                    </strong>{' '}
                    초과합니다. 금액을 조정하거나, 추경·변경 예정인 경우 그대로 저장할 수 있습니다.
                  </span>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="voucher-drafter"
                    className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5"
                  >
                    기안자 / 담당자 (선택)
                  </label>
                  <input
                    id="voucher-drafter"
                    type="text"
                    value={drafter}
                    onChange={(e) => setDrafter(e.target.value)}
                    placeholder="예: 김도현"
                    className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-600"
                  />
                </div>
                <div>
                  <label
                    htmlFor="voucher-memo"
                    className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5"
                  >
                    비고 (선택)
                  </label>
                  <input
                    id="voucher-memo"
                    type="text"
                    value={memo}
                    onChange={(e) => setMemo(e.target.value)}
                    placeholder="검수 일정 등 메모"
                    className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-600"
                  />
                </div>
              </div>
            </>
          )}

          {error && (
            <div className="text-xs font-medium text-red-600 dark:text-red-400">
              {error}
            </div>
          )}
        </div>

        <div className="flex items-center justify-end gap-2 px-6 py-4 bg-slate-50 dark:bg-slate-800/50 border-t border-slate-200 dark:border-slate-800">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors"
          >
            취소
          </button>
          <button
            type="submit"
            disabled={derivedBudgets.length === 0}
            className="px-4 py-2 rounded-lg bg-blue-700 hover:bg-blue-800 dark:bg-blue-600 dark:hover:bg-blue-500 disabled:opacity-40 disabled:cursor-not-allowed text-sm font-medium text-white transition-colors"
          >
            {editing ? '수정 저장' : '내역 등록'}
          </button>
        </div>
      </form>
    </div>
  );
}
