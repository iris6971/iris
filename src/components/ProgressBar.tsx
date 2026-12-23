interface ProgressBarProps {
  total: number;
  executed: number;
  pending: number;
  height?: 'sm' | 'md';
  showLegend?: boolean;
}

export function ProgressBar({
  total,
  executed,
  pending,
  height = 'sm',
  showLegend = false,
}: ProgressBarProps) {
  const safeTotal = total > 0 ? total : 1;
  const isOver = executed + pending > total && total > 0;
  const executedPct = Math.min(100, Math.max(0, (executed / safeTotal) * 100));
  const pendingPct = Math.min(
    Math.max(0, 100 - executedPct),
    Math.max(0, (pending / safeTotal) * 100)
  );
  const hClass = height === 'md' ? 'h-2.5' : 'h-1.5';

  return (
    <div className="w-full">
      <div
        className={`w-full ${hClass} rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden flex`}
        role="progressbar"
        aria-valuenow={Math.round(Math.min(100, (executed / safeTotal) * 100))}
        aria-valuemin={0}
        aria-valuemax={100}
      >
        {executedPct > 0 && (
          <div
            className={`h-full transition-all duration-200 ${
              isOver && executed > total
                ? 'bg-red-600 dark:bg-red-500'
                : 'bg-blue-700 dark:bg-blue-500'
            }`}
            style={{ width: `${executedPct}%` }}
          />
        )}
        {pendingPct > 0 && (
          <div
            className={`h-full transition-all duration-200 ${
              isOver
                ? 'bg-red-400 dark:bg-red-400/90'
                : 'bg-amber-500 dark:bg-amber-400'
            }`}
            style={{ width: `${pendingPct}%` }}
          />
        )}
      </div>
      {showLegend && (
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 mt-2 text-xs text-slate-500 dark:text-slate-400">
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-1.5 rounded-sm bg-blue-700 dark:bg-blue-500" />
            지출완료
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-1.5 rounded-sm bg-amber-500 dark:bg-amber-400" />
            품의중(원인행위)
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-1.5 rounded-sm bg-slate-200 dark:bg-slate-700" />
            집행 가능 잔액
          </span>
          {isOver && (
            <span className="text-red-600 dark:text-red-400 font-medium">
              예산 초과 경고
            </span>
          )}
        </div>
      )}
    </div>
  );
}
