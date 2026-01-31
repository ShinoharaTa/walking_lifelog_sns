import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { calculateSlots, calculateStepPoints, getConfigInt } from "@/lib/config";
import { startOfDay } from "date-fns";
import { z } from "zod";

// GET: 今日の歩数情報を取得
export async function GET() {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json(
        { success: false, error: { code: "UNAUTHORIZED", message: "認証が必要です" } },
        { status: 401 }
      );
    }

    const today = startOfDay(new Date());
    const todaySteps = await prisma.dailySteps.findUnique({
      where: {
        userId_stepDate: {
          userId: user.id,
          stepDate: today,
        },
      },
    });

    const stepCount = todaySteps?.stepCount ?? 0;
    const slotsAvailable = todaySteps?.slotsAvailable ?? 0;
    const slotsUsed = todaySteps?.slotsUsed ?? 0;
    const stepsPerSlot = await getConfigInt("steps_per_slot");

    const nextSlotAt = (slotsAvailable + 1) * stepsPerSlot;
    const stepsToNextSlot = Math.max(0, nextSlotAt - stepCount);

    return NextResponse.json({
      success: true,
      data: {
        stepDate: today.toISOString().split("T")[0],
        stepCount,
        slotsAvailable,
        slotsUsed,
        slotsRemaining: slotsAvailable - slotsUsed,
        nextSlotAt,
        stepsToNextSlot: stepsToNextSlot > 0 ? stepsToNextSlot : null,
      },
    });
  } catch (error) {
    console.error("Get today steps error:", error);
    return NextResponse.json(
      { success: false, error: { code: "INTERNAL_ERROR", message: "サーバーエラーが発生しました" } },
      { status: 500 }
    );
  }
}

const stepsSchema = z.object({
  stepCount: z.number().int().min(0, "歩数は0以上で入力してください").max(200000, "歩数が大きすぎます"),
});

// POST: 今日の歩数を入力
export async function POST(request: NextRequest) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json(
        { success: false, error: { code: "UNAUTHORIZED", message: "認証が必要です" } },
        { status: 401 }
      );
    }

    const body = await request.json();
    const validatedData = stepsSchema.parse(body);

    const today = startOfDay(new Date());
    const slotsAvailable = await calculateSlots(validatedData.stepCount);
    const pointsEarned = await calculateStepPoints(validatedData.stepCount);

    // 既存のレコードがあるか確認
    const existingSteps = await prisma.dailySteps.findUnique({
      where: {
        userId_stepDate: {
          userId: user.id,
          stepDate: today,
        },
      },
    });

    if (existingSteps) {
      return NextResponse.json(
        { success: false, error: { code: "ALREADY_EXISTS", message: "今日の歩数は既に登録されています。更新する場合はPUTを使用してください。" } },
        { status: 400 }
      );
    }

    // 新規作成
    const dailySteps = await prisma.dailySteps.create({
      data: {
        userId: user.id,
        stepDate: today,
        stepCount: validatedData.stepCount,
        slotsAvailable,
        slotsUsed: 0,
      },
    });

    // ユーザー統計を更新
    await prisma.userStats.update({
      where: { userId: user.id },
      data: {
        totalSteps: { increment: validatedData.stepCount },
        totalPoints: { increment: pointsEarned },
      },
    });

    return NextResponse.json({
      success: true,
      data: {
        stepDate: dailySteps.stepDate.toISOString().split("T")[0],
        stepCount: dailySteps.stepCount,
        slotsAvailable: dailySteps.slotsAvailable,
        slotsUsed: dailySteps.slotsUsed,
        slotsRemaining: dailySteps.slotsAvailable - dailySteps.slotsUsed,
        pointsEarned,
      },
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      const issues = error.issues as { message: string }[];
      return NextResponse.json(
        { success: false, error: { code: "VALIDATION_ERROR", message: issues[0]?.message || "バリデーションエラー" } },
        { status: 400 }
      );
    }
    console.error("Post steps error:", error);
    return NextResponse.json(
      { success: false, error: { code: "INTERNAL_ERROR", message: "サーバーエラーが発生しました" } },
      { status: 500 }
    );
  }
}

// PUT: 今日の歩数を更新
export async function PUT(request: NextRequest) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json(
        { success: false, error: { code: "UNAUTHORIZED", message: "認証が必要です" } },
        { status: 401 }
      );
    }

    const body = await request.json();
    const validatedData = stepsSchema.parse(body);

    const today = startOfDay(new Date());

    // 既存のレコードを取得
    const existingSteps = await prisma.dailySteps.findUnique({
      where: {
        userId_stepDate: {
          userId: user.id,
          stepDate: today,
        },
      },
    });

    const slotsAvailable = await calculateSlots(validatedData.stepCount);
    const newPoints = await calculateStepPoints(validatedData.stepCount);

    if (existingSteps) {
      // 既存レコードを更新
      const oldPoints = await calculateStepPoints(existingSteps.stepCount);
      const pointsDiff = newPoints - oldPoints;
      const stepsDiff = validatedData.stepCount - existingSteps.stepCount;

      const dailySteps = await prisma.dailySteps.update({
        where: {
          userId_stepDate: {
            userId: user.id,
            stepDate: today,
          },
        },
        data: {
          stepCount: validatedData.stepCount,
          slotsAvailable,
        },
      });

      // ユーザー統計を更新
      await prisma.userStats.update({
        where: { userId: user.id },
        data: {
          totalSteps: { increment: stepsDiff },
          totalPoints: { increment: pointsDiff },
        },
      });

      return NextResponse.json({
        success: true,
        data: {
          stepDate: dailySteps.stepDate.toISOString().split("T")[0],
          stepCount: dailySteps.stepCount,
          slotsAvailable: dailySteps.slotsAvailable,
          slotsUsed: dailySteps.slotsUsed,
          slotsRemaining: dailySteps.slotsAvailable - dailySteps.slotsUsed,
          pointsEarned: newPoints,
        },
      });
    } else {
      // 新規作成
      const dailySteps = await prisma.dailySteps.create({
        data: {
          userId: user.id,
          stepDate: today,
          stepCount: validatedData.stepCount,
          slotsAvailable,
          slotsUsed: 0,
        },
      });

      // ユーザー統計を更新
      await prisma.userStats.update({
        where: { userId: user.id },
        data: {
          totalSteps: { increment: validatedData.stepCount },
          totalPoints: { increment: newPoints },
        },
      });

      return NextResponse.json({
        success: true,
        data: {
          stepDate: dailySteps.stepDate.toISOString().split("T")[0],
          stepCount: dailySteps.stepCount,
          slotsAvailable: dailySteps.slotsAvailable,
          slotsUsed: dailySteps.slotsUsed,
          slotsRemaining: dailySteps.slotsAvailable - dailySteps.slotsUsed,
          pointsEarned: newPoints,
        },
      });
    }
  } catch (error) {
    if (error instanceof z.ZodError) {
      const issues = error.issues as { message: string }[];
      return NextResponse.json(
        { success: false, error: { code: "VALIDATION_ERROR", message: issues[0]?.message || "バリデーションエラー" } },
        { status: 400 }
      );
    }
    console.error("Put steps error:", error);
    return NextResponse.json(
      { success: false, error: { code: "INTERNAL_ERROR", message: "サーバーエラーが発生しました" } },
      { status: 500 }
    );
  }
}
