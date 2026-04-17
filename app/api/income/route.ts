import { NextResponse } from "next/server";
import { readBudgetData, setIncome } from "@/lib/storage";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const noStoreHeaders = {
  "Cache-Control": "no-store",
};

export async function GET() {
  const budget = await readBudgetData();

  return NextResponse.json(
    {
      income: budget.income,
      updatedAt: budget.updatedAt,
    },
    { headers: noStoreHeaders },
  );
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as { income?: unknown };
    const income = Number(body.income);

    if (!Number.isFinite(income) || income < 0) {
      return NextResponse.json(
        { error: "Доход должен быть числом не меньше нуля." },
        { status: 400, headers: noStoreHeaders },
      );
    }

    const budget = await setIncome(income);

    return NextResponse.json(
      {
        income: budget.income,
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
