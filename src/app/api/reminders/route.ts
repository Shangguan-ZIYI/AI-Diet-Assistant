import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { apiError, getRouteContext } from "@/lib/api";
import { serializeJSON, parseJSON } from "@/lib/utils";

const SLOTS = ["breakfast", "lunch", "dinner", "snack"];
const TIME_RE = /^([01]\d|2[0-3]):[0-5]\d$/;

export async function GET() {
  const { userId, unauthorized } = await getRouteContext();
  if (!userId) return unauthorized();

  const reminders = await prisma.reminder.findMany({
    where: { userId },
    orderBy: { slot: "asc" },
  });

  return NextResponse.json({
    success: true,
    data: reminders.map((r) => ({
      ...r,
      days: parseJSON<number[]>(r.days, [0, 1, 2, 3, 4, 5, 6]),
    })),
  });
}

export async function PUT(req: NextRequest) {
  const { userId, t, unauthorized } = await getRouteContext();
  if (!userId) return unauthorized();

  const body = await req.json().catch(() => ({}));
  const reminders: Array<{ slot: string; timeHHMM: string; enabled: boolean }> = Array.isArray(body.reminders)
    ? body.reminders
    : [];

  if (reminders.some((r) => !SLOTS.includes(r.slot) || !TIME_RE.test(r.timeHHMM))) {
    return apiError("BAD_REQUEST", t.api.badRequest, 400);
  }

  // Upsert each reminder (id = userId-slot keeps one row per slot)
  const results = await Promise.all(
    reminders.map((r) =>
      prisma.reminder.upsert({
        where: { id: `${userId}-${r.slot}` },
        update: { timeHHMM: r.timeHHMM, enabled: !!r.enabled },
        create: {
          id: `${userId}-${r.slot}`,
          userId,
          slot: r.slot,
          timeHHMM: r.timeHHMM,
          enabled: !!r.enabled,
          days: serializeJSON([0, 1, 2, 3, 4, 5, 6]),
        },
      })
    )
  );

  return NextResponse.json({
    success: true,
    data: results.map((r) => ({
      ...r,
      days: parseJSON<number[]>(r.days, [0, 1, 2, 3, 4, 5, 6]),
    })),
  });
}
