import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser, getAuthUser } from "@/lib/auth";
import { getConfigInt, calculateRatingTier } from "@/lib/config";
import { startOfDay } from "date-fns";
import { z } from "zod";

// GET: タイムライン取得
export async function GET(request: NextRequest) {
  try {
    const authUser = await getAuthUser();
    const { searchParams } = new URL(request.url);
    const limit = Math.min(parseInt(searchParams.get("limit") || "20"), 50);
    const cursor = searchParams.get("cursor");
    const userId = searchParams.get("user_id");

    const where: { userId?: number; id?: { lt: number } } = {};
    if (userId) {
      where.userId = parseInt(userId);
    }
    if (cursor) {
      where.id = { lt: parseInt(cursor) };
    }

    const posts = await prisma.post.findMany({
      where,
      take: limit + 1,
      orderBy: { createdAt: "desc" },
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
      },
    });

    const hasMore = posts.length > limit;
    const postsToReturn = hasMore ? posts.slice(0, limit) : posts;

    // リアクション集計
    const postsWithReactions = postsToReturn.map((post) => {
      const reactionCounts: Record<string, number> = {};
      const myReactions: string[] = [];

      for (const reaction of post.reactions) {
        reactionCounts[reaction.reactionType] = (reactionCounts[reaction.reactionType] || 0) + 1;
        if (authUser && reaction.userId === authUser.userId) {
          myReactions.push(reaction.reactionType);
        }
      }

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
        createdAt: post.createdAt.toISOString(),
      };
    });

    const nextCursor = hasMore ? postsToReturn[postsToReturn.length - 1]?.id.toString() : null;

    return NextResponse.json({
      success: true,
      data: {
        posts: postsWithReactions,
        nextCursor,
        hasMore,
      },
    });
  } catch (error) {
    console.error("Get posts error:", error);
    return NextResponse.json(
      { success: false, error: { code: "INTERNAL_ERROR", message: "サーバーエラーが発生しました" } },
      { status: 500 }
    );
  }
}

const postSchema = z.object({
  content: z.string().min(1, "投稿内容を入力してください").max(280, "投稿は280文字以内で入力してください"),
  imageUrl: z.string().url().nullable().optional(),
  location: z.string().max(100, "場所は100文字以内で入力してください").nullable().optional(),
});

// POST: 投稿作成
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
    const validatedData = postSchema.parse(body);

    const today = startOfDay(new Date());

    // 今日の歩数データを取得
    const todaySteps = await prisma.dailySteps.findUnique({
      where: {
        userId_stepDate: {
          userId: user.id,
          stepDate: today,
        },
      },
    });

    if (!todaySteps) {
      return NextResponse.json(
        { success: false, error: { code: "NO_STEPS_TODAY", message: "今日の歩数を先に入力してください" } },
        { status: 400 }
      );
    }

    const slotsRemaining = todaySteps.slotsAvailable - todaySteps.slotsUsed;
    if (slotsRemaining <= 0) {
      return NextResponse.json(
        { success: false, error: { code: "NO_SLOTS_AVAILABLE", message: "投稿スロットがありません。もっと歩いてスロットを獲得してください。" } },
        { status: 422 }
      );
    }

    const slotUsed = todaySteps.slotsUsed + 1;
    const pointsPerPost = await getConfigInt("points_per_post");

    // トランザクションで投稿作成と統計更新
    const [post] = await prisma.$transaction([
      prisma.post.create({
        data: {
          userId: user.id,
          content: validatedData.content,
          imageUrl: validatedData.imageUrl || null,
          location: validatedData.location || null,
          stepCount: todaySteps.stepCount,
          slotUsed,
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
        },
      }),
      prisma.dailySteps.update({
        where: {
          userId_stepDate: {
            userId: user.id,
            stepDate: today,
          },
        },
        data: {
          slotsUsed: slotUsed,
        },
      }),
      prisma.userStats.update({
        where: { userId: user.id },
        data: {
          totalPosts: { increment: 1 },
          totalPoints: { increment: pointsPerPost },
        },
      }),
    ]);

    // レーティング更新
    const updatedStats = await prisma.userStats.findUnique({
      where: { userId: user.id },
    });
    if (updatedStats) {
      const newTier = await calculateRatingTier(updatedStats.totalPoints);
      if (newTier !== user.ratingTier) {
        await prisma.user.update({
          where: { id: user.id },
          data: { ratingTier: newTier },
        });
        await prisma.userStats.update({
          where: { userId: user.id },
          data: { ratingTier: newTier },
        });
      }
    }

    return NextResponse.json({
      success: true,
      data: {
        post: {
          id: post.id,
          user: post.user,
          content: post.content,
          imageUrl: post.imageUrl,
          location: post.location,
          stepCount: post.stepCount,
          slotUsed: post.slotUsed,
          reactions: {},
          createdAt: post.createdAt.toISOString(),
        },
        slotsRemaining: todaySteps.slotsAvailable - slotUsed,
        pointsEarned: pointsPerPost,
      },
    }, { status: 201 });
  } catch (error) {
    if (error instanceof z.ZodError) {
      const issues = error.issues as { message: string }[];
      return NextResponse.json(
        { success: false, error: { code: "VALIDATION_ERROR", message: issues[0]?.message || "バリデーションエラー" } },
        { status: 400 }
      );
    }
    console.error("Create post error:", error);
    return NextResponse.json(
      { success: false, error: { code: "INTERNAL_ERROR", message: "サーバーエラーが発生しました" } },
      { status: 500 }
    );
  }
}
