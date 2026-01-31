import { compare, hash } from "bcryptjs";
import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
import { prisma } from "./prisma";

// デモモード: 認証をスキップして常にOwnerユーザーを返す
const DEMO_MODE = true;

const JWT_SECRET = new TextEncoder().encode(
  process.env.JWT_SECRET || "your-secret-key-change-in-production"
);

export interface JWTPayload {
  userId: number;
  username: string;
  email: string;
}

// パスワードをハッシュ化
export async function hashPassword(password: string): Promise<string> {
  return hash(password, 12);
}

// パスワードを検証
export async function verifyPassword(
  password: string,
  hashedPassword: string
): Promise<boolean> {
  return compare(password, hashedPassword);
}

// JWTトークンを生成
export async function signToken(payload: JWTPayload): Promise<string> {
  return new SignJWT(payload as unknown as Record<string, unknown>)
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("7d")
    .sign(JWT_SECRET);
}

// JWTトークンを検証
export async function verifyToken(token: string): Promise<JWTPayload | null> {
  try {
    const { payload } = await jwtVerify(token, JWT_SECRET);
    return payload as unknown as JWTPayload;
  } catch {
    return null;
  }
}

// Cookie からトークンを取得して検証
export async function getAuthUser(): Promise<JWTPayload | null> {
  // デモモード: Cookieがあれば認証済みとして扱う
  if (DEMO_MODE) {
    const cookieStore = await cookies();
    const token = cookieStore.get("token")?.value;
    if (token) {
      // Ownerユーザーの情報を返す
      const owner = await prisma.user.findUnique({
        where: { username: "owner" },
      });
      if (owner) {
        return {
          userId: owner.id,
          username: owner.username,
          email: owner.email,
        };
      }
    }
    return null;
  }

  const cookieStore = await cookies();
  const token = cookieStore.get("token")?.value;

  if (!token) return null;

  return verifyToken(token);
}

// Cookie からユーザー情報を取得（DB確認付き）
export async function getCurrentUser() {
  // デモモード: Cookieがあれば常にOwnerを返す
  if (DEMO_MODE) {
    const cookieStore = await cookies();
    const token = cookieStore.get("token")?.value;
    
    if (!token) return null;

    // Ownerユーザーを取得
    const owner = await prisma.user.findUnique({
      where: { username: "owner" },
      include: {
        stats: true,
      },
    });

    if (!owner) {
      // Ownerが存在しない場合は作成
      const passwordHash = await hashPassword("123456789qwertyuio");
      return prisma.user.create({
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
        include: {
          stats: true,
        },
      });
    }

    return owner;
  }

  // 通常モード
  const authUser = await getAuthUser();
  if (!authUser) return null;

  const user = await prisma.user.findUnique({
    where: { id: authUser.userId },
    include: {
      stats: true,
    },
  });

  return user;
}

// 認証が必要なAPIで使用
export async function requireAuth() {
  const user = await getCurrentUser();
  if (!user) {
    throw new Error("Unauthorized");
  }
  return user;
}
