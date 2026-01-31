import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAuthUser } from "@/lib/auth";
import { subDays, subWeeks } from "date-fns";

// 人気投稿の取得
export async function GET(request: NextRequest) {
  try {
    const authUser = await getAuthUser();
    const { searchParams } = new URL(request.url);
    const limit = Math.min(parseInt(searchParams.get("limit") || "20"), 50);
    const period = searchParams.get("period") || "week"; // day, week, month

    // 期間の開始日を計算
    const now = new Date();
    let startDate: Date;
    
    switch (period) {
      case "day":
        startDate = subDays(now, 1);
        break;
      case "week":
        startDate = subWeeks(now, 1);
        break;
      case "month":
        startDate = subDays(now, 30);
        break;
      default:
        startDate = subWeeks(now, 1);
    }

    // 投稿をリアクション数でソートして取得
    const posts = await prisma.post.findMany({
      where: {
        createdAt: { gte: startDate },
      },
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
        reactions: true,
        _count: {
          select: { reactions: true },
        },
      },
      orderBy: {
        reactions: {
          _count: "desc",
        },
      },
      take: limit,
    });

    // リアクション集計とスコア計算
    const postsWithScores = posts.map((post) => {
      const reactionCounts: Record<string, number> = {};
      const myReactions: string[] = [];

      for (const reaction of post.reactions) {
        reactionCounts[reaction.reactionType] = (reactionCounts[reaction.reactionType] || 0) + 1;
        if (authUser && reaction.userId === authUser.userId) {
          myReactions.push(reaction.reactionType);
        }
      }

      // 人気スコア計算（リアクション数 + 歩数ボーナス）
      const reactionScore = post._count.reactions * 10;
      const stepBonus = Math.floor(post.stepCount / 1000);
      const popularityScore = reactionScore + stepBonus;

      return {
        id: post.id,
        user: post.user,
        content: post.content,
        imageUrl: post.imageUrl,
        location: post.location,
        stepCount: post.stepCount,
        slotUsed: post.slotUsed,
        reactions: reactionCounts,
        myReactions,
        reactionCount: post._count.reactions,
        popularityScore,
        createdAt: post.createdAt.toISOString(),
        // 表示用フラグ
        isHot: post._count.reactions >= 10,
        isFeatured: post.stepCount >= 10000,
      };
    });

    // スコアでソート
    postsWithScores.sort((a, b) => b.popularityScore - a.popularityScore);

    return NextResponse.json({
      success: true,
      data: {
        posts: postsWithScores,
        period,
      },
    });
  } catch (error) {
    console.error("Popular posts error:", error);
    return NextResponse.json(
      { success: false, error: { code: "INTERNAL_ERROR", message: "サーバーエラーが発生しました" } },
      { status: 500 }
    );
  }
}
