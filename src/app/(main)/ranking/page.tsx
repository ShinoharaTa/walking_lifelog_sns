"use client";

import { useState, useEffect } from "react";
import { RankingList, LegendsCard, MyRankCard } from "@/components/features/ranking/RankingList";
import { Footprints, Star, MessageCircle, Trophy, Calendar, Loader2, Crown, TrendingUp } from "lucide-react";
import { cn } from "@/lib/utils";
import { useAuth } from "@/contexts/AuthContext";

type Period = "daily" | "weekly" | "monthly" | "all";
type RankingType = "steps" | "reactions" | "posts" | "points";

interface RankingUser {
  id: number;
  username: string;
  displayName: string;
  avatarUrl: string | null;
  ratingTier: string;
}

interface RankingItem {
  rank: number;
  user: RankingUser;
  value: number;
  label: string;
}

interface MyRank {
  rank: number;
  value: number;
  label: string;
}

interface RankingData {
  ranking: RankingItem[];
  legends: RankingUser[];
  myRank: MyRank | null;
  period: Period;
  type: RankingType;
}

const periodTabs = [
  { value: "daily", label: "デイリー", shortLabel: "日", icon: Calendar },
  { value: "weekly", label: "ウィークリー", shortLabel: "週", icon: Calendar },
  { value: "monthly", label: "マンスリー", shortLabel: "月", icon: Calendar },
  { value: "all", label: "累計", shortLabel: "全", icon: Trophy },
] as const;

const typeTabs = [
  { value: "steps", label: "歩数王", icon: Footprints, gradient: "from-emerald-500 to-teal-600", bg: "bg-emerald-50", text: "text-emerald-700" },
  { value: "reactions", label: "スター", icon: Star, gradient: "from-amber-500 to-orange-500", bg: "bg-amber-50", text: "text-amber-700" },
  { value: "posts", label: "投稿王", icon: MessageCircle, gradient: "from-blue-500 to-indigo-600", bg: "bg-blue-50", text: "text-blue-700" },
  { value: "points", label: "ポイント", icon: Trophy, gradient: "from-violet-500 to-purple-600", bg: "bg-violet-50", text: "text-violet-700" },
] as const;

export default function RankingPage() {
  const { user } = useAuth();
  const [period, setPeriod] = useState<Period>("weekly");
  const [type, setType] = useState<RankingType>("steps");
  const [data, setData] = useState<RankingData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchRanking() {
      setIsLoading(true);
      setError(null);

      try {
        const res = await fetch(`/api/ranking?type=${type}&period=${period}&limit=20`);
        const json = await res.json();

        if (!res.ok || !json.success) {
          throw new Error(json.error?.message || "ランキングの取得に失敗しました");
        }

        setData(json.data);
      } catch (err) {
        setError(err instanceof Error ? err.message : "エラーが発生しました");
      } finally {
        setIsLoading(false);
      }
    }

    fetchRanking();
  }, [period, type]);

  const currentTypeConfig = typeTabs.find((t) => t.value === type);

  return (
    <div className="space-y-6 page-transition">
      {/* ヘッダー */}
      <div className="text-center py-6">
        <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-br from-amber-400 via-yellow-400 to-orange-500 rounded-2xl shadow-lg shadow-amber-200/50 mb-4">
          <Crown className="w-8 h-8 text-white" />
        </div>
        <h1 className="text-3xl font-black text-gray-900">
          ランキング
        </h1>
        <p className="text-gray-500 mt-2 flex items-center justify-center gap-2">
          <TrendingUp className="w-4 h-4" />
          歩いて、投稿して、トップを目指そう！
        </p>
      </div>

      {/* 期間タブ（セグメントコントロール風） */}
      <div className="bg-gray-100 p-1.5 rounded-2xl">
        <div className="flex gap-1">
          {periodTabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = period === tab.value;

            return (
              <button
                key={tab.value}
                onClick={() => setPeriod(tab.value)}
                className={cn(
                  "flex-1 flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl text-sm font-semibold transition-all",
                  isActive
                    ? "bg-white text-gray-900 shadow-md"
                    : "text-gray-500 hover:text-gray-700"
                )}
              >
                <span className="hidden sm:inline">{tab.label}</span>
                <span className="sm:hidden">{tab.shortLabel}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* タイプタブ（カード風） */}
      <div className="grid grid-cols-4 gap-2 sm:gap-3">
        {typeTabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = type === tab.value;

          return (
            <button
              key={tab.value}
              onClick={() => setType(tab.value)}
              className={cn(
                "flex flex-col items-center gap-2 p-3 sm:p-4 rounded-2xl text-sm font-semibold transition-all border-2",
                isActive
                  ? `bg-gradient-to-br ${tab.gradient} text-white border-transparent shadow-lg scale-105`
                  : `${tab.bg} ${tab.text} border-transparent hover:border-gray-200 hover:shadow-md`
              )}
            >
              <Icon className={cn("w-5 h-5 sm:w-6 sm:h-6")} />
              <span className="text-xs sm:text-sm">{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* 自分の順位カード */}
      {data?.myRank && (
        <MyRankCard
          rank={data.myRank.rank}
          value={data.myRank.value}
          label={data.myRank.label}
          type={type}
        />
      )}

      {/* 殿堂入り */}
      {data?.legends && data.legends.length > 0 && (
        <LegendsCard legends={data.legends} />
      )}

      {/* ランキング表示 */}
      {isLoading ? (
        <div className="flex flex-col items-center justify-center py-16 gap-4">
          <div className="w-12 h-12 bg-gray-100 rounded-2xl flex items-center justify-center">
            <Loader2 className="w-6 h-6 text-gray-400 animate-spin" />
          </div>
          <p className="text-gray-500">読み込み中...</p>
        </div>
      ) : error ? (
        <div className="p-8 text-center bg-red-50 rounded-2xl border border-red-200">
          <p className="text-red-600">{error}</p>
        </div>
      ) : data ? (
        <div className="space-y-4">
          {/* ランキングヘッダー */}
          <div className="flex items-center gap-3">
            {currentTypeConfig && (
              <div className={cn(
                "p-2.5 rounded-xl bg-gradient-to-br",
                currentTypeConfig.gradient
              )}>
                <currentTypeConfig.icon className="w-5 h-5 text-white" />
              </div>
            )}
            <div>
              <h2 className="text-xl font-bold text-gray-900">
                {currentTypeConfig?.label}ランキング
              </h2>
              <p className="text-sm text-gray-500">
                {periodTabs.find((p) => p.value === period)?.label} • {data.ranking.length}人
              </p>
            </div>
          </div>

          <RankingList
            ranking={data.ranking}
            type={type}
            currentUserId={user?.id}
          />
        </div>
      ) : null}
    </div>
  );
}
