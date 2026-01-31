import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { calculateSlots } from "@/lib/config";
import { startOfDay } from "date-fns";

export async function GET() {
  try {
    const user = await getCurrentUser();

    if (!user) {
      return NextResponse.json(
        { success: false, error: { code: "UNAUTHORIZED", message: "認証が必要です" } },
        { status: 401 }
      );
    }

    // 今日の歩数データを取得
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
    const slotsAvailable = todaySteps?.slotsAvailable ?? await calculateSlots(0);
    const slotsUsed = todaySteps?.slotsUsed ?? 0;

    return NextResponse.json({
      success: true,
      data: {
        user: {
          id: user.id,
          username: user.username,
          displayName: user.displayName,
          email: user.email,
          avatarUrl: user.avatarUrl,
          bio: user.bio,
          ratingTier: user.ratingTier,
          createdAt: user.createdAt,
        },
        stats: user.stats,
        today: {
          stepCount,
          slotsAvailable,
          slotsUsed,
          slotsRemaining: slotsAvailable - slotsUsed,
        },
      },
    });
  } catch (error) {
    console.error("Get me error:", error);
    return NextResponse.json(
      { success: false, error: { code: "INTERNAL_ERROR", message: "サーバーエラーが発生しました" } },
      { status: 500 }
    );
  }
}
