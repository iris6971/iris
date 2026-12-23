import { Menu, Moon, Plus, Sun } from 'lucide-react';
import type { NavSection, ThemeMode } from '../types';

interface TopBarProps {
  section: NavSection;
  schoolName: string;
  fiscalYear: number;
  theme: ThemeMode;
  onToggleTheme: () => void;
  onOpenMobileMenu: () => void;
  onPrimaryAction: () => void;
  primaryActionLabel: string;
}

const SECTION_META: Record<NavSection, { title: string; parent: string }> = {
  overview: { parent: '예산운영', title: '대시보드 개요' },
  budgets: { parent: '예산운영', title: '사업별 예산 관리' },
  vouchers: { parent: '예산운영', title: '품의·지출결의 내역' },
  analytics: { parent: '예산운영', title: '부서·비목 분석' },
  settings: { parent: '시스템', title: '환경 설정' },
};

export function TopBar({
  section,
  schoolName,
  fiscalYear,
  theme,
  onToggleTheme,
  onOpenMobileMenu,
  onPrimaryAction,
  primaryActionLabel,
}: TopBarProps) {
  const meta = SECTION_META[section];

  return (
    <header className="sticky top-0 z-30 h-16 bg-white/95 dark:bg-slate-900/95 backdrop-blur border-b border-slate-200 dark:border-slate-800 px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
      <div className="flex items-center gap-3 min-w-0">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          aria-label="메뉴 열기"
          className="lg:hidden p-2 -ml-2 rounded-lg text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 transition-colors shrink-0"
        >
          <Menu className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-2 text-sm min-w-0">
          <span className="hidden sm:inline text-slate-400 dark:text-slate-500 whitespace-nowrap shrink-0">
            {schoolName} {fiscalYear}
          </span>
          <span className="hidden sm:inline text-slate-300 dark:text-slate-700" aria-hidden="true">
            /
          </span>
          <span className="hidden md:inline text-slate-500 dark:text-slate-400 whitespace-nowrap shrink-0">
            {meta.parent}
          </span>
          <span className="hidden md:inline text-slate-300 dark:text-slate-700" aria-hidden="true">
            /
          </span>
          <h1 className="font-semibold text-slate-900 dark:text-slate-100 truncate">
            {meta.title}
          </h1>
        </div>
      </div>

      <div className="flex items-center gap-2.5 shrink-0">
        <button
          type="button"
          onClick={onToggleTheme}
          aria-label={theme === 'dark' ? '라이트 모드로 전환' : '다크 모드로 전환'}
          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700/80 transition-colors whitespace-nowrap shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
        >
          {theme === 'dark' ? (
            <>
              <Sun className="w-3.5 h-3.5 text-amber-400 shrink-0" />
              <span className="hidden sm:inline">라이트 모드</span>
            </>
          ) : (
            <>
              <Moon className="w-3.5 h-3.5 text-slate-500 shrink-0" />
              <span className="hidden sm:inline">다크 모드</span>
            </>
          )}
        </button>

        <button
          type="button"
          onClick={onPrimaryAction}
          className="inline-flex items-center gap-1.5 px-3.5 sm:px-4 py-2 rounded-lg bg-blue-700 hover:bg-blue-800 dark:bg-blue-600 dark:hover:bg-blue-500 text-white text-xs sm:text-sm font-medium transition-colors whitespace-nowrap shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-slate-900"
        >
          <Plus className="w-4 h-4 shrink-0" />
          <span>{primaryActionLabel}</span>
        </button>
      </div>
    </header>
  );
}
