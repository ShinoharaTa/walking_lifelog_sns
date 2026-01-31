import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { signToken, hashPassword } from "@/lib/auth";
import { z } from "zod";
import { cookies } from "next/headers";

// デモモード: 認証をスキップして常にOwnerユーザーを返す
const DEMO_MODE = true;

const loginSchema = z.object({
  email: z.string().email("有効なメールアドレスを入力してください"),
  password: z.string().min(1, "パスワードを入力してください"),
});

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    // バリデーションは形式的に行う（デモ用）
    loginSchema.parse(body);

    // デモモード: 常にOwnerユーザーを返す
    if (DEMO_MODE) {
      // Ownerユーザーを取得（なければ作成）
      let owner = await prisma.user.findUnique({
        where: { username: "owner" },
        include: { stats: true },
      });

      if (!owner) {
        // Ownerが存在しない場合は作成
        const passwordHash = await hashPassword("123456789qwertyuio");
        owner = await prisma.user.create({
          data: {
            username: "owner",
            displayName: "Owner",
            email: "owner@demo.local",
            passwordHash,
            bio: "デモ用のメインユーザーです。歩いて、投稿して、楽しもう！🚶",
            ratingTier: "adventurer",
            stats: {
              create: {
                totalSteps: 15000,
                totalPosts: 0,
                totalReactionsReceived: 0,
                totalPoints: 8500,
                ratingTier: "adventurer",
              },
            },
          },
          include: { stats: true },
        });
      }

      // JWTトークン生成
      const token = await signToken({
        userId: owner.id,
        username: owner.username,
        email: owner.email,
      });

      // Cookieに保存
      const cookieStore = await cookies();
      cookieStore.set("token", token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        maxAge: 60 * 60 * 24 * 7, // 7日
        path: "/",
      });

      return NextResponse.json({
        success: true,
        data: {
          user: {
            id: owner.id,
            username: owner.username,
            displayName: owner.displayName,
            email: owner.email,
            avatarUrl: owner.avatarUrl,
            bio: owner.bio,
            ratingTier: owner.ratingTier,
            createdAt: owner.createdAt,
          },
          stats: owner.stats,
        },
      });
    }

    // 以下は通常モード用（デモでは実行されない）
    return NextResponse.json({
      success: false,
      error: { code: "DEMO_MODE_OFF", message: "デモモードが無効です" },
    }, { status: 403 });

  } catch (error) {
    if (error instanceof z.ZodError) {
      const issues = error.issues as { message: string }[];
      return NextResponse.json(
        { success: false, error: { code: "VALIDATION_ERROR", message: issues[0]?.message || "バリデーションエラー" } },
        { status: 400 }
      );
    }
    console.error("Login error:", error);
    return NextResponse.json(
      { success: false, error: { code: "INTERNAL_ERROR", message: "サーバーエラーが発生しました" } },
      { status: 500 }
    );
  }
}
