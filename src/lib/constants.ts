// クライアントサイドで使用可能な定数

// レーティングティアの日本語名
export const RATING_TIER_NAMES: Record<string, string> = {
  walker: "散歩人",
  traveler: "旅人",
  adventurer: "冒険家",
  iron_legs: "鉄脚の聖者",
  legend: "レジェンド",
};

// レーティングティアのアイコン
export const RATING_TIER_ICONS: Record<string, string> = {
  walker: "🚶",
  traveler: "🧳",
  adventurer: "⛰️",
  iron_legs: "🦿",
  legend: "👑",
};

// デフォルト設定値（クライアント用）
export const DEFAULT_STEPS_PER_SLOT = 1000;
export const DEFAULT_MAX_SLOTS_PER_DAY = 20;
export const DEFAULT_MAX_CONTENT_LENGTH = 280;
