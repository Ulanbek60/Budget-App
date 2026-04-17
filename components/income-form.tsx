"use client";

import type { FormEvent } from "react";
import { useEffect, useState } from "react";

type IncomeFormProps = {
  currentIncome: number;
  isSaving: boolean;
  onSave: (amount: number) => Promise<void> | void;
};

export default function IncomeForm({
  currentIncome,
  isSaving,
  onSave,
}: IncomeFormProps) {
  const [amount, setAmount] = useState(
    currentIncome > 0 ? currentIncome.toString() : "",
  );

  useEffect(() => {
    setAmount(currentIncome > 0 ? currentIncome.toString() : "");
  }, [currentIncome]);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const parsedAmount = Number(amount);

    if (!Number.isFinite(parsedAmount) || parsedAmount < 0) {
      return;
    }

    await onSave(parsedAmount);
  };

  return (
    <section className="panel panel-bloom p-5">
      <h2 className="text-lg font-semibold tracking-tight">Доход</h2>

      <form className="mt-4" onSubmit={handleSubmit}>
        <label className="label" htmlFor="income">
          Сумма
        </label>
        <input
          id="income"
          className="money-input"
          type="number"
          inputMode="decimal"
          min="0"
          step="0.01"
          placeholder="0"
          value={amount}
          onChange={(event) => setAmount(event.target.value)}
        />

        <button className="primary-button mt-4 w-full" disabled={isSaving} type="submit">
          {isSaving ? "Сохраняю..." : "Сохранить доход"}
        </button>
      </form>
    </section>
  );
}
