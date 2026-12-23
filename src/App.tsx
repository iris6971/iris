import { useCallback, useEffect, useMemo, useState } from 'react';
import type {
  AppSettings,
  BudgetItem,
  ConfirmModalState,
  DerivedBudget,
  NavSection,
  ThemeMode,
  ToastItem,
  Voucher,
  VoucherStatus,
  VoucherType,
} from './types';
import {
  DEFAULT_SETTINGS,
  SEED_BUDGETS,
  SEED_VOUCHERS,
} from './lib/seedData';
import {
  generateId,
  loadInitialData,
  saveBudgets,
  saveSettings,
  saveVouchers,
} from './lib/storage';
import {
  aggregateByField,
  calculateTotals,
  deriveBudgets,
} from './lib/format';
import { Sidebar } from './components/Sidebar';
import { TopBar } from './components/TopBar';
import { OverviewView } from './components/OverviewView';
import { BudgetsView } from './components/BudgetsView';
import { VouchersView } from './components/VouchersView';
import { AnalyticsView } from './components/AnalyticsView';
import { SettingsView } from './components/SettingsView';
import { BudgetModal } from './components/BudgetModal';
import { VoucherModal } from './components/VoucherModal';
import { BudgetDetailDrawer } from './components/BudgetDetailDrawer';
import { ConfirmModal } from './components/ConfirmModal';
import { ToastContainer } from './components/ToastContainer';

export default function App() {
  const [initial] = useState(() => loadInitialData());
  const [budgets, setBudgets] = useState<BudgetItem[]>(initial.budgets);
  const [vouchers, setVouchers] = useState<Voucher[]>(initial.vouchers);
  const [settings, setSettings] = useState<AppSettings>(initial.settings);

  const [section, setSection] = useState<NavSection>('overview');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Cross-view filters
  const [deptFilter, setDeptFilter] = useState<string>('all');
  const [voucherStatusFilter, setVoucherStatusFilter] = useState<
    'all' | VoucherStatus
  >('all');

  // Modals & Drawers
  const [budgetModalOpen, setBudgetModalOpen] = useState(false);
  const [editingBudget, setEditingBudget] = useState<BudgetItem | null>(null);

  const [voucherModalOpen, setVoucherModalOpen] = useState(false);
  const [editingVoucher, setEditingVoucher] = useState<Voucher | null>(null);
  const [presetBudgetId, setPresetBudgetId] = useState<string | undefined>(
    undefined
  );

  const [selectedBudgetId, setSelectedBudgetId] = useState<string | null>(null);
  const [confirmState, setConfirmState] = useState<ConfirmModalState | null>(
    null
  );
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  // Persist to localStorage
  useEffect(() => {
    saveBudgets(budgets);
  }, [budgets]);

  useEffect(() => {
    saveVouchers(vouchers);
  }, [vouchers]);

  useEffect(() => {
    saveSettings(settings);
    document.documentElement.classList.toggle('dark', settings.theme === 'dark');
  }, [settings]);

  const notify = useCallback(
    (message: string, tone: ToastItem['tone'] = 'success') => {
      const id = generateId('t');
      setToasts((prev) => [...prev.slice(-3), { id, message, tone }]);
      window.setTimeout(() => {
        setToasts((prev) => prev.filter((item) => item.id !== id));
      }, 3200);
    },
    []
  );

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  // Derived calculations
  const derivedBudgets = useMemo(
    () => deriveBudgets(budgets, vouchers),
    [budgets, vouchers]
  );

  const totals = useMemo(() => calculateTotals(derivedBudgets), [derivedBudgets]);
  const departmentStats = useMemo(
    () => aggregateByField(derivedBudgets, 'department'),
    [derivedBudgets]
  );
  const categoryStats = useMemo(
    () => aggregateByField(derivedBudgets, 'category'),
    [derivedBudgets]
  );

  const selectedBudget = useMemo(
    () => derivedBudgets.find((b) => b.id === selectedBudgetId) ?? null,
    [derivedBudgets, selectedBudgetId]
  );

  const existingDepartments = useMemo(
    () => Array.from(new Set(budgets.map((b) => b.department))),
    [budgets]
  );
  const existingCategories = useMemo(
    () => Array.from(new Set(budgets.map((b) => b.category))),
    [budgets]
  );

  // Theme handlers
  const handleToggleTheme = () => {
    setSettings((prev) => ({
      ...prev,
      theme: prev.theme === 'dark' ? 'light' : 'dark',
    }));
  };

  const handleSetTheme = (theme: ThemeMode) => {
    setSettings((prev) => ({ ...prev, theme }));
    notify(
      theme === 'dark' ? '다크 모드로 전환했습니다.' : '라이트 모드로 전환했습니다.',
      'info'
    );
  };

  // Budget CRUD
  const openNewBudgetModal = () => {
    setEditingBudget(null);
    setBudgetModalOpen(true);
  };

  const openEditBudgetModal = (budget: BudgetItem) => {
    setEditingBudget(budget);
    setBudgetModalOpen(true);
  };

  const handleSaveBudget = (data: {
    id?: string;
    name: string;
    department: string;
    category: string;
    amount: number;
    manager: string;
    memo: string;
  }) => {
    const now = new Date().toISOString();
    if (data.id) {
      setBudgets((prev) =>
        prev.map((b) =>
          b.id === data.id
            ? {
                ...b,
                name: data.name,
                department: data.department,
                category: data.category,
                amount: data.amount,
                manager: data.manager || undefined,
                memo: data.memo || undefined,
                updatedAt: now,
              }
            : b
        )
      );
      notify(`'${data.name}' 사업 정보를 수정했습니다.`);
    } else {
      const next: BudgetItem = {
        id: generateId('b'),
        name: data.name,
        department: data.department,
        category: data.category,
        amount: data.amount,
        manager: data.manager || undefined,
        memo: data.memo || undefined,
        createdAt: now,
        updatedAt: now,
      };
      setBudgets((prev) => [next, ...prev]);
      notify(`'${data.name}' 목적사업을 등록했습니다.`);
    }
  };

  const requestDeleteBudget = (budget: DerivedBudget) => {
    const linkedCount = vouchers.filter((v) => v.budgetId === budget.id).length;
    setConfirmState({
      title: '목적사업비 삭제',
      description:
        linkedCount > 0
          ? `'${budget.name}' 사업을 삭제하시겠습니까?\n연결된 품의·지출결의 ${linkedCount}건도 함께 삭제됩니다.`
          : `'${budget.name}' 사업을 삭제하시겠습니까?`,
      confirmLabel: '삭제',
      tone: 'danger',
      onConfirm: () => {
        setBudgets((prev) => prev.filter((b) => b.id !== budget.id));
        setVouchers((prev) => prev.filter((v) => v.budgetId !== budget.id));
        if (selectedBudgetId === budget.id) setSelectedBudgetId(null);
        notify(`'${budget.name}' 사업을 삭제했습니다.`);
      },
    });
  };

  // Voucher CRUD & Status transitions
  const openNewVoucherModal = (budgetId?: string) => {
    setEditingVoucher(null);
    setPresetBudgetId(budgetId);
    setVoucherModalOpen(true);
  };

  const openEditVoucherModal = (voucher: Voucher) => {
    setEditingVoucher(voucher);
    setPresetBudgetId(undefined);
    setVoucherModalOpen(true);
  };

  const handleSaveVoucher = (data: {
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
  }) => {
    const now = new Date().toISOString();
    if (data.id) {
      setVouchers((prev) =>
        prev.map((v) =>
          v.id === data.id
            ? {
                ...v,
                budgetId: data.budgetId,
                type: data.type,
                status: data.status,
                date: data.date,
                docNumber: data.docNumber,
                title: data.title,
                vendor: data.vendor,
                amount: data.amount,
                drafter: data.drafter,
                memo: data.memo || undefined,
                updatedAt: now,
              }
            : v
        )
      );
      notify(`'${data.title}' 내역을 수정했습니다.`);
    } else {
      const next: Voucher = {
        id: generateId('v'),
        budgetId: data.budgetId,
        type: data.type,
        status: data.status,
        date: data.date,
        docNumber: data.docNumber,
        title: data.title,
        vendor: data.vendor,
        amount: data.amount,
        drafter: data.drafter,
        memo: data.memo || undefined,
        createdAt: now,
        updatedAt: now,
      };
      setVouchers((prev) => [next, ...prev]);
      notify(`'${data.title}' (${data.status}) 내역을 등록했습니다.`);
    }
  };

  const handleCompleteVoucher = (voucherId: string) => {
    const target = vouchers.find((v) => v.id === voucherId);
    if (!target) return;
    const now = new Date().toISOString();
    setVouchers((prev) =>
      prev.map((v) =>
        v.id === voucherId
          ? { ...v, type: '지출결의', status: '지출완료', updatedAt: now }
          : v
      )
    );
    notify(`'${target.title}' 건을 지출완료 처리했습니다.`);
  };

  const handleCancelVoucher = (voucherId: string) => {
    const target = vouchers.find((v) => v.id === voucherId);
    if (!target) return;
    const now = new Date().toISOString();
    setVouchers((prev) =>
      prev.map((v) =>
        v.id === voucherId
          ? { ...v, status: '취소', updatedAt: now }
          : v
      )
    );
    notify(`'${target.title}' 건을 취소 처리하여 잔액에 복원했습니다.`, 'info');
  };

  const handleRestoreVoucher = (voucherId: string) => {
    const target = vouchers.find((v) => v.id === voucherId);
    if (!target) return;
    const now = new Date().toISOString();
    setVouchers((prev) =>
      prev.map((v) =>
        v.id === voucherId
          ? {
              ...v,
              type: '품의',
              status: '품의중',
              updatedAt: now,
            }
          : v
      )
    );
    notify(`'${target.title}' 건을 품의중 상태로 복원했습니다.`, 'info');
  };

  const requestDeleteVoucher = (voucher: Voucher) => {
    setConfirmState({
      title: '품의·지출결의 삭제',
      description: `'${voucher.title}' 내역을 영구 삭제하시겠습니까?\n삭제 시 해당 사업의 집행액과 잔액이 즉시 재계산됩니다.`,
      confirmLabel: '삭제',
      tone: 'danger',
      onConfirm: () => {
        setVouchers((prev) => prev.filter((v) => v.id !== voucher.id));
        notify(`'${voucher.title}' 내역을 삭제했습니다.`);
      },
    });
  };

  // Settings handlers
  const handleSaveSettings = (patch: Partial<AppSettings>) => {
    setSettings((prev) => ({ ...prev, ...patch }));
    notify('학교 기본 정보를 저장했습니다.');
  };

  const requestResetSample = () => {
    setConfirmState({
      title: '예시 데이터로 복원',
      description:
        '현재 저장된 모든 사업 및 품의·지출결의 내역이 기본 학교 예시 데이터로 대체됩니다. 계속하시겠습니까?',
      confirmLabel: '복원',
      tone: 'primary',
      onConfirm: () => {
        setBudgets(SEED_BUDGETS);
        setVouchers(SEED_VOUCHERS);
        setSettings((prev) => ({
          ...prev,
          schoolName: DEFAULT_SETTINGS.schoolName,
          fiscalYear: DEFAULT_SETTINGS.fiscalYear,
          seeded: true,
        }));
        setSelectedBudgetId(null);
        setDeptFilter('all');
        setVoucherStatusFilter('all');
        notify('기본 예시 데이터로 복원했습니다.');
      },
    });
  };

  const requestClearAll = () => {
    setConfirmState({
      title: '전체 데이터 삭제',
      description:
        '저장된 모든 목적사업과 품의·지출결의 내역을 완전히 삭제합니다.\n이 작업은 되돌릴 수 없습니다.',
      confirmLabel: '전체 삭제',
      tone: 'danger',
      onConfirm: () => {
        setBudgets([]);
        setVouchers([]);
        setSelectedBudgetId(null);
        setDeptFilter('all');
        setVoucherStatusFilter('all');
        notify('모든 데이터를 삭제했습니다.', 'info');
      },
    });
  };

  const handleTopPrimaryAction = () => {
    if (section === 'budgets') {
      openNewBudgetModal();
    } else if (budgets.length === 0) {
      openNewBudgetModal();
    } else {
      openNewVoucherModal();
    }
  };

  const topPrimaryLabel =
    section === 'budgets' || budgets.length === 0 ? '사업 등록' : '품의·지출 등록';

  return (
    <div className="min-h-screen flex bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100">
      <Sidebar
        active={section}
        onSelect={setSection}
        settings={settings}
        pendingCount={totals.pendingCount}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      <div className="flex-1 flex flex-col min-w-0">
        <TopBar
          section={section}
          schoolName={settings.schoolName}
          fiscalYear={settings.fiscalYear}
          theme={settings.theme}
          onToggleTheme={handleToggleTheme}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
          onPrimaryAction={handleTopPrimaryAction}
          primaryActionLabel={topPrimaryLabel}
        />

        <main className="flex-1 px-4 sm:px-6 lg:px-8 py-6 max-w-[1440px] w-full mx-auto">
          {section === 'overview' && (
            <OverviewView
              derivedBudgets={derivedBudgets}
              vouchers={vouchers}
              totals={totals}
              departmentStats={departmentStats}
              categoryStats={categoryStats}
              onNavigateBudgets={(dept) => {
                setDeptFilter(dept ?? 'all');
                setSection('budgets');
              }}
              onNavigateVouchers={(status) => {
                setVoucherStatusFilter(status ?? 'all');
                setSection('vouchers');
              }}
              onOpenBudgetDetail={(id) => setSelectedBudgetId(id)}
              onCompleteVoucher={handleCompleteVoucher}
              onOpenNewBudget={openNewBudgetModal}
              onOpenNewVoucher={() => openNewVoucherModal()}
            />
          )}

          {section === 'budgets' && (
            <BudgetsView
              derivedBudgets={derivedBudgets}
              departmentFilter={deptFilter}
              onChangeDepartmentFilter={setDeptFilter}
              schoolName={settings.schoolName}
              fiscalYear={settings.fiscalYear}
              onOpenNewBudget={openNewBudgetModal}
              onEditBudget={openEditBudgetModal}
              onDeleteBudget={requestDeleteBudget}
              onOpenBudgetDetail={(id) => setSelectedBudgetId(id)}
              onNotify={(msg) => notify(msg)}
            />
          )}

          {section === 'vouchers' && (
            <VouchersView
              vouchers={vouchers}
              derivedBudgets={derivedBudgets}
              statusFilter={voucherStatusFilter}
              onChangeStatusFilter={setVoucherStatusFilter}
              schoolName={settings.schoolName}
              fiscalYear={settings.fiscalYear}
              onOpenNewVoucher={openNewVoucherModal}
              onEditVoucher={openEditVoucherModal}
              onCompleteVoucher={handleCompleteVoucher}
              onCancelVoucher={handleCancelVoucher}
              onRestoreVoucher={handleRestoreVoucher}
              onDeleteVoucher={requestDeleteVoucher}
              onOpenBudgetDetail={(id) => setSelectedBudgetId(id)}
              onNotify={(msg) => notify(msg)}
            />
          )}

          {section === 'analytics' && (
            <AnalyticsView
              derivedBudgets={derivedBudgets}
              departmentStats={departmentStats}
              categoryStats={categoryStats}
              schoolName={settings.schoolName}
              fiscalYear={settings.fiscalYear}
              onOpenBudgetDetail={(id) => setSelectedBudgetId(id)}
              onNotify={(msg) => notify(msg)}
            />
          )}

          {section === 'settings' && (
            <SettingsView
              settings={settings}
              budgetCount={budgets.length}
              voucherCount={vouchers.length}
              onSaveSettings={handleSaveSettings}
              onSetTheme={handleSetTheme}
              onRequestResetSample={requestResetSample}
              onRequestClearAll={requestClearAll}
            />
          )}
        </main>
      </div>

      {/* Modals & Drawers */}
      <BudgetModal
        open={budgetModalOpen}
        editing={editingBudget}
        existingDepartments={existingDepartments}
        existingCategories={existingCategories}
        onClose={() => setBudgetModalOpen(false)}
        onSave={handleSaveBudget}
      />

      <VoucherModal
        open={voucherModalOpen}
        editing={editingVoucher}
        presetBudgetId={presetBudgetId}
        derivedBudgets={derivedBudgets}
        onClose={() => setVoucherModalOpen(false)}
        onSave={handleSaveVoucher}
      />

      <BudgetDetailDrawer
        budget={selectedBudget}
        vouchers={vouchers}
        onClose={() => setSelectedBudgetId(null)}
        onEditBudget={openEditBudgetModal}
        onDeleteBudget={requestDeleteBudget}
        onAddVoucherForBudget={(budgetId) => openNewVoucherModal(budgetId)}
        onEditVoucher={openEditVoucherModal}
        onCompleteVoucher={handleCompleteVoucher}
        onDeleteVoucher={requestDeleteVoucher}
      />

      <ConfirmModal
        state={confirmState}
        onCancel={() => setConfirmState(null)}
      />

      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
}
