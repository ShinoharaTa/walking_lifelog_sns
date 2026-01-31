import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAuthUser } from "@/lib/auth";
import { startOfDay, subWeeks, subMonths } from "date-fns";

// ランキングタイプ
type RankingType = "steps" | "reactions" | "posts" | "points";
type Period = "daily" | "weekly" | "monthly" | "all";

interface RankingUser {
  id: number;
  username: string;
  displayName: string;
  avatarUrl: string | null;
  ratingTier: string;
}

interface RankingItem {
  rank: number;
  user: RankingUser;
  value: number;
  label: string;
}

interface MyRank {
  rank: number;
  value: number;
  label: string;
}

export async function GET(request: NextRequest) {
  try {
    const authUser = await getAuthUser();
    const { searchParams } = new URL(request.url);
    const type = (searchParams.get("type") || "steps") as RankingType;
    const period = (searchParams.get("period") || "weekly") as Period;
    const limit = Math.min(parseInt(searchParams.get("limit") || "20"), 50);

    // 期間の開始日を計算
    const now = new Date();
    let startDate: Date | null = null;
    
    switch (period) {
      case "daily":
        startDate = startOfDay(now);
        break;
      case "weekly":
        startDate = startOfDay(subWeeks(now, 1));
        break;
      case "monthly":
        startDate = startOfDay(subMonths(now, 1));
        break;
      case "all":
        startDate = null;
        break;
    }

    let ranking: RankingItem[] = [];
    let myRank: MyRank | null = null;

    switch (type) {
      case "steps": {
        // 歩数ランキング
        if (startDate) {
          // 期間指定ありの場合は全ユーザーの歩数を計算
          const allStepRanking = await prisma.dailySteps.groupBy({
            by: ["userId"],
            where: {
              stepDate: { gte: startDate },
            },
            _sum: {
              stepCount: true,
            },
            orderBy: {
              _sum: {
                stepCount: "desc",
              },
            },
          });

          // 自分の順位を計算
          if (authUser) {
            const myIndex = allStepRanking.findIndex((r) => r.userId === authUser.userId);
            if (myIndex !== -1) {
              myRank = {
                rank: myIndex + 1,
                value: allStepRanking[myIndex]._sum.stepCount || 0,
                label: "歩",
              };
            }
          }

          const topRanking = allStepRanking.slice(0, limit);
          const userIds = topRanking.map((r) => r.userId);
          const users = await prisma.user.findMany({
            where: { id: { in: userIds } },
            select: {
              id: true,
              username: true,
              displayName: true,
              avatarUrl: true,
              ratingTier: true,
            },
          });

          ranking = topRanking.map((r, index) => {
            const user = users.find((u) => u.id === r.userId)!;
            return {
              rank: index + 1,
              user,
              value: r._sum.stepCount || 0,
              label: "歩",
            };
          });
        } else {
          // 累計
          const allUserStats = await prisma.userStats.findMany({
            orderBy: { totalSteps: "desc" },
            include: {
              user: {
                select: {
                  id: true,
                  username: true,
                  displayName: true,
                  avatarUrl: true,
                  ratingTier: true,
                },
              },
            },
          });

          // 自分の順位を計算
          if (authUser) {
            const myIndex = allUserStats.findIndex((s) => s.userId === authUser.userId);
            if (myIndex !== -1) {
              myRank = {
                rank: myIndex + 1,
                value: allUserStats[myIndex].totalSteps,
                label: "歩",
              };
            }
          }

          ranking = allUserStats.slice(0, limit).map((s, index) => ({
            rank: index + 1,
            user: s.user,
            value: s.totalSteps,
            label: "歩",
          }));
        }
        break;
      }

      case "reactions": {
        // リアクション数ランキング（累計のみ）
        const allUserStats = await prisma.userStats.findMany({
          orderBy: { totalReactionsReceived: "desc" },
          include: {
            user: {
              select: {
                id: true,
                username: true,
                displayName: true,
                avatarUrl: true,
                ratingTier: true,
              },
            },
          },
        });

        // 自分の順位を計算
        if (authUser) {
          const myIndex = allUserStats.findIndex((s) => s.userId === authUser.userId);
          if (myIndex !== -1) {
            myRank = {
              rank: myIndex + 1,
              value: allUserStats[myIndex].totalReactionsReceived,
              label: "リアクション",
            };
          }
        }

        ranking = allUserStats.slice(0, limit).map((s, index) => ({
          rank: index + 1,
          user: s.user,
          value: s.totalReactionsReceived,
          label: "リアクション",
        }));
        break;
      }

      case "posts": {
        // 投稿数ランキング
        if (startDate) {
          const allPostRanking = await prisma.post.groupBy({
            by: ["userId"],
            where: {
              createdAt: { gte: startDate },
            },
            _count: {
              id: true,
            },
            orderBy: {
              _count: {
                id: "desc",
              },
            },
          });

          // 自分の順位を計算
          if (authUser) {
            const myIndex = allPostRanking.findIndex((r) => r.userId === authUser.userId);
            if (myIndex !== -1) {
              myRank = {
                rank: myIndex + 1,
                value: allPostRanking[myIndex]._count.id,
                label: "投稿",
              };
            }
          }

          const topRanking = allPostRanking.slice(0, limit);
          const userIds = topRanking.map((r) => r.userId);
          const users = await prisma.user.findMany({
            where: { id: { in: userIds } },
            select: {
              id: true,
              username: true,
              displayName: true,
              avatarUrl: true,
              ratingTier: true,
            },
          });

          ranking = topRanking.map((r, index) => {
            const user = users.find((u) => u.id === r.userId)!;
            return {
              rank: index + 1,
              user,
              value: r._count.id,
              label: "投稿",
            };
          });
        } else {
          const allUserStats = await prisma.userStats.findMany({
            orderBy: { totalPosts: "desc" },
            include: {
              user: {
                select: {
                  id: true,
                  username: true,
                  displayName: true,
                  avatarUrl: true,
                  ratingTier: true,
                },
              },
            },
          });

          // 自分の順位を計算
          if (authUser) {
            const myIndex = allUserStats.findIndex((s) => s.userId === authUser.userId);
            if (myIndex !== -1) {
              myRank = {
                rank: myIndex + 1,
                value: allUserStats[myIndex].totalPosts,
                label: "投稿",
              };
            }
          }

          ranking = allUserStats.slice(0, limit).map((s, index) => ({
            rank: index + 1,
            user: s.user,
            value: s.totalPosts,
            label: "投稿",
          }));
        }
        break;
      }

      case "points": {
        // ポイントランキング（累計のみ）
        const allUserStats = await prisma.userStats.findMany({
          orderBy: { totalPoints: "desc" },
          include: {
            user: {
              select: {
                id: true,
                username: true,
                displayName: true,
                avatarUrl: true,
                ratingTier: true,
              },
            },
          },
        });

        // 自分の順位を計算
        if (authUser) {
          const myIndex = allUserStats.findIndex((s) => s.userId === authUser.userId);
          if (myIndex !== -1) {
            myRank = {
              rank: myIndex + 1,
              value: allUserStats[myIndex].totalPoints,
              label: "pt",
            };
          }
        }

        ranking = allUserStats.slice(0, limit).map((s, index) => ({
          rank: index + 1,
          user: s.user,
          value: s.totalPoints,
          label: "pt",
        }));
        break;
      }
    }

    // 殿堂入りユーザー（Legend tier）を取得
    const legends = await prisma.user.findMany({
      where: { ratingTier: "legend" },
      select: {
        id: true,
        username: true,
        displayName: true,
        avatarUrl: true,
        ratingTier: true,
      },
      take: 5,
    });

    return NextResponse.json({
      success: true,
      data: {
        ranking,
        legends,
        myRank,
        period,
        type,
      },
    });
  } catch (error) {
    console.error("Ranking error:", error);
    return NextResponse.json(
      { success: false, error: { code: "INTERNAL_ERROR", message: "サーバーエラーが発生しました" } },
      { status: 500 }
    );
  }
}
