import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { getConfigInt, calculateRatingTier } from "@/lib/config";
import { z } from "zod";

const reactionSchema = z.object({
  reactionType: z.enum(["like", "cheer", "cool", "cute"], "無効なリアクションタイプです"),
});

// POST: リアクション追加
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const postId = parseInt(id);
    const user = await getCurrentUser();

    if (!user) {
      return NextResponse.json(
        { success: false, error: { code: "UNAUTHORIZED", message: "認証が必要です" } },
        { status: 401 }
      );
    }

    const body = await request.json();
    const validatedData = reactionSchema.parse(body);

    // 投稿の存在確認
    const post = await prisma.post.findUnique({
      where: { id: postId },
    });

    if (!post) {
      return NextResponse.json(
        { success: false, error: { code: "POST_NOT_FOUND", message: "投稿が見つかりません" } },
        { status: 404 }
      );
    }

    // 既存リアクション確認
    const existingReaction = await prisma.reaction.findUnique({
      where: {
        userId_postId_reactionType: {
          userId: user.id,
          postId,
          reactionType: validatedData.reactionType,
        },
      },
    });

    if (existingReaction) {
      return NextResponse.json(
        { success: false, error: { code: "ALREADY_REACTED", message: "既にリアクション済みです" } },
        { status: 400 }
      );
    }

    const pointsGiven = await getConfigInt("points_per_reaction_given");
    const pointsReceived = await getConfigInt("points_per_reaction_received");

    // トランザクションでリアクション追加と統計更新
    await prisma.$transaction([
      prisma.reaction.create({
        data: {
          userId: user.id,
          postId,
          reactionType: validatedData.reactionType,
        },
      }),
      // リアクション送信者にポイント付与
      prisma.userStats.update({
        where: { userId: user.id },
        data: {
          totalPoints: { increment: pointsGiven },
        },
      }),
      // 投稿者にポイント付与
      prisma.userStats.update({
        where: { userId: post.userId },
        data: {
          totalReactionsReceived: { increment: 1 },
          totalPoints: { increment: pointsReceived },
        },
      }),
    ]);

    // 投稿者のレーティング更新
    const postOwnerStats = await prisma.userStats.findUnique({
      where: { userId: post.userId },
    });
    if (postOwnerStats) {
      const newTier = await calculateRatingTier(postOwnerStats.totalPoints);
      if (newTier !== postOwnerStats.ratingTier) {
        await prisma.user.update({
          where: { id: post.userId },
          data: { ratingTier: newTier },
        });
        await prisma.userStats.update({
          where: { userId: post.userId },
          data: { ratingTier: newTier },
        });
      }
    }

    // リアクション集計を取得
    const allReactions = await prisma.reaction.findMany({
      where: { postId },
    });
    const reactionCounts: Record<string, number> = {};
    for (const reaction of allReactions) {
      reactionCounts[reaction.reactionType] = (reactionCounts[reaction.reactionType] || 0) + 1;
    }

    return NextResponse.json({
      success: true,
      data: {
        reactions: reactionCounts,
        pointsEarned: pointsGiven,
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
    console.error("Add reaction error:", error);
    return NextResponse.json(
      { success: false, error: { code: "INTERNAL_ERROR", message: "サーバーエラーが発生しました" } },
      { status: 500 }
    );
  }
}

// DELETE: リアクション削除
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const postId = parseInt(id);
    const user = await getCurrentUser();

    if (!user) {
      return NextResponse.json(
        { success: false, error: { code: "UNAUTHORIZED", message: "認証が必要です" } },
        { status: 401 }
      );
    }

    const { searchParams } = new URL(request.url);
    const reactionType = searchParams.get("type");

    if (!reactionType || !["like", "cheer", "cool", "cute"].includes(reactionType)) {
      return NextResponse.json(
        { success: false, error: { code: "VALIDATION_ERROR", message: "無効なリアクションタイプです" } },
        { status: 400 }
      );
    }

    const reaction = await prisma.reaction.findUnique({
      where: {
        userId_postId_reactionType: {
          userId: user.id,
          postId,
          reactionType,
        },
      },
    });

    if (!reaction) {
      return NextResponse.json(
        { success: false, error: { code: "NOT_FOUND", message: "リアクションが見つかりません" } },
        { status: 404 }
      );
    }

    await prisma.reaction.delete({
      where: { id: reaction.id },
    });

    // リアクション集計を取得
    const allReactions = await prisma.reaction.findMany({
      where: { postId },
    });
    const reactionCounts: Record<string, number> = {};
    for (const r of allReactions) {
      reactionCounts[r.reactionType] = (reactionCounts[r.reactionType] || 0) + 1;
    }

    return NextResponse.json({
      success: true,
      data: {
        reactions: reactionCounts,
      },
    });
  } catch (error) {
    console.error("Delete reaction error:", error);
    return NextResponse.json(
      { success: false, error: { code: "INTERNAL_ERROR", message: "サーバーエラーが発生しました" } },
      { status: 500 }
    );
  }
}
