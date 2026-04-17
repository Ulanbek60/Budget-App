import { NextResponse } from "next/server";
import { buildBudgetSummary } from "@/lib/budget";
import { readBudgetData } from "@/lib/storage";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  const budget = await readBudgetData();
  const summary = buildBudgetSummary(budget);

  return NextResponse.json(
    {
      ...summary,
      period: budget.period,
      updatedAt: budget.updatedAt,
    },
    {
      headers: {
        "Cache-Control": "no-store",
      },
    },
  );
}
