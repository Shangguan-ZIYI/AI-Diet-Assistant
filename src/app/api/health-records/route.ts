import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { apiError, getRouteContext } from "@/lib/api";
import { todayString } from "@/lib/utils";

function numberOrNull(value: unknown): number | null {
  return typeof value === "number" && Number.isFinite(value) ? value : null;
}

export async function POST(req: NextRequest) {
  const { userId, t, unauthorized } = await getRouteContext();
  if (!userId) return unauthorized();

  const body = await req.json().catch(() => ({}));
  const weightKg = numberOrNull(body.weightKg);
  const bloodSugarMmol = numberOrNull(body.bloodSugarMmol);
  const bloodPressureSys = numberOrNull(body.bloodPressureSys);
  const bloodPressureDia = numberOrNull(body.bloodPressureDia);

  // An entry with no values is just noise in the history list
  if (weightKg == null && bloodSugarMmol == null && bloodPressureSys == null && bloodPressureDia == null) {
    return apiError("BAD_REQUEST", t.api.badRequest, 400);
  }

  const record = await prisma.healthRecord.create({
    data: {
      userId,
      recordDate: typeof body.recordDate === "string" ? body.recordDate : todayString(),
      weightKg,
      bloodSugarMmol,
      bloodPressureSys,
      bloodPressureDia,
      note: typeof body.note === "string" ? body.note : null,
    },
  });

  return NextResponse.json({ success: true, data: record }, { status: 201 });
}

export async function GET() {
  const { userId, unauthorized } = await getRouteContext();
  if (!userId) return unauthorized();

  const records = await prisma.healthRecord.findMany({
    where: { userId },
    orderBy: [{ recordDate: "desc" }, { createdAt: "desc" }],
    take: 30,
  });

  return NextResponse.json({ success: true, data: records });
}
