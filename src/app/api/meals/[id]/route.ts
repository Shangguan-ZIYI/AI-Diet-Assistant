import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { apiError, getRouteContext } from "@/lib/api";
import { formatMealItem } from "@/lib/meals";

export async function GET(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { userId, t, unauthorized } = await getRouteContext();
  if (!userId) return unauthorized();

  const { id } = await params;

  const meal = await prisma.mealItem.findUnique({
    where: { id },
    include: { mealPlan: { select: { userId: true } } },
  });

  if (!meal) {
    return apiError("NOT_FOUND", t.api.notFound, 404);
  }
  if (meal.mealPlan.userId !== userId) {
    return apiError("FORBIDDEN", t.api.forbidden, 403);
  }

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { mealPlan, ...item } = meal;
  return NextResponse.json({ success: true, data: formatMealItem(item) });
}
