import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { hashPassword, signToken } from "@/lib/auth";
import { z } from "zod";
import { cookies } from "next/headers";

const signupSchema = z.object({
  username: z
    .string()
    .min(3, "ユーザー名は3文字以上で入力してください")
    .max(20, "ユーザー名は20文字以内で入力してください")
    .regex(/^[a-zA-Z0-9_]+$/, "ユーザー名は英数字とアンダースコアのみ使用可能です"),
  displayName: z
    .string()
    .min(1, "表示名を入力してください")
    .max(50, "表示名は50文字以内で入力してください"),
  email: z.string().email("有効なメールアドレスを入力してください"),
  password: z.string().min(8, "パスワードは8文字以上で入力してください"),
});

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const validatedData = signupSchema.parse(body);

    // 重複チェック
    const existingUser = await prisma.user.findFirst({
      where: {
        OR: [
          { username: validatedData.username },
          { email: validatedData.email },
        ],
      },
    });

    if (existingUser) {
      if (existingUser.username === validatedData.username) {
        return NextResponse.json(
          { success: false, error: { code: "USERNAME_EXISTS", message: "このユーザー名は既に使用されています" } },
          { status: 400 }
        );
      }
      return NextResponse.json(
        { success: false, error: { code: "EMAIL_EXISTS", message: "このメールアドレスは既に使用されています" } },
        { status: 400 }
      );
    }

    // ユーザー作成
    const passwordHash = await hashPassword(validatedData.password);
    const user = await prisma.user.create({
      data: {
        username: validatedData.username,
        displayName: validatedData.displayName,
        email: validatedData.email,
        passwordHash,
        stats: {
          create: {},
        },
      },
      include: {
        stats: true,
      },
    });

    // JWTトークン生成
    const token = await signToken({
      userId: user.id,
      username: user.username,
      email: user.email,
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
          id: user.id,
          username: user.username,
          displayName: user.displayName,
          email: user.email,
          avatarUrl: user.avatarUrl,
          bio: user.bio,
          ratingTier: user.ratingTier,
          createdAt: user.createdAt,
        },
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
    console.error("Signup error:", error);
    return NextResponse.json(
      { success: false, error: { code: "INTERNAL_ERROR", message: "サーバーエラーが発生しました" } },
      { status: 500 }
    );
  }
}
