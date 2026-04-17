import { NextResponse } from "next/server";
import { addExpense, readBudgetData, updateExpense } from "@/lib/storage";
import { isExpenseCategory } from "@/lib/budget";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const noStoreHeaders = {
  "Cache-Control": "no-store",
};

export async function GET() {
  const budget = await readBudgetData();

  return NextResponse.json(
    {
      expenses: budget.expenses,
      updatedAt: budget.updatedAt,
    },
    { headers: noStoreHeaders },
  );
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      amount?: unknown;
      category?: unknown;
      id?: unknown;
      createdAt?: unknown;
    };

    const amount = Number(body.amount);
    const category = String(body.category ?? "");

    if (!Number.isFinite(amount) || amount <= 0) {
      return NextResponse.json(
        { error: "Сумма расхода должна быть больше нуля." },
        { status: 400, headers: noStoreHeaders },
      );
    }

    if (!isExpenseCategory(category)) {
      return NextResponse.json(
        { error: "Категория расхода указана неверно." },
        { status: 400, headers: noStoreHeaders },
      );
    }

    const budget = await addExpense({
      id: typeof body.id === "string" ? body.id : undefined,
      amount,
      category,
      createdAt: typeof body.createdAt === "string" ? body.createdAt : undefined,
    });

    return NextResponse.json(
      {
        expenses: budget.expenses,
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

export async function PUT(request: Request) {
  try {
    const body = (await request.json()) as {
      id?: unknown;
      amount?: unknown;
      category?: unknown;
    };

    const id = String(body.id ?? "");
    const amount = Number(body.amount);
    const category = String(body.category ?? "");

    if (!id) {
      return NextResponse.json(
        { error: "Не найден расход для редактирования." },
        { status: 400, headers: noStoreHeaders },
      );
    }

    if (!Number.isFinite(amount) || amount <= 0) {
      return NextResponse.json(
        { error: "Сумма расхода должна быть больше нуля." },
        { status: 400, headers: noStoreHeaders },
      );
    }

    if (!isExpenseCategory(category)) {
      return NextResponse.json(
        { error: "Категория расхода указана неверно." },
        { status: 400, headers: noStoreHeaders },
      );
    }

    const budget = await updateExpense({
      id,
      amount,
      category,
    });

    if (!budget) {
      return NextResponse.json(
        { error: "Расход не найден." },
        { status: 404, headers: noStoreHeaders },
      );
    }

    return NextResponse.json(
      {
        expenses: budget.expenses,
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
