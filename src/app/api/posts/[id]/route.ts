import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAuthUser, getCurrentUser } from "@/lib/auth";

// GET: 投稿詳細取得
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const postId = parseInt(id);
    const authUser = await getAuthUser();

    const post = await prisma.post.findUnique({
      where: { id: postId },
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

    if (!post) {
      return NextResponse.json(
        { success: false, error: { code: "POST_NOT_FOUND", message: "投稿が見つかりません" } },
        { status: 404 }
      );
    }

    // リアクション集計
    const reactionCounts: Record<string, number> = {};
    const myReactions: string[] = [];

    for (const reaction of post.reactions) {
      reactionCounts[reaction.reactionType] = (reactionCounts[reaction.reactionType] || 0) + 1;
      if (authUser && reaction.userId === authUser.userId) {
        myReactions.push(reaction.reactionType);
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
          stepCount: post.stepCount,
          slotUsed: post.slotUsed,
          reactions: reactionCounts,
          myReactions,
          createdAt: post.createdAt.toISOString(),
        },
      },
    });
  } catch (error) {
    console.error("Get post error:", error);
    return NextResponse.json(
      { success: false, error: { code: "INTERNAL_ERROR", message: "サーバーエラーが発生しました" } },
      { status: 500 }
    );
  }
}

// DELETE: 投稿削除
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

    const post = await prisma.post.findUnique({
      where: { id: postId },
    });

    if (!post) {
      return NextResponse.json(
        { success: false, error: { code: "POST_NOT_FOUND", message: "投稿が見つかりません" } },
        { status: 404 }
      );
    }

    if (post.userId !== user.id) {
      return NextResponse.json(
        { success: false, error: { code: "FORBIDDEN", message: "この投稿を削除する権限がありません" } },
        { status: 403 }
      );
    }

    await prisma.post.delete({
      where: { id: postId },
    });

    return NextResponse.json({
      success: true,
      data: { message: "投稿を削除しました" },
    });
  } catch (error) {
    console.error("Delete post error:", error);
    return NextResponse.json(
      { success: false, error: { code: "INTERNAL_ERROR", message: "サーバーエラーが発生しました" } },
      { status: 500 }
    );
  }
}
