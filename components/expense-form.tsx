"use client";

import type { FormEvent } from "react";
import { useRef, useState } from "react";
import {
  categoryLabels,
  expenseCategories,
  type ExpenseCategory,
} from "@/lib/budget";

type ExpenseFormProps = {
  isSaving: boolean;
  onAdd: (amount: number, category: ExpenseCategory) => Promise<void> | void;
};

export default function ExpenseForm({
  isSaving,
  onAdd,
}: ExpenseFormProps) {
  const [amount, setAmount] = useState("");
  const [category, setCategory] = useState<ExpenseCategory>("food");
  const inputRef = useRef<HTMLInputElement>(null);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const parsedAmount = Number(amount);

    if (!Number.isFinite(parsedAmount) || parsedAmount <= 0) {
      return;
    }

    await onAdd(parsedAmount, category);
    setAmount("");
    inputRef.current?.focus();
  };

  return (
    <section className="panel panel-bloom p-5">
      <h2 className="text-lg font-semibold tracking-tight">Расход</h2>

      <form className="mt-4" onSubmit={handleSubmit}>
        <label className="label" htmlFor="expense-amount">
          Сумма
        </label>
        <input
          id="expense-amount"
          ref={inputRef}
          className="money-input"
          type="number"
          inputMode="decimal"
          min="0"
          step="0.01"
          placeholder="0"
          value={amount}
          onChange={(event) => setAmount(event.target.value)}
        />

        <div className="mt-4">
          <p className="label">Категория</p>
          <div className="mt-3 grid grid-cols-2 gap-2">
            {expenseCategories.map((option) => (
              <button
                key={option}
                className="secondary-chip min-h-11 px-4 py-3 text-sm"
                data-active={category === option}
                onClick={() => setCategory(option)}
                type="button"
              >
                {categoryLabels[option]}
              </button>
            ))}
          </div>
        </div>

        <button className="primary-button mt-4 w-full" disabled={isSaving} type="submit">
          {isSaving ? "Добавляю..." : "Добавить расход"}
        </button>
      </form>
    </section>
  );
}
