"use client";

import { useState } from "react";
import { formatDistanceToNow } from "date-fns";
import { ja } from "date-fns/locale";
import { Heart, PartyPopper, Sparkles, HeartHandshake, Flame, Footprints, MapPin } from "lucide-react";
import { Avatar } from "@/components/ui/Avatar";
import { RatingBadge } from "@/components/ui/Badge";
import { cn } from "@/lib/utils";
import Link from "next/link";
import { postsApi } from "@/lib/api";

interface PopularPost {
  id: number;
  user: {
    id: number;
    username: string;
    displayName: string;
    avatarUrl: string | null;
    ratingTier: string;
  };
  content: string;
  imageUrl: string | null;
  location: string | null;
  stepCount: number;
  slotUsed: number;
  reactions: Record<string, number>;
  myReactions: string[];
  reactionCount: number;
  popularityScore: number;
  createdAt: string;
  isHot?: boolean;
  isFeatured?: boolean;
}

interface MasonryGridProps {
  posts: PopularPost[];
  onReactionChange?: (postId: number, reactions: Record<string, number>, myReactions: string[]) => void;
}

const reactionConfig = [
  { type: "like", icon: Heart, color: "text-rose-500", bg: "bg-rose-50" },
  { type: "cheer", icon: PartyPopper, color: "text-amber-500", bg: "bg-amber-50" },
  { type: "cool", icon: Sparkles, color: "text-sky-500", bg: "bg-sky-50" },
  { type: "cute", icon: HeartHandshake, color: "text-pink-500", bg: "bg-pink-50" },
];

// ティア別カードスタイル（より洗練されたグラデーション）
const tierCardStyles: Record<string, { bg: string; border: string; accent?: string }> = {
  walker: {
    bg: "bg-white",
    border: "border-gray-100",
  },
  traveler: {
    bg: "bg-gradient-to-br from-white via-emerald-50/30 to-teal-50/50",
    border: "border-emerald-100",
    accent: "from-emerald-400 to-teal-500",
  },
  adventurer: {
    bg: "bg-gradient-to-br from-amber-50/50 via-white to-orange-50/30",
    border: "border-amber-200",
    accent: "from-amber-400 to-orange-500",
  },
  iron_legs: {
    bg: "bg-gradient-to-br from-slate-100 via-white to-stone-100",
    border: "border-slate-300",
    accent: "from-slate-500 to-stone-600",
  },
  legend: {
    bg: "bg-gradient-to-br from-amber-100 via-yellow-50 to-orange-100",
    border: "border-amber-300",
    accent: "from-amber-500 via-yellow-500 to-orange-500",
  },
};

function MasonryCard({ post, onReactionChange }: { post: PopularPost; onReactionChange?: MasonryGridProps["onReactionChange"] }) {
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

  // カードサイズを歩数に応じて変更
  const isLargeCard = post.stepCount >= 10000 || post.reactionCount >= 15;
  const isMediumCard = post.stepCount >= 5000 || post.reactionCount >= 8;
  const isHighStep = post.stepCount >= 10000;

  const cardStyle = tierCardStyles[post.user.ratingTier] || tierCardStyles.walker;
  const totalReactions = Object.values(reactions).reduce((sum, count) => sum + count, 0);

  return (
    <div
      className={cn(
        "break-inside-avoid mb-5 rounded-2xl border-2 overflow-hidden transition-all duration-300",
        "hover:shadow-xl hover:-translate-y-0.5",
        cardStyle.bg,
        cardStyle.border,
        isLargeCard && "ring-2 ring-emerald-400/60 ring-offset-2",
        post.isHot && "ring-2 ring-orange-400/60 ring-offset-2"
      )}
    >
      {/* ホット/フィーチャーバッジ */}
      {(post.isHot || post.isFeatured) && (
        <div className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-orange-500 via-red-500 to-pink-500">
          {post.isHot && (
            <span className="inline-flex items-center gap-1.5 text-white text-xs font-bold tracking-wide">
              <Flame className="w-3.5 h-3.5 animate-pulse" /> HOT
            </span>
          )}
          {post.isFeatured && (
            <span className="inline-flex items-center gap-1.5 text-white text-xs font-bold tracking-wide">
              <Footprints className="w-3.5 h-3.5" /> {post.stepCount.toLocaleString()}歩
            </span>
          )}
        </div>
      )}

      <div className="p-5">
        {/* ヘッダー */}
        <div className="flex items-center gap-3 mb-4">
          <Link href={`/profile/${post.user.username}`} className="shrink-0">
            <Avatar
              src={post.user.avatarUrl}
              alt={post.user.displayName}
              size="sm"
            />
          </Link>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-1.5">
              <Link
                href={`/profile/${post.user.username}`}
                className="font-semibold text-gray-900 text-sm hover:text-emerald-600 transition-colors truncate"
              >
                {post.user.displayName}
              </Link>
              <RatingBadge tier={post.user.ratingTier} showName={false} />
            </div>
            <p className="text-gray-400 text-xs">{timeAgo}</p>
          </div>
        </div>

        {/* コンテンツ */}
        <p
          className={cn(
            "text-gray-800 whitespace-pre-wrap break-words leading-relaxed",
            isLargeCard ? "text-base" : "text-sm",
            isMediumCard && !isLargeCard && "line-clamp-4"
          )}
        >
          {post.content}
        </p>

        {/* メタ情報（歩数・場所） */}
        <div className="mt-4 flex flex-wrap items-center gap-2">
          {/* 歩数バッジ */}
          <span
            className={cn(
              "inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium transition-colors",
              isHighStep
                ? "bg-gradient-to-r from-emerald-500 to-teal-500 text-white shadow-sm"
                : "bg-gray-100 text-gray-600"
            )}
          >
            <Footprints className="w-3 h-3" />
            {post.stepCount.toLocaleString()}歩
          </span>

          {/* 場所タグ */}
          {post.location && (
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium bg-blue-50 text-blue-600 hover:bg-blue-100 transition-colors cursor-default">
              <MapPin className="w-3 h-3" />
              <span className="truncate max-w-32">{post.location}</span>
            </span>
          )}
        </div>

        {/* リアクションバー */}
        <div className="mt-4 pt-3 border-t border-gray-100 flex items-center justify-between">
          <div className="flex items-center gap-1">
            {reactionConfig.map(({ type, icon: Icon, color, bg }) => {
              const count = reactions[type] || 0;
              const hasReacted = myReactions.includes(type);

              return (
                <button
                  key={type}
                  onClick={() => handleReaction(type)}
                  disabled={isReacting}
                  className={cn(
                    "inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full text-xs font-medium transition-all",
                    hasReacted
                      ? `${color} ${bg}`
                      : "text-gray-400 hover:bg-gray-100"
                  )}
                >
                  <Icon
                    className={cn("w-3.5 h-3.5", hasReacted && "scale-110")}
                    fill={hasReacted ? "currentColor" : "none"}
                  />
                  {count > 0 && <span>{count}</span>}
                </button>
              );
            })}
          </div>

          {/* トータル表示 */}
          {totalReactions > 0 && (
            <span className="text-xs text-gray-400">
              {totalReactions}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}

export function MasonryGrid({ posts, onReactionChange }: MasonryGridProps) {
  if (posts.length === 0) {
    return (
      <div className="text-center py-16 text-gray-400">
        <Footprints className="w-12 h-12 mx-auto mb-4 opacity-50" />
        <p className="text-lg font-medium">投稿がありません</p>
        <p className="text-sm mt-1">歩いて投稿してみましょう</p>
      </div>
    );
  }

  return (
    <div className="columns-1 sm:columns-2 lg:columns-3 gap-5">
      {posts.map((post) => (
        <MasonryCard
          key={post.id}
          post={post}
          onReactionChange={onReactionChange}
        />
      ))}
    </div>
  );
}
