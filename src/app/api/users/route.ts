import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { apiError } from "@/lib/api";
import { RegisterSchema, localizeZodError } from "@/lib/validations";
import { getServerI18n } from "@/i18n/server";
import { format } from "@/i18n/config";

export async function POST(req: NextRequest) {
  const { t } = await getServerI18n();

  try {
    const body = await req.json().catch(() => ({}));
    const parsed = RegisterSchema.safeParse(body);

    if (!parsed.success) {
      return apiError("VALIDATION_ERROR", localizeZodError(parsed.error, t), 400);
    }

    const { identifier, password, name } = parsed.data;

    // Determine if phone or email
    const isPhone = /^1[3-9]\d{9}$/.test(identifier);
    const phone = isPhone ? identifier : null;
    const email = isPhone ? null : identifier;

    const existing = await prisma.user.findFirst({
      where: phone ? { phone } : { email },
    });

    if (existing) {
      return apiError("DUPLICATE", isPhone ? t.api.duplicatePhone : t.api.duplicateEmail, 409);
    }

    const passwordHash = await bcrypt.hash(password, 10);

    const user = await prisma.user.create({
      data: {
        phone,
        email,
        passwordHash,
        name: name ?? (isPhone ? format(t.api.defaultUserName, { suffix: identifier.slice(-4) }) : identifier.split("@")[0]),
        onboardingState: {
          create: {
            currentStep: "profile-setup",
            completedSteps: JSON.stringify(["welcome", "privacy"]),
          },
        },
      },
      select: { id: true, name: true, phone: true, email: true },
    });

    return NextResponse.json({ success: true, data: user }, { status: 201 });
  } catch (err) {
    console.error("Register error:", err);
    return apiError("SERVER_ERROR", t.api.registerFailed, 500);
  }
}
