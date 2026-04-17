"use client";

import { useEffect, useState } from "react";
import ExpenseForm from "@/components/expense-form";
import ExpenseList from "@/components/expense-list";
import IncomeForm from "@/components/income-form";
import PeriodForm from "@/components/period-form";
import SummaryCard from "@/components/summary-card";
import {
  buildBudgetSummary,
  createEmptyBudgetData,
  createExpense,
  filterExpensesByPeriod,
  mergeBudgetData,
  normalizeBudgetData,
  replaceExpense,
  type BudgetData,
  type BudgetPeriod,
  type Expense,
  type ExpenseCategory,
} from "@/lib/budget";

const CACHE_KEY = "budget-tracker-cache-v2";

type IncomeResponse = {
  income: number;
  updatedAt: string;
};

type ExpensesResponse = {
  expenses: Expense[];
  updatedAt: string;
};

type PeriodResponse = {
  period: BudgetPeriod;
  updatedAt: string;
};

function readBudgetCache(): BudgetData | null {
  if (typeof window === "undefined") {
    return null;
  }

  try {
    const raw = window.localStorage.getItem(CACHE_KEY);
    return raw ? normalizeBudgetData(JSON.parse(raw) as Partial<BudgetData>) : null;
  } catch {
    return null;
  }
}

function writeBudgetCache(data: BudgetData) {
  if (typeof window === "undefined") {
    return;
  }

  try {
    window.localStorage.setItem(CACHE_KEY, JSON.stringify(data));
  } catch {
    // Local cache is optional.
  }
}

function getNewestTimestamp(...values: string[]) {
  return values.sort((left, right) => {
    return new Date(right).getTime() - new Date(left).getTime();
  })[0];
}

function isServerDataNewer(serverUpdatedAt: string, localUpdatedAt: string) {
  return new Date(serverUpdatedAt).getTime() >= new Date(localUpdatedAt).getTime();
}

async function fetchServerBudget() {
  const [incomeResponse, expensesResponse, periodResponse] = await Promise.all([
    fetch("/api/income", { cache: "no-store" }),
    fetch("/api/expenses", { cache: "no-store" }),
    fetch("/api/period", { cache: "no-store" }),
  ]);

  if (!incomeResponse.ok || !expensesResponse.ok || !periodResponse.ok) {
    throw new Error("Budget fetch failed");
  }

  const incomePayload = (await incomeResponse.json()) as IncomeResponse;
  const expensesPayload = (await expensesResponse.json()) as ExpensesResponse;
  const periodPayload = (await periodResponse.json()) as PeriodResponse;

  return normalizeBudgetData({
    income: incomePayload.income,
    expenses: expensesPayload.expenses,
    period: periodPayload.period,
    updatedAt: getNewestTimestamp(
      incomePayload.updatedAt,
      expensesPayload.updatedAt,
      periodPayload.updatedAt,
    ),
  });
}

export default function BudgetApp() {
  const [data, setData] = useState<BudgetData>(() => createEmptyBudgetData());
  const [statusMessage, setStatusMessage] = useState("Загрузка...");
  const [isRefreshing, setIsRefreshing] = useState(true);
  const [isSavingIncome, setIsSavingIncome] = useState(false);
  const [isSavingExpense, setIsSavingExpense] = useState(false);
  const [isSavingPeriod, setIsSavingPeriod] = useState(false);
  const [editingExpenseId, setEditingExpenseId] = useState<string | null>(null);

  const summary = buildBudgetSummary(data, new Date());
  const visibleExpenses = filterExpensesByPeriod(data.expenses, data.period);

  useEffect(() => {
    let isCancelled = false;

    const refreshBudget = async () => {
      setIsRefreshing(true);
      const localBudget = readBudgetCache();

      try {
        const serverBudget = await fetchServerBudget();

        if (isCancelled) {
          return;
        }

        if (!localBudget) {
          setData(serverBudget);
          writeBudgetCache(serverBudget);
          setStatusMessage("Данные синхронизированы.");
        } else {
          const mergedBudget = mergeBudgetData(localBudget, serverBudget);
          setData(mergedBudget);
          writeBudgetCache(mergedBudget);
          setStatusMessage(
            isServerDataNewer(serverBudget.updatedAt, localBudget.updatedAt)
              ? "Данные обновлены."
              : "Показаны локальные данные.",
          );
        }
      } catch {
        if (isCancelled) {
          return;
        }

        if (localBudget) {
          setStatusMessage("Нет сети. Показаны локальные данные.");
        } else {
          setStatusMessage("Выберите период и укажите доход.");
        }
      } finally {
        if (!isCancelled) {
          setIsRefreshing(false);
        }
      }
    };

    const localBudget = readBudgetCache();

    if (localBudget) {
      setData(localBudget);
      setStatusMessage("Показаны локальные данные.");
    }

    void refreshBudget();

    const handleOnline = () => {
      setStatusMessage("Сеть восстановлена. Обновляю...");
      void refreshBudget();
    };

    window.addEventListener("online", handleOnline);

    return () => {
      isCancelled = true;
      window.removeEventListener("online", handleOnline);
    };
  }, []);

  const handlePeriodSave = async (period: BudgetPeriod) => {
    const optimisticData = normalizeBudgetData({
      ...data,
      period,
      updatedAt: new Date().toISOString(),
    });

    setData(optimisticData);
    writeBudgetCache(optimisticData);
    setStatusMessage("Период сохранен.");
    setIsSavingPeriod(true);

    try {
      const response = await fetch("/api/period", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(period),
      });

      if (!response.ok) {
        throw new Error("Period save failed");
      }

      const payload = (await response.json()) as PeriodResponse;

      setData((current) => {
        const syncedData = normalizeBudgetData({
          ...current,
          period: payload.period,
          updatedAt: payload.updatedAt,
        });

        writeBudgetCache(syncedData);
        return syncedData;
      });
      setStatusMessage("Период синхронизирован.");
    } catch {
      setStatusMessage("Период сохранен локально.");
    } finally {
      setIsSavingPeriod(false);
    }
  };

  const handleIncomeSave = async (amount: number) => {
    const optimisticData = normalizeBudgetData({
      ...data,
      income: amount,
      updatedAt: new Date().toISOString(),
    });

    setData(optimisticData);
    writeBudgetCache(optimisticData);
    setStatusMessage("Доход сохранен.");
    setIsSavingIncome(true);

    try {
      const response = await fetch("/api/income", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ income: amount }),
      });

      if (!response.ok) {
        throw new Error("Income save failed");
      }

      const payload = (await response.json()) as IncomeResponse;

      setData((current) => {
        const syncedData = normalizeBudgetData({
          ...current,
          income: payload.income,
          updatedAt: payload.updatedAt,
        });

        writeBudgetCache(syncedData);
        return syncedData;
      });
      setStatusMessage("Доход синхронизирован.");
    } catch {
      setStatusMessage("Доход сохранен локально.");
    } finally {
      setIsSavingIncome(false);
    }
  };

  const handleExpenseAdd = async (
    amount: number,
    category: ExpenseCategory,
  ) => {
    const expense = createExpense(amount, category);
    const optimisticData = normalizeBudgetData({
      ...data,
      expenses: [expense, ...data.expenses],
      updatedAt: expense.createdAt,
    });

    setData(optimisticData);
    writeBudgetCache(optimisticData);
    setStatusMessage("Расход добавлен.");
    setIsSavingExpense(true);

    try {
      const response = await fetch("/api/expenses", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(expense),
      });

      if (!response.ok) {
        throw new Error("Expense save failed");
      }

      const payload = (await response.json()) as ExpensesResponse;

      setData((current) => {
        const serverBudget = normalizeBudgetData({
          income: current.income,
          expenses: payload.expenses,
          period: current.period,
          updatedAt: payload.updatedAt,
        });
        const syncedData = mergeBudgetData(current, serverBudget);

        writeBudgetCache(syncedData);
        return syncedData;
      });
      setStatusMessage("Расход синхронизирован.");
    } catch {
      setStatusMessage("Расход сохранен локально.");
    } finally {
      setIsSavingExpense(false);
    }
  };

  const handleExpenseUpdate = async (
    expenseId: string,
    amount: number,
    category: ExpenseCategory,
  ) => {
    const optimisticData = normalizeBudgetData({
      ...data,
      expenses: replaceExpense(data.expenses, expenseId, { amount, category }),
      updatedAt: new Date().toISOString(),
    });

    setData(optimisticData);
    writeBudgetCache(optimisticData);
    setStatusMessage("Расход изменен.");
    setEditingExpenseId(expenseId);

    try {
      const response = await fetch("/api/expenses", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          id: expenseId,
          amount,
          category,
        }),
      });

      if (!response.ok) {
        throw new Error("Expense update failed");
      }

      const payload = (await response.json()) as ExpensesResponse;

      setData((current) => {
        const serverBudget = normalizeBudgetData({
          income: current.income,
          expenses: payload.expenses,
          period: current.period,
          updatedAt: payload.updatedAt,
        });
        const syncedData = mergeBudgetData(current, serverBudget);

        writeBudgetCache(syncedData);
        return syncedData;
      });
      setStatusMessage("Изменения сохранены.");
    } catch {
      setStatusMessage("Изменения сохранены локально.");
    } finally {
      setEditingExpenseId(null);
    }
  };

  return (
    <div className="space-y-3">
      <SummaryCard
        summary={summary}
        period={data.period}
        statusMessage={statusMessage}
        isRefreshing={isRefreshing}
      />

      <PeriodForm
        currentPeriod={data.period}
        isSaving={isSavingPeriod}
        onSave={handlePeriodSave}
      />

      <IncomeForm
        currentIncome={data.income}
        isSaving={isSavingIncome}
        onSave={handleIncomeSave}
      />

      <ExpenseForm isSaving={isSavingExpense} onAdd={handleExpenseAdd} />

      <ExpenseList
        expenses={visibleExpenses}
        editingExpenseId={editingExpenseId}
        onUpdate={handleExpenseUpdate}
      />
    </div>
  );
}
