import { NextResponse } from "next/server";
import {
  hasSelectedPeriod,
  normalizeBudgetPeriod,
  type BudgetPeriod,
} from "@/lib/budget";
import { readBudgetData, setPeriod } from "@/lib/storage";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const noStoreHeaders = {
  "Cache-Control": "no-store",
};

export async function GET() {
  const budget = await readBudgetData();

  return NextResponse.json(
    {
      period: budget.period,
      updatedAt: budget.updatedAt,
    },
    { headers: noStoreHeaders },
  );
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as Partial<BudgetPeriod>;
    const period = normalizeBudgetPeriod(body);
    const isCleared = !period.startDate && !period.endDate;

    if (!hasSelectedPeriod(period) && !isCleared) {
      return NextResponse.json(
        { error: "Укажите обе даты периода." },
        { status: 400, headers: noStoreHeaders },
      );
    }

    const budget = await setPeriod(period);

    return NextResponse.json(
      {
        period: budget.period,
        updatedAt: budget.updatedAt,
      },
      { headers: noStoreHeaders },
    );
  } catch {
    return NextResponse.json(
      { error: "Некорректный запрос." },
      { status: 400, headers: noStoreHeaders },
    );
  }
}
