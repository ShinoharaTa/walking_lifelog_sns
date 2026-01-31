import { prisma } from "./prisma";

// デフォルト設定値
export const DEFAULT_CONFIG = {
  steps_per_slot: 1000,
  max_slots_per_day: 20,
  points_per_step: 0.1,
  points_per_post: 50,
  points_per_reaction_given: 5,
  points_per_reaction_received: 10,
  rating_tiers: JSON.stringify({
    walker: 0,
    traveler: 1000,
    adventurer: 5000,
    iron_legs: 20000,
    legend: 100000,
  }),
  max_content_length: 280,
};

// 設定キャッシュ
let configCache: Record<string, string> | null = null;

export async function loadConfig(): Promise<Record<string, string>> {
  if (configCache) return configCache;

  const configs = await prisma.appConfig.findMany();
  configCache = {};

  for (const config of configs) {
    configCache[config.configKey] = config.configValue;
  }

  // デフォルト値でマージ
  for (const [key, value] of Object.entries(DEFAULT_CONFIG)) {
    if (!(key in configCache)) {
      configCache[key] = String(value);
    }
  }

  return configCache;
}

export function clearConfigCache(): void {
  configCache = null;
}

export async function getConfig(key: string): Promise<string | undefined> {
  const config = await loadConfig();
  return config[key];
}

export async function getConfigNumber(key: string): Promise<number> {
  const value = await getConfig(key);
  return value ? parseFloat(value) : 0;
}

export async function getConfigInt(key: string): Promise<number> {
  const value = await getConfig(key);
  return value ? parseInt(value, 10) : 0;
}

// スロット計算
export async function calculateSlots(stepCount: number): Promise<number> {
  const stepsPerSlot = await getConfigInt("steps_per_slot");
  const maxSlots = await getConfigInt("max_slots_per_day");
  const calculated = Math.floor(stepCount / stepsPerSlot);
  return Math.min(calculated, maxSlots);
}

// 歩数ポイント計算
export async function calculateStepPoints(stepCount: number): Promise<number> {
  const pointsPerStep = await getConfigNumber("points_per_step");
  return Math.floor(stepCount * pointsPerStep);
}

// レーティング計算
export async function calculateRatingTier(totalPoints: number): Promise<string> {
  const tiersJson = await getConfig("rating_tiers");
  const tiers: Record<string, number> = tiersJson
    ? JSON.parse(tiersJson)
    : JSON.parse(DEFAULT_CONFIG.rating_tiers);

  // ポイントの降順でソート
  const sortedTiers = Object.entries(tiers).sort((a, b) => b[1] - a[1]);

  for (const [tierName, threshold] of sortedTiers) {
    if (totalPoints >= threshold) {
      return tierName;
    }
  }

  return "walker";
}

// クライアントサイドの定数は constants.ts からインポート
export { RATING_TIER_NAMES, RATING_TIER_ICONS } from "./constants";
