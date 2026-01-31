"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { Plus, Compass, Clock, Flame, Loader2, LayoutGrid, List, Sparkles, PenSquare } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { PostCard } from "@/components/features/posts/PostCard";
import { MasonryGrid } from "@/components/features/posts/MasonryGrid";
import { StepStatusCard } from "@/components/features/steps/StepStatusCard";
import { useAuth } from "@/contexts/AuthContext";
import { Post, postsApi } from "@/lib/api";
import { cn } from "@/lib/utils";

type ViewMode = "discover" | "latest";
type LayoutMode = "grid" | "list";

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

export default function TimelinePage() {
  const { today, refresh } = useAuth();

  // ビューモード
  const [viewMode, setViewMode] = useState<ViewMode>("discover");
  const [layoutMode, setLayoutMode] = useState<LayoutMode>("grid");

  // 最新投稿
  const [posts, setPosts] = useState<Post[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [hasMore, setHasMore] = useState(false);
  const [nextCursor, setNextCursor] = useState<string | null>(null);

  // 人気投稿
  const [popularPosts, setPopularPosts] = useState<PopularPost[]>([]);
  const [popularPeriod, setPopularPeriod] = useState<"day" | "week" | "month">("week");
  const [isLoadingPopular, setIsLoadingPopular] = useState(false);

  const loadPosts = useCallback(async (cursor?: string) => {
    const res = await postsApi.getTimeline({ limit: 20, cursor });
    if (res.success && res.data) {
      if (cursor) {
        setPosts((prev) => [...prev, ...res.data!.posts]);
      } else {
        setPosts(res.data.posts);
      }
      setHasMore(res.data.hasMore);
      setNextCursor(res.data.nextCursor);
    }
  }, []);

  const loadPopularPosts = useCallback(async () => {
    setIsLoadingPopular(true);
    try {
      const res = await fetch(`/api/posts/popular?period=${popularPeriod}&limit=30`);
      const json = await res.json();
      if (json.success && json.data) {
        setPopularPosts(json.data.posts);
      }
    } catch (error) {
      console.error("Failed to load popular posts:", error);
    } finally {
      setIsLoadingPopular(false);
    }
  }, [popularPeriod]);

  useEffect(() => {
    if (viewMode === "latest") {
      setIsLoading(true);
      loadPosts().finally(() => setIsLoading(false));
    }
  }, [viewMode, loadPosts]);

  useEffect(() => {
    if (viewMode === "discover") {
      loadPopularPosts();
    }
  }, [viewMode, popularPeriod, loadPopularPosts]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const handleLoadMore = () => {
    if (nextCursor) {
      loadPosts(nextCursor);
    }
  };

  const handleReactionChange = (
    postId: number,
    reactions: Record<string, number>,
    myReactions: string[]
  ) => {
    setPosts((prev) =>
      prev.map((post) =>
        post.id === postId ? { ...post, reactions, myReactions } : post
      )
    );
  };

  const handlePopularReactionChange = (
    postId: number,
    reactions: Record<string, number>,
    myReactions: string[]
  ) => {
    setPopularPosts((prev) =>
      prev.map((post) =>
        post.id === postId ? { ...post, reactions, myReactions } : post
      )
    );
  };

  const slotsRemaining = (today?.slotsAvailable ?? 0) - (today?.slotsUsed ?? 0);

  return (
    <div className="space-y-6 page-transition">
      {/* 歩数ステータス + 投稿ボタン */}
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="sm:col-span-2">
          <StepStatusCard today={today} compact />
        </div>
        <Link href="/post/new" className="block">
          <div className={cn(
            "h-full min-h-24 rounded-2xl border-2 border-dashed flex flex-col items-center justify-center gap-2 transition-all",
            slotsRemaining > 0
              ? "border-emerald-300 bg-emerald-50 hover:bg-emerald-100 hover:border-emerald-400 cursor-pointer group"
              : "border-gray-200 bg-gray-50 cursor-not-allowed opacity-60"
          )}>
            <div className={cn(
              "w-10 h-10 rounded-xl flex items-center justify-center transition-transform group-hover:scale-110",
              slotsRemaining > 0 ? "bg-emerald-500" : "bg-gray-400"
            )}>
              <PenSquare className="w-5 h-5 text-white" />
            </div>
            <span className={cn(
              "font-semibold text-sm",
              slotsRemaining > 0 ? "text-emerald-700" : "text-gray-500"
            )}>
              {slotsRemaining > 0 ? `投稿する（残り${slotsRemaining}）` : "スロットなし"}
            </span>
          </div>
        </Link>
      </div>

      {/* ビューモードタブ（リッチ版） */}
      <div className="bg-gray-100 p-1.5 rounded-2xl">
        <div className="flex gap-1">
          <button
            onClick={() => setViewMode("discover")}
            className={cn(
              "flex-1 flex items-center justify-center gap-2 px-4 py-3 rounded-xl font-semibold transition-all",
              viewMode === "discover"
                ? "bg-gradient-to-r from-orange-500 to-red-500 text-white shadow-lg"
                : "text-gray-500 hover:text-gray-700"
            )}
          >
            <Flame className="w-5 h-5" />
            <span>発見</span>
            {viewMode === "discover" && (
              <span className="text-xs bg-white/20 px-2 py-0.5 rounded-full">
                {popularPeriod === "day" ? "24h" : popularPeriod === "week" ? "7d" : "30d"}
              </span>
            )}
          </button>
          <button
            onClick={() => setViewMode("latest")}
            className={cn(
              "flex-1 flex items-center justify-center gap-2 px-4 py-3 rounded-xl font-semibold transition-all",
              viewMode === "latest"
                ? "bg-white text-gray-900 shadow-lg"
                : "text-gray-500 hover:text-gray-700"
            )}
          >
            <Clock className="w-5 h-5" />
            <span>最新</span>
          </button>
        </div>
      </div>

      {/* 発見モード */}
      {viewMode === "discover" && (
        <div className="space-y-4">
          {/* コントロールバー */}
          <div className="flex items-center justify-between gap-4">
            {/* 期間フィルター */}
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-gray-400" />
              <div className="flex gap-1 bg-white p-1 rounded-xl shadow-sm border border-gray-100">
                {(["day", "week", "month"] as const).map((p) => (
                  <button
                    key={p}
                    onClick={() => setPopularPeriod(p)}
                    className={cn(
                      "px-3 py-1.5 rounded-lg text-sm font-medium transition-all",
                      popularPeriod === p
                        ? "bg-gray-900 text-white"
                        : "text-gray-500 hover:text-gray-700 hover:bg-gray-50"
                    )}
                  >
                    {p === "day" ? "24h" : p === "week" ? "7日" : "30日"}
                  </button>
                ))}
              </div>
            </div>

            {/* レイアウト切り替え */}
            <div className="flex gap-1 bg-white p-1 rounded-xl shadow-sm border border-gray-100">
              <button
                onClick={() => setLayoutMode("grid")}
                className={cn(
                  "p-2 rounded-lg transition-all",
                  layoutMode === "grid"
                    ? "bg-gray-900 text-white"
                    : "text-gray-400 hover:text-gray-700 hover:bg-gray-50"
                )}
              >
                <LayoutGrid className="w-4 h-4" />
              </button>
              <button
                onClick={() => setLayoutMode("list")}
                className={cn(
                  "p-2 rounded-lg transition-all",
                  layoutMode === "list"
                    ? "bg-gray-900 text-white"
                    : "text-gray-400 hover:text-gray-700 hover:bg-gray-50"
                )}
              >
                <List className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* 人気投稿表示 */}
          {isLoadingPopular ? (
            <div className="flex flex-col items-center justify-center py-16 gap-4">
              <div className="w-12 h-12 bg-orange-100 rounded-2xl flex items-center justify-center">
                <Loader2 className="w-6 h-6 text-orange-500 animate-spin" />
              </div>
              <p className="text-gray-500">人気の投稿を探しています...</p>
            </div>
          ) : popularPosts.length === 0 ? (
            <div className="text-center py-16">
              <div className="w-16 h-16 bg-gray-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
                <Flame className="w-8 h-8 text-gray-400" />
              </div>
              <p className="text-gray-600 font-medium">投稿がありません</p>
              <p className="text-gray-400 text-sm mt-1">期間を変更してみてください</p>
            </div>
          ) : layoutMode === "grid" ? (
            <MasonryGrid
              posts={popularPosts}
              onReactionChange={handlePopularReactionChange}
            />
          ) : (
            <div className="space-y-4">
              {popularPosts.map((post) => (
                <PostCard
                  key={post.id}
                  post={{
                    ...post,
                    myReactions: post.myReactions || [],
                  }}
                  onReactionChange={handleReactionChange}
                />
              ))}
            </div>
          )}
        </div>
      )}

      {/* 最新モード */}
      {viewMode === "latest" && (
        <div className="space-y-4">
          {isLoading ? (
            <div className="flex flex-col items-center justify-center py-16 gap-4">
              <div className="w-12 h-12 bg-gray-100 rounded-2xl flex items-center justify-center">
                <Loader2 className="w-6 h-6 text-gray-500 animate-spin" />
              </div>
              <p className="text-gray-500">読み込み中...</p>
            </div>
          ) : posts.length === 0 ? (
            <div className="text-center py-16">
              <div className="w-16 h-16 bg-emerald-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
                <Compass className="w-8 h-8 text-emerald-500" />
              </div>
              <p className="text-gray-600 font-medium">まだ投稿がありません</p>
              <p className="text-gray-400 text-sm mt-1">最初の投稿をしてみましょう！</p>
              <Link href="/post/new" className="inline-block mt-4">
                <Button>
                  <Plus className="w-4 h-4 mr-2" />
                  投稿する
                </Button>
              </Link>
            </div>
          ) : (
            <>
              {posts.map((post) => (
                <PostCard
                  key={post.id}
                  post={post}
                  onReactionChange={handleReactionChange}
                />
              ))}
              {hasMore && (
                <div className="text-center pt-4">
                  <Button variant="ghost" onClick={handleLoadMore} className="px-8">
                    もっと見る
                  </Button>
                </div>
              )}
            </>
          )}
        </div>
      )}
    </div>
  );
}
