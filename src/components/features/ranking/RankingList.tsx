"use client";

import { Crown, Medal, Award, Trophy, Flame, Footprints, MessageCircle, Star, User, Sparkles } from "lucide-react";
import { Avatar } from "@/components/ui/Avatar";
import { RatingBadge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import { cn } from "@/lib/utils";
import Link from "next/link";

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

interface RankingListProps {
  ranking: RankingItem[];
  type: "steps" | "reactions" | "posts" | "points";
  currentUserId?: number;
}

const typeConfig = {
  steps: {
    icon: Footprints,
    color: "text-emerald-600",
    bgColor: "bg-emerald-50",
    gradient: "from-emerald-500 to-teal-600",
    title: "歩数王ランキング",
  },
  reactions: {
    icon: Star,
    color: "text-amber-500",
    bgColor: "bg-amber-50",
    gradient: "from-amber-500 to-orange-500",
    title: "スターランキング",
  },
  posts: {
    icon: MessageCircle,
    color: "text-blue-600",
    bgColor: "bg-blue-50",
    gradient: "from-blue-500 to-indigo-600",
    title: "投稿王ランキング",
  },
  points: {
    icon: Trophy,
    color: "text-violet-600",
    bgColor: "bg-violet-50",
    gradient: "from-violet-500 to-purple-600",
    title: "ポイントランキング",
  },
};

function RankBadge({ rank }: { rank: number }) {
  if (rank === 1) {
    return (
      <div className="w-12 h-12 flex items-center justify-center bg-gradient-to-br from-yellow-400 via-amber-400 to-orange-500 rounded-2xl shadow-lg shadow-amber-200/50 rotate-3">
        <Crown className="w-6 h-6 text-white drop-shadow" />
      </div>
    );
  }
  if (rank === 2) {
    return (
      <div className="w-11 h-11 flex items-center justify-center bg-gradient-to-br from-slate-300 via-gray-300 to-slate-400 rounded-xl shadow-md">
        <Medal className="w-5 h-5 text-white" />
      </div>
    );
  }
  if (rank === 3) {
    return (
      <div className="w-11 h-11 flex items-center justify-center bg-gradient-to-br from-orange-400 via-amber-500 to-orange-600 rounded-xl shadow-md">
        <Award className="w-5 h-5 text-white" />
      </div>
    );
  }
  return (
    <div className="w-10 h-10 flex items-center justify-center bg-gray-100 rounded-xl text-gray-500 font-bold text-sm">
      {rank}
    </div>
  );
}

function RankingRow({ item, type, isCurrentUser }: { item: RankingItem; type: RankingListProps["type"]; isCurrentUser: boolean }) {
  const config = typeConfig[type];
  const Icon = config.icon;
  const isTop3 = item.rank <= 3;

  return (
    <div
      className={cn(
        "flex items-center gap-4 p-4 rounded-2xl transition-all relative group",
        isTop3
          ? "bg-white border-2 border-gray-100 shadow-sm hover:shadow-lg"
          : "bg-white/60 hover:bg-white hover:shadow-md",
        item.rank === 1 && "border-amber-200 bg-gradient-to-r from-amber-50/50 to-white",
        item.rank === 2 && "border-slate-200 bg-gradient-to-r from-slate-50/50 to-white",
        item.rank === 3 && "border-orange-200 bg-gradient-to-r from-orange-50/50 to-white",
        isCurrentUser && "ring-2 ring-blue-400 bg-gradient-to-r from-blue-50 to-indigo-50/50 border-blue-200"
      )}
    >
      {/* 自分バッジ */}
      {isCurrentUser && (
        <div className="absolute -top-2.5 right-4 px-3 py-1 bg-gradient-to-r from-blue-500 to-indigo-600 text-white text-xs font-bold rounded-full shadow-lg flex items-center gap-1.5">
          <User className="w-3 h-3" />
          あなた
        </div>
      )}

      <RankBadge rank={item.rank} />

      <Link href={`/profile/${item.user.username}`} className="flex items-center gap-3 flex-1 min-w-0">
        <div className="relative">
          <Avatar
            src={item.user.avatarUrl}
            alt={item.user.displayName}
            size={isTop3 ? "md" : "sm"}
          />
          {item.rank === 1 && (
            <div className="absolute -bottom-1 -right-1 w-5 h-5 bg-gradient-to-br from-amber-400 to-orange-500 rounded-full flex items-center justify-center">
              <Sparkles className="w-3 h-3 text-white" />
            </div>
          )}
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <span
              className={cn(
                "font-bold truncate",
                isTop3 ? "text-lg text-gray-900" : "text-sm text-gray-700",
                isCurrentUser && "text-blue-700",
                item.rank === 1 && "text-amber-900"
              )}
            >
              {item.user.displayName}
            </span>
            <RatingBadge tier={item.user.ratingTier} showName={false} />
          </div>
          <span className="text-xs text-gray-400">@{item.user.username}</span>
        </div>
      </Link>

      <div className={cn(
        "flex items-center gap-2 px-4 py-2 rounded-xl",
        isTop3 ? config.bgColor : "bg-gray-50"
      )}>
        <Icon className={cn("w-4 h-4", config.color, isTop3 && "w-5 h-5")} />
        <span className={cn(
          "font-bold",
          config.color,
          isTop3 ? "text-xl" : "text-sm"
        )}>
          {item.value.toLocaleString()}
        </span>
        <span className="text-xs text-gray-400">{item.label}</span>
      </div>
    </div>
  );
}

export function RankingList({ ranking, type, currentUserId }: RankingListProps) {
  if (ranking.length === 0) {
    return (
      <Card className="p-12 text-center">
        <Trophy className="w-12 h-12 mx-auto mb-4 text-gray-300" />
        <p className="text-gray-500 font-medium">ランキングデータがありません</p>
        <p className="text-gray-400 text-sm mt-1">もっと歩いてランキングに参加しよう！</p>
      </Card>
    );
  }

  return (
    <div className="space-y-3">
      {ranking.map((item) => (
        <RankingRow
          key={`${item.rank}-${item.user.id}`}
          item={item}
          type={type}
          isCurrentUser={currentUserId !== undefined && item.user.id === currentUserId}
        />
      ))}
    </div>
  );
}

// 自分の順位カード（リッチ版）
interface MyRankCardProps {
  rank: number;
  value: number;
  label: string;
  type: "steps" | "reactions" | "posts" | "points";
}

export function MyRankCard({ rank, value, label, type }: MyRankCardProps) {
  const config = typeConfig[type];
  const Icon = config.icon;

  return (
    <div className={cn(
      "relative overflow-hidden rounded-3xl p-6 text-white shadow-xl",
      "bg-gradient-to-br",
      config.gradient
    )}>
      {/* 背景装飾 */}
      <div className="absolute top-0 right-0 opacity-10">
        <Icon className="w-40 h-40 -mt-8 -mr-8" />
      </div>
      <div className="absolute bottom-0 left-0 w-32 h-32 bg-white/5 rounded-full -mb-16 -ml-16" />
      <div className="absolute top-1/2 right-1/4 w-16 h-16 bg-white/10 rounded-full blur-2xl" />

      <div className="relative z-10 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className="p-3 bg-white/20 backdrop-blur-sm rounded-2xl">
            <User className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-medium text-white/70 uppercase tracking-wider">Your Ranking</p>
            <p className="text-5xl font-black flex items-baseline gap-1">
              {rank}<span className="text-2xl font-bold text-white/80">位</span>
            </p>
          </div>
        </div>

        <div className="text-right">
          <div className="flex items-center gap-2 justify-end">
            <Icon className="w-6 h-6 text-white/80" />
            <span className="text-3xl font-black">{value.toLocaleString()}</span>
          </div>
          <p className="text-sm text-white/70 mt-1">{label}</p>
        </div>
      </div>
    </div>
  );
}

// 殿堂入りユーザーカード
interface LegendCardProps {
  legends: RankingUser[];
}

export function LegendsCard({ legends }: LegendCardProps) {
  if (legends.length === 0) return null;

  return (
    <div className="relative overflow-hidden rounded-3xl p-6 bg-gradient-to-br from-amber-50 via-yellow-50 to-orange-50 border-2 border-amber-200/50">
      {/* 背景装飾 */}
      <div className="absolute top-0 right-0 opacity-5">
        <Trophy className="w-48 h-48 -mt-12 -mr-12" />
      </div>

      <div className="relative z-10">
        <div className="flex items-center gap-3 mb-5">
          <div className="p-2.5 bg-gradient-to-br from-amber-500 to-orange-500 rounded-xl shadow-lg shadow-amber-200/50">
            <Trophy className="w-5 h-5 text-white" />
          </div>
          <div>
            <h3 className="font-bold text-lg text-amber-900">殿堂入り</h3>
            <p className="text-xs text-amber-600">鉄脚の聖者たち</p>
          </div>
        </div>

        <div className="flex flex-wrap gap-3">
          {legends.map((user) => (
            <Link
              key={user.id}
              href={`/profile/${user.username}`}
              className="flex items-center gap-3 px-4 py-3 bg-white/80 backdrop-blur-sm rounded-2xl border border-amber-200 hover:shadow-lg hover:-translate-y-0.5 transition-all"
            >
              <div className="relative">
                <Avatar src={user.avatarUrl} alt={user.displayName} size="sm" />
                <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-gradient-to-br from-amber-400 to-orange-500 rounded-full flex items-center justify-center">
                  <Flame className="w-2.5 h-2.5 text-white" />
                </div>
              </div>
              <div>
                <span className="font-bold text-sm text-gray-900 block">{user.displayName}</span>
                <span className="text-xs text-gray-500">@{user.username}</span>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
