import "server-only";
import { promises as fs } from "node:fs";
import path from "node:path";
import {
  createEmptyBudgetData,
  normalizeBudgetData,
  normalizeBudgetPeriod,
  roundMoney,
  sortExpenses,
  type BudgetData,
  type BudgetPeriod,
  type Expense,
  type ExpenseCategory,
} from "@/lib/budget";

type AddExpenseInput = {
  id?: string;
  amount: number;
  category: ExpenseCategory;
  createdAt?: string;
};

type UpdateExpenseInput = {
  id: string;
  amount: number;
  category: ExpenseCategory;
};

function getStorageFilePath() {
  if (process.env.VERCEL) {
    return path.join("/tmp", "budget-tracker.json");
  }

  return path.join(process.cwd(), "data", "budget.json");
}

async function ensureStorageFile() {
  const filePath = getStorageFilePath();
  await fs.mkdir(path.dirname(filePath), { recursive: true });

  try {
    await fs.access(filePath);
  } catch {
    await fs.writeFile(
      filePath,
      JSON.stringify(createEmptyBudgetData(), null, 2),
      "utf8",
    );
  }

  return filePath;
}

async function writeBudgetData(budget: BudgetData) {
  const filePath = await ensureStorageFile();
  const nextBudget = normalizeBudgetData({
    ...budget,
    updatedAt: budget.updatedAt || new Date().toISOString(),
  });

  await fs.writeFile(filePath, JSON.stringify(nextBudget, null, 2), "utf8");
  return nextBudget;
}

export async function readBudgetData() {
  const filePath = await ensureStorageFile();

  try {
    const raw = await fs.readFile(filePath, "utf8");
    return normalizeBudgetData(JSON.parse(raw) as Partial<BudgetData>);
  } catch {
    const fallback = createEmptyBudgetData();
    await writeBudgetData(fallback);
    return fallback;
  }
}

export async function setIncome(income: number) {
  const current = await readBudgetData();

  return writeBudgetData({
    ...current,
    income: roundMoney(income),
    updatedAt: new Date().toISOString(),
  });
}

export async function setPeriod(period: BudgetPeriod) {
  const current = await readBudgetData();

  return writeBudgetData({
    ...current,
    period: normalizeBudgetPeriod(period),
    updatedAt: new Date().toISOString(),
  });
}

export async function addExpense(input: AddExpenseInput) {
  const current = await readBudgetData();

  if (input.id && current.expenses.some((expense) => expense.id === input.id)) {
    return current;
  }

  const expense: Expense = {
    id: input.id ?? crypto.randomUUID(),
    amount: roundMoney(input.amount),
    category: input.category,
    createdAt:
      input.createdAt && !Number.isNaN(Date.parse(input.createdAt))
        ? input.createdAt
        : new Date().toISOString(),
  };

  return writeBudgetData({
    ...current,
    expenses: sortExpenses([expense, ...current.expenses]),
    updatedAt: new Date().toISOString(),
  });
}

export async function updateExpense(input: UpdateExpenseInput) {
  const current = await readBudgetData();
  const expenseExists = current.expenses.some((expense) => expense.id === input.id);

  if (!expenseExists) {
    return null;
  }

  return writeBudgetData({
    ...current,
    expenses: sortExpenses(
      current.expenses.map((expense) =>
        expense.id === input.id
          ? {
              ...expense,
              amount: roundMoney(input.amount),
              category: input.category,
            }
          : expense,
      ),
    ),
    updatedAt: new Date().toISOString(),
  });
}
