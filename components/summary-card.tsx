import {
  formatAmount,
  formatPeriod,
  type BudgetPeriod,
  type BudgetSummary,
} from "@/lib/budget";

type SummaryCardProps = {
  summary: BudgetSummary;
  period: BudgetPeriod;
  statusMessage: string;
  isRefreshing: boolean;
};

function Metric({
  label,
  value,
  hint,
  tone = "default",
}: {
  label: string;
  value: string;
  hint?: string;
  tone?: "default" | "danger";
}) {
  const toneClass =
    tone === "danger"
      ? "border-rose-500/25 bg-rose-950/50 text-rose-200"
      : "border-[color:var(--color-line)] bg-[color:var(--color-surface)] text-[color:var(--color-ink)]";

  return (
    <div className={`metric-card rounded-2xl border p-4 ${toneClass}`}>
      <p className="text-xs font-medium uppercase tracking-[0.12em] text-[color:var(--color-muted)]">
        {label}
      </p>
      <p className="mt-2 text-xl font-semibold tracking-tight">
        {value}
      </p>
      {hint ? (
        <p className="mt-1 text-xs font-medium text-current/80">{hint}</p>
      ) : null}
    </div>
  );
}

export default function SummaryCard({
  summary,
  period,
  statusMessage,
  isRefreshing,
}: SummaryCardProps) {
  const isBalanceNegative = summary.remainingBalance < 0;
  const isLimitExceeded = summary.isOverDailyLimit || isBalanceNegative;

  return (
    <section className="panel panel-bloom p-5">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Бюджет</h1>
          <p className="mt-1 text-sm text-[color:var(--color-muted)]">
            {formatPeriod(period)}
          </p>
        </div>
        <p className="text-xs font-medium text-[color:var(--color-muted)]">
          {isRefreshing ? "Обновление..." : statusMessage}
        </p>
      </div>

      <div className="mt-6">
        <p className="text-sm text-[color:var(--color-muted)]">Остаток</p>
        <p
          className={`mt-2 text-4xl font-semibold tracking-tight ${
            isBalanceNegative ? "text-rose-300" : "text-[color:var(--color-ink)]"
          }`}
        >
          {formatAmount(summary.remainingBalance)}
        </p>
      </div>

      <div className="mt-6 grid grid-cols-2 gap-3">
        <Metric
          label="Лимит в день"
          value={summary.periodIsSet ? formatAmount(summary.dailyLimit) : "—"}
          hint={summary.periodIsSet ? `Сегодня: ${formatAmount(summary.todaySpent)}` : undefined}
          tone={isLimitExceeded ? "danger" : "default"}
        />
        <Metric
          label="Осталось дней"
          value={summary.periodIsSet ? String(summary.daysLeftInPeriod) : "—"}
        />
        <Metric label="Доход" value={formatAmount(summary.totalIncome)} />
        <Metric label="Расход" value={formatAmount(summary.totalSpent)} />
      </div>

      {isLimitExceeded ? (
        <p className="mt-4 text-sm font-medium text-rose-300">
          {isBalanceNegative
            ? "Вы вышли за бюджет."
            : "Сегодня вы превысили дневной лимит."}
        </p>
      ) : null}
    </section>
  );
}
