"use client";

import type { FormEvent } from "react";
import { useEffect, useState } from "react";
import {
  categoryLabels,
  expenseCategories,
  formatAmount,
  formatExpenseDate,
  type ExpenseCategory,
  type Expense,
} from "@/lib/budget";

type ExpenseListProps = {
  expenses: Expense[];
  editingExpenseId: string | null;
  onUpdate: (
    expenseId: string,
    amount: number,
    category: ExpenseCategory,
  ) => Promise<void> | void;
};

export default function ExpenseList({
  expenses,
  editingExpenseId,
  onUpdate,
}: ExpenseListProps) {
  const [activeExpenseId, setActiveExpenseId] = useState<string | null>(null);
  const [amount, setAmount] = useState("");
  const [category, setCategory] = useState<ExpenseCategory>("food");

  useEffect(() => {
    if (!activeExpenseId) {
      return;
    }

    const expense = expenses.find((item) => item.id === activeExpenseId);

    if (!expense) {
      setActiveExpenseId(null);
      return;
    }

    setAmount(expense.amount.toString());
    setCategory(expense.category);
  }, [activeExpenseId, expenses]);

  const startEditing = (expense: Expense) => {
    setActiveExpenseId(expense.id);
    setAmount(expense.amount.toString());
    setCategory(expense.category);
  };

  const cancelEditing = () => {
    setActiveExpenseId(null);
    setAmount("");
    setCategory("food");
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!activeExpenseId) {
      return;
    }

    const parsedAmount = Number(amount);

    if (!Number.isFinite(parsedAmount) || parsedAmount <= 0) {
      return;
    }

    await onUpdate(activeExpenseId, parsedAmount, category);
    cancelEditing();
  };

  return (
    <section className="panel panel-bloom p-5">
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-lg font-semibold tracking-tight">Расходы</h2>
        <span className="text-sm text-[color:var(--color-muted)]">{expenses.length}</span>
      </div>

      {expenses.length === 0 ? (
        <div className="mt-4 rounded-2xl border border-dashed border-[color:var(--color-line)] p-4 text-sm text-[color:var(--color-muted)]">
          Пока нет расходов.
        </div>
      ) : (
        <ul className="mt-4 space-y-2">
          {expenses.map((expense) => (
            <li
              key={expense.id}
              className="rounded-2xl border border-[color:var(--color-line)] bg-[color:var(--color-surface)] px-4 py-3"
            >
              {activeExpenseId === expense.id ? (
                <form className="space-y-3" onSubmit={handleSubmit}>
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-sm font-medium text-[color:var(--color-ink)]">
                        Редактирование
                      </p>
                      <p className="mt-1 text-xs text-[color:var(--color-muted)]">
                        {formatExpenseDate(expense.createdAt)}
                      </p>
                    </div>
                    <span className="text-sm font-semibold text-[color:var(--color-muted)]">
                      -{formatAmount(expense.amount)}
                    </span>
                  </div>

                  <input
                    className="money-input mt-0 text-base"
                    type="number"
                    inputMode="decimal"
                    min="0"
                    step="0.01"
                    value={amount}
                    onChange={(event) => setAmount(event.target.value)}
                  />

                  <div className="grid grid-cols-2 gap-2">
                    {expenseCategories.map((option) => (
                      <button
                        key={option}
                        className="secondary-chip min-h-10 text-sm"
                        data-active={category === option}
                        onClick={() => setCategory(option)}
                        type="button"
                      >
                        {categoryLabels[option]}
                      </button>
                    ))}
                  </div>

                  <div className="flex gap-2">
                    <button
                      className="primary-button flex-1"
                      disabled={editingExpenseId === expense.id}
                      type="submit"
                    >
                      {editingExpenseId === expense.id ? "Сохраняю..." : "Сохранить"}
                    </button>
                    <button
                      className="secondary-chip min-h-12 flex-1"
                      onClick={cancelEditing}
                      type="button"
                    >
                      Отмена
                    </button>
                  </div>
                </form>
              ) : (
                <div className="flex items-center justify-between gap-4">
                  <div>
                    <p className="text-sm font-medium text-[color:var(--color-ink)]">
                      {categoryLabels[expense.category]}
                    </p>
                    <p className="mt-1 text-xs text-[color:var(--color-muted)]">
                      {formatExpenseDate(expense.createdAt)}
                    </p>
                  </div>

                  <div className="flex items-center gap-3">
                    <p className="text-base font-semibold text-[color:var(--color-ink)]">
                      -{formatAmount(expense.amount)}
                    </p>
                    <button
                      className="secondary-chip min-h-10 px-3 text-sm"
                      onClick={() => startEditing(expense)}
                      type="button"
                    >
                      Изменить
                    </button>
                  </div>
                </div>
              )}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
