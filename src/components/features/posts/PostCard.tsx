"use client";

import { useState } from "react";
import { formatDistanceToNow } from "date-fns";
import { ja } from "date-fns/locale";
import { Heart, PartyPopper, Sparkles, HeartHandshake, Flame, TrendingUp, Crown, Footprints, MapPin } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Avatar } from "@/components/ui/Avatar";
import { RatingBadge } from "@/components/ui/Badge";
import { Post, postsApi } from "@/lib/api";
import { cn } from "@/lib/utils";
import Link from "next/link";

interface PostCardProps {
  post: Post;
  onReactionChange?: (postId: number, reactions: Record<string, number>, myReactions: string[]) => void;
}

const reactionConfig = [
  { type: "like", icon: Heart, label: "いいね", color: "text-rose-500", bg: "bg-rose-50" },
  { type: "cheer", icon: PartyPopper, label: "応援", color: "text-amber-500", bg: "bg-amber-50" },
  { type: "cool", icon: Sparkles, label: "かっこいい", color: "text-sky-500", bg: "bg-sky-50" },
  { type: "cute", icon: HeartHandshake, label: "かわいい", color: "text-pink-500", bg: "bg-pink-50" },
];

// ティア別のカードスタイル（より洗練されたデザイン）
const tierCardStyles: Record<string, { bg: string; border: string; glow?: string }> = {
  walker: { bg: "bg-white", border: "border-gray-100" },
  traveler: { bg: "bg-gradient-to-br from-white via-emerald-50/30 to-teal-50/50", border: "border-emerald-200" },
  adventurer: { bg: "bg-gradient-to-br from-amber-50/50 via-white to-orange-50/30", border: "border-amber-300" },
  iron_legs: { bg: "bg-gradient-to-br from-slate-100 via-white to-stone-100", border: "border-slate-400", glow: "shadow-lg shadow-slate-100" },
  legend: { bg: "bg-gradient-to-br from-amber-100 via-yellow-50 to-orange-100", border: "border-amber-400", glow: "shadow-xl shadow-amber-100/70" },
};

export function PostCard({ post, onReactionChange }: PostCardProps) {
  const [reactions, setReactions] = useState(post.reactions);
  const [myReactions, setMyReactions] = useState(post.myReactions || []);
  const [isReacting, setIsReacting] = useState(false);

  const handleReaction = async (type: string) => {
    if (isReacting) return;
    setIsReacting(true);

    try {
      const hasReacted = myReactions.includes(type);

      if (hasReacted) {
        const res = await postsApi.removeReaction(post.id, type);
        if (res.success && res.data) {
          setReactions(res.data.reactions);
          const newMyReactions = myReactions.filter((r) => r !== type);
          setMyReactions(newMyReactions);
          onReactionChange?.(post.id, res.data.reactions, newMyReactions);
        }
      } else {
        const res = await postsApi.addReaction(post.id, type);
        if (res.success && res.data) {
          setReactions(res.data.reactions);
          const newMyReactions = [...myReactions, type];
          setMyReactions(newMyReactions);
          onReactionChange?.(post.id, res.data.reactions, newMyReactions);
        }
      }
    } catch (error) {
      console.error("Reaction error:", error);
    } finally {
      setIsReacting(false);
    }
  };

  const timeAgo = formatDistanceToNow(new Date(post.createdAt), {
    addSuffix: true,
    locale: ja,
  });

  // 総リアクション数
  const totalReactions = Object.values(reactions).reduce((sum, count) => sum + count, 0);

  // 特別な状態判定
  const isHighStep = post.stepCount >= 10000;
  const isMediumStep = post.stepCount >= 5000;
  const isHot = totalReactions >= 10;
  const isTrending = totalReactions >= 5 && post.stepCount >= 3000;

  // ティア別スタイル
  const tierStyle = tierCardStyles[post.user.ratingTier] || tierCardStyles.walker;

  return (
    <Card
      className={cn(
        "hover:shadow-lg transition-all duration-300 border-2 relative overflow-hidden rounded-2xl",
        tierStyle.bg,
        tierStyle.border,
        tierStyle.glow,
        isHighStep && "ring-2 ring-emerald-400/60 ring-offset-2",
        isHot && "ring-2 ring-orange-400/60 ring-offset-2"
      )}
    >
      {/* 特別バッジオーバーレイ */}
      {(isHighStep || isHot || isTrending || post.user.ratingTier === "legend") && (
        <div className="absolute top-3 right-3 flex gap-1.5 z-10">
          {post.user.ratingTier === "legend" && (
            <div className="px-2.5 py-1 bg-gradient-to-r from-amber-400 to-orange-500 rounded-full flex items-center gap-1.5 text-white text-xs font-bold shadow-lg">
              <Crown className="w-3.5 h-3.5" />
              <span>LEGEND</span>
            </div>
          )}
          {isHot && (
            <div className="px-2.5 py-1 bg-gradient-to-r from-orange-500 to-red-500 rounded-full flex items-center gap-1.5 text-white text-xs font-bold shadow-lg">
              <Flame className="w-3.5 h-3.5 animate-pulse" />
              <span>HOT</span>
            </div>
          )}
          {isTrending && !isHot && (
            <div className="px-2.5 py-1 bg-gradient-to-r from-blue-500 to-violet-500 rounded-full flex items-center gap-1.5 text-white text-xs font-bold shadow-lg">
              <TrendingUp className="w-3.5 h-3.5" />
              <span>急上昇</span>
            </div>
          )}
        </div>
      )}

      {/* ヘッダー */}
      <div className="flex items-center gap-3">
        <Link href={`/profile/${post.user.username}`} className="shrink-0">
          <Avatar
            src={post.user.avatarUrl}
            alt={post.user.displayName}
            size="md"
          />
        </Link>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <Link
              href={`/profile/${post.user.username}`}
              className="font-semibold text-gray-900 hover:text-emerald-600 transition-colors truncate"
            >
              {post.user.displayName}
            </Link>
            <RatingBadge tier={post.user.ratingTier} showName={false} />
          </div>
          <div className="flex items-center gap-2 text-gray-500 text-sm">
            <Link href={`/profile/${post.user.username}`} className="truncate hover:text-gray-700">
              @{post.user.username}
            </Link>
            <span className="text-gray-300">·</span>
            <span>{timeAgo}</span>
          </div>
        </div>
      </div>

      {/* コンテンツ */}
      <div className="mt-4">
        <p className="text-gray-800 whitespace-pre-wrap break-words leading-relaxed">
          {post.content}
        </p>
        {post.imageUrl && (
          <img
            src={post.imageUrl}
            alt="投稿画像"
            className="mt-4 rounded-xl max-h-80 object-cover w-full"
          />
        )}
      </div>

      {/* メタ情報（歩数・場所） */}
      <div className="mt-4 flex flex-wrap items-center gap-2">
        {/* 歩数バッジ */}
        <div
          className={cn(
            "inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-sm transition-all",
            isHighStep
              ? "bg-gradient-to-r from-emerald-500 to-teal-500 text-white font-bold shadow-md"
              : isMediumStep
              ? "bg-emerald-100 text-emerald-700 font-medium"
              : "bg-gray-100 text-gray-600"
          )}
        >
          <Footprints className="w-4 h-4" />
          <span>{post.stepCount.toLocaleString()}歩</span>
          {isHighStep && <span className="text-xs opacity-80">🏆</span>}
        </div>

        {/* 場所タグ */}
        {post.location && (
          <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm bg-blue-50 text-blue-600 font-medium">
            <MapPin className="w-3.5 h-3.5" />
            <span className="truncate max-w-40">{post.location}</span>
          </div>
        )}
      </div>

      {/* リアクションバー */}
      <div className="mt-4 pt-3 border-t border-gray-100 flex items-center justify-between">
        <div className="flex items-center gap-1">
          {reactionConfig.map(({ type, icon: Icon, label, color, bg }) => {
            const count = reactions[type] || 0;
            const hasReacted = myReactions.includes(type);

            return (
              <button
                key={type}
                onClick={() => handleReaction(type)}
                disabled={isReacting}
                className={cn(
                  "inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm transition-all",
                  hasReacted
                    ? `${color} ${bg} font-medium`
                    : "text-gray-400 hover:bg-gray-100"
                )}
                title={label}
              >
                <Icon
                  className={cn(
                    "w-4 h-4 transition-transform",
                    hasReacted && "scale-110"
                  )}
                  fill={hasReacted ? "currentColor" : "none"}
                />
                {count > 0 && (
                  <span className={cn(count >= 5 && "font-bold")}>{count}</span>
                )}
              </button>
            );
          })}
        </div>

        {/* トータルリアクション表示 */}
        {totalReactions > 0 && (
          <span className="text-xs text-gray-400">
            {totalReactions}
          </span>
        )}
      </div>
    </Card>
  );
}
