import { useEffect, useState } from 'react';
import { Moon, RotateCcw, Sun, Trash2 } from 'lucide-react';
import type { AppSettings, ThemeMode } from '../types';

interface SettingsViewProps {
  settings: AppSettings;
  budgetCount: number;
  voucherCount: number;
  onSaveSettings: (patch: Partial<AppSettings>) => void;
  onSetTheme: (theme: ThemeMode) => void;
  onRequestResetSample: () => void;
  onRequestClearAll: () => void;
}

export function SettingsView({
  settings,
  budgetCount,
  voucherCount,
  onSaveSettings,
  onSetTheme,
  onRequestResetSample,
  onRequestClearAll,
}: SettingsViewProps) {
  const [schoolName, setSchoolName] = useState(settings.schoolName);
  const [fiscalYear, setFiscalYear] = useState(String(settings.fiscalYear));
  const [error, setError] = useState('');

  useEffect(() => {
    setSchoolName(settings.schoolName);
    setFiscalYear(String(settings.fiscalYear));
  }, [settings.schoolName, settings.fiscalYear]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const yr = Number(fiscalYear);
    if (!schoolName.trim()) {
      setError('학교명을 입력해 주세요.');
      return;
    }
    if (!Number.isInteger(yr) || yr < 2000 || yr > 2100) {
      setError('올바른 회계연도(2000~2100)를 입력해 주세요.');
      return;
    }
    setError('');
    onSaveSettings({ schoolName: schoolName.trim(), fiscalYear: yr });
  };

  return (
    <div className="max-w-3xl space-y-6">
      {/* Basic School Info */}
      <section className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800">
          <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
            기본 정보
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            상단 헤더와 CSV 파일명에 표시되는 학교명 및 회계연도입니다.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="settings-school"
                className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5"
              >
                학교명
              </label>
              <input
                id="settings-school"
                type="text"
                value={schoolName}
                onChange={(e) => setSchoolName(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
            </div>
            <div>
              <label
                htmlFor="settings-year"
                className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5"
              >
                회계연도
              </label>
              <input
                id="settings-year"
                type="number"
                min={2000}
                max={2100}
                value={fiscalYear}
                onChange={(e) => setFiscalYear(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm font-mono tabular-nums text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
            </div>
          </div>

          {error && (
            <div className="text-xs font-medium text-red-600 dark:text-red-400">
              {error}
            </div>
          )}

          <div className="flex justify-end">
            <button
              type="submit"
              className="px-4 py-2 rounded-lg bg-blue-700 hover:bg-blue-800 dark:bg-blue-600 dark:hover:bg-blue-500 text-white text-sm font-medium transition-colors"
            >
              저장
            </button>
          </div>
        </form>
      </section>

      {/* Theme Mode */}
      <section className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800">
          <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
            화면 테마
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            업무 환경에 맞게 라이트 또는 다크 테마를 선택할 수 있습니다.
          </p>
        </div>

        <div className="p-6 grid grid-cols-1 sm:grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => onSetTheme('light')}
            className={`flex items-center gap-3 p-4 rounded-lg border text-left transition-colors ${
              settings.theme === 'light'
                ? 'border-blue-600 bg-blue-50/70 dark:bg-blue-950/40'
                : 'border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800'
            }`}
          >
            <Sun
              className={`w-5 h-5 shrink-0 ${
                settings.theme === 'light' ? 'text-blue-700' : 'text-slate-400'
              }`}
            />
            <div>
              <div className="text-sm font-medium text-slate-900 dark:text-slate-100">
                라이트 모드
              </div>
              <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                밝은 주간 행정 업무 환경
              </div>
            </div>
          </button>

          <button
            type="button"
            onClick={() => onSetTheme('dark')}
            className={`flex items-center gap-3 p-4 rounded-lg border text-left transition-colors ${
              settings.theme === 'dark'
                ? 'border-blue-500 bg-blue-950/50'
                : 'border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800'
            }`}
          >
            <Moon
              className={`w-5 h-5 shrink-0 ${
                settings.theme === 'dark' ? 'text-blue-400' : 'text-slate-400'
              }`}
            />
            <div>
              <div className="text-sm font-medium text-slate-900 dark:text-slate-100">
                다크 모드
              </div>
              <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                눈의 피로를 줄이는 어두운 화면
              </div>
            </div>
          </button>
        </div>
      </section>

      {/* Local Data Management */}
      <section className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800">
          <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
            브라우저 저장 데이터 관리
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            현재 목적사업{' '}
            <span className="font-mono tabular-nums font-medium text-slate-700 dark:text-slate-300">
              {budgetCount}건
            </span>
            , 품의·지출결의{' '}
            <span className="font-mono tabular-nums font-medium text-slate-700 dark:text-slate-300">
              {voucherCount}건
            </span>
            이 이 브라우저에 저장되어 있습니다.
          </p>
        </div>

        <div className="divide-y divide-slate-100 dark:divide-slate-800">
          <div className="px-6 py-4 flex flex-wrap items-center justify-between gap-4">
            <div>
              <div className="text-sm font-medium text-slate-900 dark:text-slate-100">
                예시 데이터로 다시 초기화
              </div>
              <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                현재 저장된 데이터를 기본 학교 예시 데이터(8개 사업, 25건 결의)로 덮어씁니다.
              </div>
            </div>
            <button
              type="button"
              onClick={onRequestResetSample}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors whitespace-nowrap"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              예시 데이터 복원
            </button>
          </div>

          <div className="px-6 py-4 flex flex-wrap items-center justify-between gap-4">
            <div>
              <div className="text-sm font-medium text-red-700 dark:text-red-400">
                전체 데이터 비우기
              </div>
              <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                모든 목적사업 및 품의·지출결의 내역을 삭제하여 빈 상태로 시작합니다.
              </div>
            </div>
            <button
              type="button"
              onClick={onRequestClearAll}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-red-200 dark:border-red-900 bg-red-50 dark:bg-red-950/40 text-xs font-medium text-red-700 dark:text-red-300 hover:bg-red-100 dark:hover:bg-red-900/60 transition-colors whitespace-nowrap"
            >
              <Trash2 className="w-3.5 h-3.5" />
              전체 삭제
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
