"use client";

import type { FormEvent } from "react";
import { useEffect, useState } from "react";
import type { BudgetPeriod } from "@/lib/budget";

type PeriodFormProps = {
  currentPeriod: BudgetPeriod;
  isSaving: boolean;
  onSave: (period: BudgetPeriod) => Promise<void> | void;
};

export default function PeriodForm({
  currentPeriod,
  isSaving,
  onSave,
}: PeriodFormProps) {
  const [startDate, setStartDate] = useState(currentPeriod.startDate);
  const [endDate, setEndDate] = useState(currentPeriod.endDate);

  useEffect(() => {
    setStartDate(currentPeriod.startDate);
    setEndDate(currentPeriod.endDate);
  }, [currentPeriod.endDate, currentPeriod.startDate]);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!startDate || !endDate) {
      return;
    }

    await onSave({ startDate, endDate });
  };

  return (
    <section className="panel panel-bloom p-5">
      <h2 className="text-lg font-semibold tracking-tight">Период</h2>

      <form className="mt-4 space-y-4" onSubmit={handleSubmit}>
        <div className="grid grid-cols-2 gap-3">
          <label className="block">
            <span className="label">С</span>
            <input
              className="money-input text-base font-medium"
              type="date"
              value={startDate}
              onChange={(event) => setStartDate(event.target.value)}
            />
          </label>

          <label className="block">
            <span className="label">По</span>
            <input
              className="money-input text-base font-medium"
              type="date"
              min={startDate || undefined}
              value={endDate}
              onChange={(event) => setEndDate(event.target.value)}
            />
          </label>
        </div>

        <button className="primary-button w-full" disabled={isSaving} type="submit">
          {isSaving ? "Сохраняю..." : "Сохранить период"}
        </button>
      </form>
    </section>
  );
}
