import { prisma } from "./prisma";

// レーダーチャート用の特性スコア（0-100）
export interface UserRadarScores {
  walk: number;      // 歩数力
  social: number;    // 交流力（送信リアクション）
  stamina: number;   // 継続力（スロット消費率）
  charisma: number;  // 影響力（受信リアクション）
  log: number;       // 記録力（投稿数）
}

// スコアの基準値（これを超えると100点）
const SCORE_THRESHOLDS = {
  walk: 500000,      // 50万歩で100点
  social: 500,       // 500リアクション送信で100点
  stamina: 100,      // 継続日数100日で100点
  charisma: 1000,    // 1000リアクション受信で100点
  log: 200,          // 200投稿で100点
};

// 値を0-100のスコアに正規化
function normalizeScore(value: number, threshold: number): number {
  return Math.min(Math.round((value / threshold) * 100), 100);
}

// ユーザーのレーダーチャートスコアを計算
export async function calculateRadarScores(userId: number): Promise<UserRadarScores> {
  // ユーザー統計を取得
  const stats = await prisma.userStats.findUnique({
    where: { userId },
  });

  if (!stats) {
    return { walk: 0, social: 0, stamina: 0, charisma: 0, log: 0 };
  }

  // 送信したリアクション数を取得
  const sentReactions = await prisma.reaction.count({
    where: { userId },
  });

  // 歩数記録のある日数を取得（継続力の指標）
  const activeDays = await prisma.dailySteps.count({
    where: { userId, stepCount: { gt: 0 } },
  });

  return {
    walk: normalizeScore(stats.totalSteps, SCORE_THRESHOLDS.walk),
    social: normalizeScore(sentReactions, SCORE_THRESHOLDS.social),
    stamina: normalizeScore(activeDays, SCORE_THRESHOLDS.stamina),
    charisma: normalizeScore(stats.totalReactionsReceived, SCORE_THRESHOLDS.charisma),
    log: normalizeScore(stats.totalPosts, SCORE_THRESHOLDS.log),
  };
}

// 直近7日間の歩数データを取得
export async function getWeeklyStepData(userId: number): Promise<{ date: string; steps: number }[]> {
  const now = new Date();
  const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
  weekAgo.setHours(0, 0, 0, 0);

  const dailySteps = await prisma.dailySteps.findMany({
    where: {
      userId,
      stepDate: { gte: weekAgo },
    },
    orderBy: { stepDate: "asc" },
  });

  // 7日分のデータを生成（データがない日は0）
  const result: { date: string; steps: number }[] = [];
  for (let i = 6; i >= 0; i--) {
    const date = new Date(now.getTime() - i * 24 * 60 * 60 * 1000);
    date.setHours(0, 0, 0, 0);
    const dateStr = date.toLocaleDateString("ja-JP", { month: "short", day: "numeric" });
    
    const dayData = dailySteps.find(d => {
      const dDate = new Date(d.stepDate);
      dDate.setHours(0, 0, 0, 0);
      return dDate.getTime() === date.getTime();
    });
    
    result.push({
      date: dateStr,
      steps: dayData?.stepCount ?? 0,
    });
  }

  return result;
}

// 直近30日間のヒートマップデータを取得
export async function getMonthlyHeatmapData(userId: number): Promise<{ date: string; level: number }[]> {
  const now = new Date();
  const monthAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
  monthAgo.setHours(0, 0, 0, 0);

  const dailySteps = await prisma.dailySteps.findMany({
    where: {
      userId,
      stepDate: { gte: monthAgo },
    },
    orderBy: { stepDate: "asc" },
  });

  // 30日分のデータを生成
  const result: { date: string; level: number }[] = [];
  for (let i = 29; i >= 0; i--) {
    const date = new Date(now.getTime() - i * 24 * 60 * 60 * 1000);
    date.setHours(0, 0, 0, 0);
    const dateStr = date.toISOString().split("T")[0];
    
    const dayData = dailySteps.find(d => {
      const dDate = new Date(d.stepDate);
      dDate.setHours(0, 0, 0, 0);
      return dDate.getTime() === date.getTime();
    });
    
    // 歩数を0-4のレベルに変換
    let level = 0;
    if (dayData) {
      const steps = dayData.stepCount;
      if (steps >= 15000) level = 4;
      else if (steps >= 10000) level = 3;
      else if (steps >= 5000) level = 2;
      else if (steps > 0) level = 1;
    }
    
    result.push({ date: dateStr, level });
  }

  return result;
}

// ユーザータイプを判定（レーダーチャートの偏りから）
export function getUserType(scores: UserRadarScores): { type: string; description: string; emoji: string } {
  const { walk, social, stamina, charisma, log } = scores;
  
  // 最も高いスコアを特定
  const maxScore = Math.max(walk, social, stamina, charisma, log);
  
  if (maxScore === 0) {
    return { type: "はじまりの旅人", description: "これから歩き出す新人", emoji: "🌱" };
  }
  
  // バランス型（全スコアが近い）
  const avg = (walk + social + stamina + charisma + log) / 5;
  const variance = Math.sqrt(
    [(walk - avg) ** 2, (social - avg) ** 2, (stamina - avg) ** 2, (charisma - avg) ** 2, (log - avg) ** 2]
      .reduce((a, b) => a + b, 0) / 5
  );
  
  if (variance < 15 && avg > 30) {
    return { type: "バランサー", description: "全ての能力をバランス良く持つ達人", emoji: "⚖️" };
  }
  
  // 特化型
  if (walk === maxScore && walk > 50) {
    return { type: "鉄脚ウォーカー", description: "とにかく歩く！歩数は正義", emoji: "🦿" };
  }
  if (social === maxScore && social > 50) {
    return { type: "ソーシャルバタフライ", description: "みんなを応援するのが大好き", emoji: "🦋" };
  }
  if (stamina === maxScore && stamina > 50) {
    return { type: "継続の鬼", description: "コツコツ続ける忍耐力の持ち主", emoji: "🔥" };
  }
  if (charisma === maxScore && charisma > 50) {
    return { type: "カリスマウォーカー", description: "みんなから愛される人気者", emoji: "✨" };
  }
  if (log === maxScore && log > 50) {
    return { type: "ライフログマスター", description: "記録することに情熱を注ぐ", emoji: "📝" };
  }
  
  return { type: "成長中", description: "まだまだこれから！", emoji: "🚶" };
}
