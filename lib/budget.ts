export const expenseCategories = [
  "food",
  "transport",
  "entertainment",
  "other",
] as const;

export type ExpenseCategory = (typeof expenseCategories)[number];

export type Expense = {
  id: string;
  amount: number;
  category: ExpenseCategory;
  createdAt: string;
};

export type BudgetPeriod = {
  startDate: string;
  endDate: string;
};

export type BudgetData = {
  income: number;
  expenses: Expense[];
  period: BudgetPeriod;
  updatedAt: string;
};

export type BudgetSummary = {
  totalIncome: number;
  totalSpent: number;
  remainingBalance: number;
  daysLeftInPeriod: number;
  dailyLimit: number;
  todaySpent: number;
  periodIsSet: boolean;
  isOverDailyLimit: boolean;
};

const DAY_IN_MS = 24 * 60 * 60 * 1000;

export const categoryLabels: Record<ExpenseCategory, string> = {
  food: "Еда",
  transport: "Транспорт",
  entertainment: "Развлечения",
  other: "Другое",
};

export function roundMoney(value: number) {
  return Math.round(value * 100) / 100;
}

export function isExpenseCategory(value: string): value is ExpenseCategory {
  return expenseCategories.includes(value as ExpenseCategory);
}

function normalizeDateInput(value: unknown) {
  if (typeof value !== "string") {
    return "";
  }

  const normalized = value.trim().slice(0, 10);

  if (!/^\d{4}-\d{2}-\d{2}$/.test(normalized)) {
    return "";
  }

  const date = new Date(`${normalized}T00:00:00`);
  return Number.isNaN(date.getTime()) ? "" : normalized;
}

function startOfDay(date: Date) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

function endOfDay(date: Date) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate(), 23, 59, 59, 999);
}

function getPeriodStart(value: string) {
  return new Date(`${value}T00:00:00`);
}

function getPeriodEnd(value: string) {
  return new Date(`${value}T23:59:59.999`);
}

function diffDaysInclusive(start: Date, end: Date) {
  const normalizedStart = startOfDay(start);
  const normalizedEnd = startOfDay(end);

  return Math.floor((normalizedEnd.getTime() - normalizedStart.getTime()) / DAY_IN_MS) + 1;
}

function normalizeExpense(input: Partial<Expense>): Expense | null {
  const amount = Number(input.amount);
  const category = String(input.category ?? "");

  if (!Number.isFinite(amount) || amount <= 0 || !isExpenseCategory(category)) {
    return null;
  }

  const createdAt =
    typeof input.createdAt === "string" && !Number.isNaN(Date.parse(input.createdAt))
      ? input.createdAt
      : new Date().toISOString();

  return {
    id:
      typeof input.id === "string" && input.id.length > 0
        ? input.id
        : crypto.randomUUID(),
    amount: roundMoney(amount),
    category,
    createdAt,
  };
}

export function normalizeBudgetPeriod(
  input?: Partial<BudgetPeriod> | null,
): BudgetPeriod {
  const startDate = normalizeDateInput(input?.startDate);
  const endDate = normalizeDateInput(input?.endDate);

  if (!startDate || !endDate) {
    return {
      startDate: "",
      endDate: "",
    };
  }

  if (startDate <= endDate) {
    return { startDate, endDate };
  }

  return {
    startDate: endDate,
    endDate: startDate,
  };
}

export function hasSelectedPeriod(period: BudgetPeriod) {
  return Boolean(period.startDate && period.endDate);
}

export function getPeriodRange(period: BudgetPeriod) {
  if (!hasSelectedPeriod(period)) {
    return null;
  }

  const start = getPeriodStart(period.startDate);
  const end = getPeriodEnd(period.endDate);

  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime()) || start > end) {
    return null;
  }

  return { start, end };
}

export function formatPeriod(period: BudgetPeriod) {
  const range = getPeriodRange(period);

  if (!range) {
    return "Период не выбран";
  }

  const formatter = new Intl.DateTimeFormat("ru-RU", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });

  return `${formatter.format(range.start)} - ${formatter.format(range.end)}`;
}

export function sortExpenses(expenses: Expense[]) {
  return [...expenses].sort((left, right) => {
    return new Date(right.createdAt).getTime() - new Date(left.createdAt).getTime();
  });
}

export function filterExpensesByPeriod(
  expenses: Expense[],
  period: BudgetPeriod,
) {
  const range = getPeriodRange(period);

  if (!range) {
    return sortExpenses(expenses);
  }

  return sortExpenses(
    expenses.filter((expense) => {
      const createdAt = new Date(expense.createdAt).getTime();

      return createdAt >= range.start.getTime() && createdAt <= range.end.getTime();
    }),
  );
}

export function mergeExpenses(...expenseLists: Expense[][]) {
  const merged = new Map<string, Expense>();

  for (const expense of expenseLists.flat()) {
    const existing = merged.get(expense.id);

    if (
      !existing ||
      new Date(expense.createdAt).getTime() >=
        new Date(existing.createdAt).getTime()
    ) {
      merged.set(expense.id, expense);
    }
  }

  return sortExpenses([...merged.values()]);
}

export function replaceExpense(
  expenses: Expense[],
  expenseId: string,
  updates: Partial<Pick<Expense, "amount" | "category">>,
) {
  return sortExpenses(
    expenses.map((expense) =>
      expense.id === expenseId
        ? {
            ...expense,
            amount:
              typeof updates.amount === "number"
                ? roundMoney(updates.amount)
                : expense.amount,
            category: updates.category ?? expense.category,
          }
        : expense,
    ),
  );
}

export function createEmptyBudgetData(): BudgetData {
  return {
    income: 0,
    expenses: [],
    period: {
      startDate: "",
      endDate: "",
    },
    updatedAt: new Date(0).toISOString(),
  };
}

export function createExpense(amount: number, category: ExpenseCategory): Expense {
  return {
    id: crypto.randomUUID(),
    amount: roundMoney(amount),
    category,
    createdAt: new Date().toISOString(),
  };
}

export function normalizeBudgetData(
  input?: Partial<BudgetData> | null,
): BudgetData {
  if (!input) {
    return createEmptyBudgetData();
  }

  const income = Number(input.income);
  const expenses = Array.isArray(input.expenses)
    ? input.expenses
        .map((expense) => normalizeExpense(expense))
        .filter((expense): expense is Expense => expense !== null)
    : [];

  const updatedAt =
    typeof input.updatedAt === "string" && !Number.isNaN(Date.parse(input.updatedAt))
      ? input.updatedAt
      : new Date().toISOString();

  return {
    income: Number.isFinite(income) && income >= 0 ? roundMoney(income) : 0,
    expenses: sortExpenses(expenses),
    period: normalizeBudgetPeriod(input.period),
    updatedAt,
  };
}

export function mergeBudgetData(localBudget: BudgetData, serverBudget: BudgetData) {
  const localUpdatedAt = new Date(localBudget.updatedAt).getTime();
  const serverUpdatedAt = new Date(serverBudget.updatedAt).getTime();
  const latestBudget = localUpdatedAt >= serverUpdatedAt ? localBudget : serverBudget;

  return normalizeBudgetData({
    income: latestBudget.income,
    expenses: mergeExpenses(localBudget.expenses, serverBudget.expenses),
    period: latestBudget.period,
    updatedAt: latestBudget.updatedAt,
  });
}

export function getDaysLeftInPeriod(period: BudgetPeriod, now = new Date()) {
  const range = getPeriodRange(period);

  if (!range) {
    return 0;
  }

  const today = startOfDay(now);

  if (today.getTime() > range.end.getTime()) {
    return 0;
  }

  const effectiveStart =
    today.getTime() < range.start.getTime() ? range.start : today;

  return diffDaysInclusive(effectiveStart, range.end);
}

export function getTodaySpent(
  expenses: Expense[],
  period: BudgetPeriod,
  now = new Date(),
) {
  const range = getPeriodRange(period);

  if (!range) {
    return 0;
  }

  const todayStart = startOfDay(now);
  const todayEnd = endOfDay(now);

  if (todayEnd.getTime() < range.start.getTime() || todayStart.getTime() > range.end.getTime()) {
    return 0;
  }

  return roundMoney(
    expenses.reduce((sum, expense) => {
      const createdAt = new Date(expense.createdAt).getTime();

      if (createdAt >= todayStart.getTime() && createdAt <= todayEnd.getTime()) {
        return sum + expense.amount;
      }

      return sum;
    }, 0),
  );
}

export function buildBudgetSummary(
  budget: Pick<BudgetData, "income" | "expenses" | "period">,
  now = new Date(),
): BudgetSummary {
  const visibleExpenses = filterExpensesByPeriod(budget.expenses, budget.period);
  const totalIncome = roundMoney(budget.income);
  const totalSpent = roundMoney(
    visibleExpenses.reduce((sum, expense) => sum + expense.amount, 0),
  );
  const remainingBalance = roundMoney(totalIncome - totalSpent);
  const periodIsSet = hasSelectedPeriod(budget.period);
  const daysLeftInPeriod = getDaysLeftInPeriod(budget.period, now);
  const dailyLimit =
    periodIsSet && daysLeftInPeriod > 0
      ? roundMoney(remainingBalance / daysLeftInPeriod)
      : 0;
  const todaySpent = getTodaySpent(visibleExpenses, budget.period, now);
  const isOverDailyLimit =
    periodIsSet && todaySpent > Math.max(dailyLimit, 0);

  return {
    totalIncome,
    totalSpent,
    remainingBalance,
    daysLeftInPeriod,
    dailyLimit,
    todaySpent,
    periodIsSet,
    isOverDailyLimit,
  };
}

export function formatAmount(value: number) {
  return new Intl.NumberFormat("ru-RU", {
    maximumFractionDigits: 2,
  }).format(value);
}

export function formatExpenseDate(value: string) {
  const date = new Date(value);

  return new Intl.DateTimeFormat("ru-RU", {
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}
