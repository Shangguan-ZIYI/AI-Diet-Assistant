import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getRouteContext } from "@/lib/api";
import { formatMealPlan } from "@/lib/meals";
import { todayString } from "@/lib/utils";

export async function GET(req: NextRequest) {
  const { userId, unauthorized } = await getRouteContext();
  if (!userId) return unauthorized();

  const { searchParams } = new URL(req.url);
  const date = searchParams.get("date") ?? todayString();

  const plan = await prisma.mealPlan.findUnique({
    where: { userId_date: { userId, date } },
    include: { meals: { orderBy: { createdAt: "asc" } } },
  });

  return NextResponse.json({ success: true, data: plan ? formatMealPlan(plan) : null });
}
