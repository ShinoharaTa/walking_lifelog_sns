"use client";

import { cn } from "@/lib/utils";
import { Avatar } from "@/components/ui/Avatar";
import { RatingBadge } from "@/components/ui/Badge";
import { Footprints, MessageSquare, Heart, Star, Sparkles, Crown, Flame } from "lucide-react";

interface UserType {
  type: string;
  description: string;
  emoji: string;
}

interface ProfileCardProps {
  user: {
    id: number;
    username: string;
    displayName: string;
    avatarUrl?: string | null;
    bio?: string | null;
    ratingTier: string;
  };
  stats: {
    totalSteps: number;
    totalPosts: number;
    totalReactionsReceived: number;
    totalPoints: number;
  };
  userType?: UserType;
  compact?: boolean;
}

// ティアに応じたカードスタイル（より洗練されたデザイン）
const tierStyles: Record<string, {
  cardClass: string;
  borderClass: string;
  glowClass: string;
  headerGradient: string;
  accentColor: string;
  iconBg: string;
}> = {
  walker: {
    cardClass: "bg-white",
    borderClass: "border-gray-200",
    glowClass: "",
    headerGradient: "from-gray-100 to-white",
    accentColor: "text-gray-600",
    iconBg: "bg-gray-100",
  },
  traveler: {
    cardClass: "bg-gradient-to-br from-white via-emerald-50/30 to-teal-50/50",
    borderClass: "border-emerald-200",
    glowClass: "shadow-lg shadow-emerald-100/50",
    headerGradient: "from-emerald-100 to-teal-50",
    accentColor: "text-emerald-600",
    iconBg: "bg-emerald-100",
  },
  adventurer: {
    cardClass: "bg-gradient-to-br from-amber-50/80 via-white to-orange-50/50",
    borderClass: "border-amber-300 border-2",
    glowClass: "shadow-xl shadow-amber-100/50",
    headerGradient: "from-amber-100 to-orange-50",
    accentColor: "text-amber-700",
    iconBg: "bg-amber-100",
  },
  iron_legs: {
    cardClass: "bg-gradient-to-br from-slate-100 via-white to-stone-100",
    borderClass: "border-slate-400 border-2",
    glowClass: "shadow-xl shadow-slate-200",
    headerGradient: "from-slate-200 to-stone-100",
    accentColor: "text-slate-700",
    iconBg: "bg-slate-200",
  },
  legend: {
    cardClass: "bg-gradient-to-br from-amber-100 via-yellow-50 to-orange-100",
    borderClass: "border-amber-400 border-2",
    glowClass: "shadow-2xl shadow-amber-200/70",
    headerGradient: "from-amber-200 via-yellow-100 to-orange-100",
    accentColor: "text-amber-800",
    iconBg: "bg-gradient-to-br from-amber-300 to-orange-300",
  },
};

const tierIcons: Record<string, { icon: React.ReactNode; badge: string }> = {
  walker: { icon: <Footprints className="w-5 h-5" />, badge: "🚶" },
  traveler: { icon: <Footprints className="w-5 h-5" />, badge: "🧳" },
  adventurer: { icon: <Flame className="w-5 h-5" />, badge: "⛰️" },
  iron_legs: { icon: <Sparkles className="w-5 h-5" />, badge: "🦿" },
  legend: { icon: <Crown className="w-5 h-5" />, badge: "👑" },
};

export function ProfileCard({ user, stats, userType, compact = false }: ProfileCardProps) {
  const style = tierStyles[user.ratingTier] || tierStyles.walker;
  const tierInfo = tierIcons[user.ratingTier] || tierIcons.walker;
  const isLegend = user.ratingTier === "legend";
  const isHighTier = ["adventurer", "iron_legs", "legend"].includes(user.ratingTier);

  if (compact) {
    return (
      <div
        className={cn(
          "relative rounded-2xl p-4 border overflow-hidden transition-all hover:shadow-lg",
          style.cardClass,
          style.borderClass,
          style.glowClass
        )}
      >
        <div className="relative flex items-center gap-3">
          <div className="relative">
            <Avatar
              src={user.avatarUrl}
              alt={user.displayName}
              size="lg"
            />
            {isHighTier && (
              <span className={cn(
                "absolute -top-1 -right-1 text-lg",
                isLegend && "animate-bounce"
              )}>
                {tierInfo.badge}
              </span>
            )}
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2">
              <span className="font-bold text-gray-900 truncate">
                {user.displayName}
              </span>
              <RatingBadge tier={user.ratingTier} showName={false} />
            </div>
            <p className="text-gray-500 text-sm">@{user.username}</p>
            {userType && (
              <p className="text-xs text-gray-600 mt-1">
                {userType.emoji} {userType.type}
              </p>
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      className={cn(
        "relative rounded-3xl border overflow-hidden transition-all",
        style.cardClass,
        style.borderClass,
        style.glowClass
      )}
    >
      {/* ヘッダー背景 */}
      <div className={cn(
        "absolute top-0 left-0 right-0 h-24 bg-gradient-to-br",
        style.headerGradient
      )} />

      {/* レジェンド用のオーラエフェクト */}
      {isLegend && (
        <>
          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-yellow-300/20 to-transparent animate-pulse pointer-events-none" />
          <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-bl from-orange-200/30 to-transparent rounded-full blur-2xl" />
        </>
      )}

      <div className="relative p-6 pt-16">
        {/* アバターとティアバッジ */}
        <div className="absolute -top-6 left-6">
          <div className="relative">
            <div className={cn(
              "ring-4 rounded-full",
              isLegend ? "ring-amber-300" : isHighTier ? "ring-white/80" : "ring-white"
            )}>
              <Avatar
                src={user.avatarUrl}
                alt={user.displayName}
                size="xl"
              />
            </div>
            {/* ティアアイコンバッジ */}
            <div className={cn(
              "absolute -bottom-1 -right-1 w-8 h-8 rounded-full flex items-center justify-center text-xl shadow-lg",
              style.iconBg,
              isLegend && "animate-bounce"
            )}>
              {tierInfo.badge}
            </div>
          </div>
        </div>

        {/* プロフィール情報 */}
        <div className="pt-8">
          <div className="flex items-start justify-between">
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className={cn(
                  "text-2xl font-bold",
                  isLegend ? "text-amber-900" : "text-gray-900"
                )}>
                  {user.displayName}
                </h2>
                <RatingBadge tier={user.ratingTier} />
              </div>
              <p className="text-gray-500 mt-0.5">@{user.username}</p>
            </div>

            {userType && (
              <div className={cn(
                "inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm font-medium",
                style.iconBg,
                style.accentColor
              )}>
                <span className="text-base">{userType.emoji}</span>
                <span>{userType.type}</span>
              </div>
            )}
          </div>

          {/* Bio */}
          {user.bio && (
            <p className="mt-4 text-gray-700 leading-relaxed">
              {user.bio}
            </p>
          )}

          {/* 統計グリッド */}
          <div className="mt-6 grid grid-cols-4 gap-3">
            <StatItem
              icon={<Footprints className="w-4 h-4" />}
              value={formatNumber(stats.totalSteps)}
              label="歩数"
              color="emerald"
              tier={user.ratingTier}
            />
            <StatItem
              icon={<MessageSquare className="w-4 h-4" />}
              value={stats.totalPosts.toString()}
              label="投稿"
              color="blue"
              tier={user.ratingTier}
            />
            <StatItem
              icon={<Heart className="w-4 h-4" />}
              value={formatNumber(stats.totalReactionsReceived)}
              label="リアク"
              color="rose"
              tier={user.ratingTier}
            />
            <StatItem
              icon={<Star className="w-4 h-4" />}
              value={formatNumber(stats.totalPoints)}
              label="ポイント"
              color="amber"
              tier={user.ratingTier}
            />
          </div>
        </div>
      </div>
    </div>
  );
}

function formatNumber(num: number): string {
  if (num >= 100000) {
    return (num / 10000).toFixed(1) + "万";
  }
  if (num >= 10000) {
    return (num / 10000).toFixed(1) + "万";
  }
  return num.toLocaleString();
}

const statColors: Record<string, { bg: string; text: string; icon: string }> = {
  emerald: { bg: "bg-emerald-50", text: "text-emerald-700", icon: "text-emerald-500" },
  blue: { bg: "bg-blue-50", text: "text-blue-700", icon: "text-blue-500" },
  rose: { bg: "bg-rose-50", text: "text-rose-700", icon: "text-rose-500" },
  amber: { bg: "bg-amber-50", text: "text-amber-700", icon: "text-amber-500" },
};

function StatItem({
  icon,
  value,
  label,
  color,
  tier,
}: {
  icon: React.ReactNode;
  value: string;
  label: string;
  color: string;
  tier: string;
}) {
  const isLegend = tier === "legend";
  const colorConfig = statColors[color] || statColors.emerald;

  return (
    <div
      className={cn(
        "text-center p-3 rounded-2xl transition-all hover:scale-105",
        isLegend ? "bg-gradient-to-br from-amber-100/80 to-orange-50/80" : colorConfig.bg
      )}
    >
      <div className={cn(
        "flex justify-center mb-1",
        isLegend ? "text-amber-600" : colorConfig.icon
      )}>
        {icon}
      </div>
      <p
        className={cn(
          "font-bold text-lg",
          isLegend ? "text-amber-800" : colorConfig.text
        )}
      >
        {value}
      </p>
      <p className="text-xs text-gray-500 mt-0.5">{label}</p>
    </div>
  );
}
