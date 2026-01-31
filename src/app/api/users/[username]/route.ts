import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { calculateRadarScores, getWeeklyStepData, getMonthlyHeatmapData, getUserType } from "@/lib/stats";

// GET: ユーザー情報取得
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ username: string }> }
) {
  try {
    const { username } = await params;

    const user = await prisma.user.findUnique({
      where: { username },
      include: {
        stats: true,
      },
    });

    if (!user) {
      return NextResponse.json(
        { success: false, error: { code: "USER_NOT_FOUND", message: "ユーザーが見つかりません" } },
        { status: 404 }
      );
    }

    // レーダーチャート用スコアを計算
    const radarScores = await calculateRadarScores(user.id);
    const userType = getUserType(radarScores);

    // 週間歩数データを取得
    const weeklySteps = await getWeeklyStepData(user.id);

    // ヒートマップデータを取得
    const heatmapData = await getMonthlyHeatmapData(user.id);

    return NextResponse.json({
      success: true,
      data: {
        user: {
          id: user.id,
          username: user.username,
          displayName: user.displayName,
          avatarUrl: user.avatarUrl,
          bio: user.bio,
          ratingTier: user.ratingTier,
          createdAt: user.createdAt.toISOString(),
        },
        stats: user.stats
          ? {
              totalSteps: user.stats.totalSteps,
              totalPosts: user.stats.totalPosts,
              totalReactionsReceived: user.stats.totalReactionsReceived,
              totalPoints: user.stats.totalPoints,
            }
          : {
              totalSteps: 0,
              totalPosts: 0,
              totalReactionsReceived: 0,
              totalPoints: 0,
            },
        radarScores,
        userType,
        weeklySteps,
        heatmapData,
      },
    });
  } catch (error) {
    console.error("Get user error:", error);
    return NextResponse.json(
      { success: false, error: { code: "INTERNAL_ERROR", message: "サーバーエラーが発生しました" } },
      { status: 500 }
    );
  }
}
