import { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import {
  DEFAULT_CATEGORIES,
  DEFAULT_DEPARTMENTS,
  type BudgetItem,
} from '../types';

interface BudgetModalProps {
  open: boolean;
  editing: BudgetItem | null;
  existingDepartments: string[];
  existingCategories: string[];
  onClose: () => void;
  onSave: (data: {
    id?: string;
    name: string;
    department: string;
    category: string;
    amount: number;
    manager: string;
    memo: string;
  }) => void;
}

export function BudgetModal({
  open,
  editing,
  existingDepartments,
  existingCategories,
  onClose,
  onSave,
}: BudgetModalProps) {
  const [name, setName] = useState('');
  const [department, setDepartment] = useState('');
  const [category, setCategory] = useState('');
  const [amountInput, setAmountInput] = useState('');
  const [manager, setManager] = useState('');
  const [memo, setMemo] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (!open) return;
    if (editing) {
      setName(editing.name);
      setDepartment(editing.department);
      setCategory(editing.category);
      setAmountInput(String(editing.amount));
      setManager(editing.manager ?? '');
      setMemo(editing.memo ?? '');
    } else {
      setName('');
      setDepartment('교육과정부');
      setCategory('교육운영비');
      setAmountInput('');
      setManager('');
      setMemo('');
    }
    setError('');
  }, [open, editing]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const departments = Array.from(
    new Set([...DEFAULT_DEPARTMENTS, ...existingDepartments])
  );
  const categories = Array.from(
    new Set([...DEFAULT_CATEGORIES, ...existingCategories])
  );

  const parsedAmount = Number(amountInput.replace(/,/g, '').trim());

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setError('사업명을 입력해 주세요.');
      return;
    }
    if (!department.trim()) {
      setError('담당부서를 입력해 주세요.');
      return;
    }
    if (!category.trim()) {
      setError('비목을 입력해 주세요.');
      return;
    }
    if (!Number.isFinite(parsedAmount) || parsedAmount <= 0) {
      setError('예산액은 0원보다 큰 금액으로 입력해 주세요.');
      return;
    }

    onSave({
      id: editing?.id,
      name: name.trim(),
      department: department.trim(),
      category: category.trim(),
      amount: Math.round(parsedAmount),
      manager: manager.trim(),
      memo: memo.trim(),
    });
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="budget-modal-title"
    >
      <div
        className="fixed inset-0 bg-slate-950/50 backdrop-blur-[1px]"
        onClick={onClose}
        aria-hidden="true"
      />
      <form
        onSubmit={handleSubmit}
        className="relative z-10 w-full max-w-lg rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 shadow-xl overflow-hidden"
      >
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 dark:border-slate-800">
          <h2
            id="budget-modal-title"
            className="text-base font-semibold text-slate-900 dark:text-slate-100"
          >
            {editing ? '목적사업비 수정' : '새 목적사업비 등록'}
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
          <div>
            <label
              htmlFor="budget-name"
              className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5"
            >
              사업명 <span className="text-red-500">*</span>
            </label>
            <input
              id="budget-name"
              type="text"
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                if (error) setError('');
              }}
              placeholder="예: 에듀테크 선도학교 운영"
              autoFocus
              className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="budget-dept"
                className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5"
              >
                담당부서 <span className="text-red-500">*</span>
              </label>
              <input
                id="budget-dept"
                list="dept-options"
                type="text"
                value={department}
                onChange={(e) => {
                  setDepartment(e.target.value);
                  if (error) setError('');
                }}
                placeholder="선택 또는 직접 입력"
                className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
              <datalist id="dept-options">
                {departments.map((d) => (
                  <option key={d} value={d} />
                ))}
              </datalist>
            </div>

            <div>
              <label
                htmlFor="budget-cat"
                className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5"
              >
                비목 <span className="text-red-500">*</span>
              </label>
              <input
                id="budget-cat"
                list="cat-options"
                type="text"
                value={category}
                onChange={(e) => {
                  setCategory(e.target.value);
                  if (error) setError('');
                }}
                placeholder="선택 또는 직접 입력"
                className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
              <datalist id="cat-options">
                {categories.map((c) => (
                  <option key={c} value={c} />
                ))}
              </datalist>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="budget-amount"
                className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5"
              >
                예산액 (원) <span className="text-red-500">*</span>
              </label>
              <input
                id="budget-amount"
                type="text"
                inputMode="numeric"
                value={amountInput}
                onChange={(e) => {
                  const cleaned = e.target.value.replace(/[^\d]/g, '');
                  setAmountInput(cleaned);
                  if (error) setError('');
                }}
                placeholder="예: 5000000"
                className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm font-mono tabular-nums text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
              {Number.isFinite(parsedAmount) && parsedAmount > 0 && (
                <div className="mt-1 text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400">
                  {Math.round(parsedAmount).toLocaleString('ko-KR')}원
                </div>
              )}
            </div>

            <div>
              <label
                htmlFor="budget-manager"
                className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5"
              >
                담당자 (선택)
              </label>
              <input
                id="budget-manager"
                type="text"
                value={manager}
                onChange={(e) => setManager(e.target.value)}
                placeholder="예: 홍길동"
                className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="budget-memo"
              className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5"
            >
              사업 개요 / 비고 (선택)
            </label>
            <textarea
              id="budget-memo"
              rows={3}
              value={memo}
              onChange={(e) => setMemo(e.target.value)}
              placeholder="주요 산출내역이나 운영 계획을 기록해 두세요."
              className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-600 resize-none"
            />
          </div>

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
            className="px-4 py-2 rounded-lg bg-blue-700 hover:bg-blue-800 dark:bg-blue-600 dark:hover:bg-blue-500 text-sm font-medium text-white transition-colors"
          >
            {editing ? '수정 저장' : '사업 등록'}
          </button>
        </div>
      </form>
    </div>
  );
}
