"use client";

import { useState, useEffect, use } from "react";
import { Card } from "@/components/ui/Card";
import { PostCard } from "@/components/features/posts/PostCard";
import { ProfileCard } from "@/components/features/profile/ProfileCard";
import { UserRadarChart } from "@/components/features/profile/UserRadarChart";
import { ActivityGraph } from "@/components/features/profile/ActivityGraph";
import { Post } from "@/lib/api";

interface RadarScores {
  walk: number;
  social: number;
  stamina: number;
  charisma: number;
  log: number;
}

interface UserType {
  type: string;
  description: string;
  emoji: string;
}

interface WeeklyData {
  date: string;
  steps: number;
}

interface HeatmapData {
  date: string;
  level: number;
}

interface ProfileData {
  user: {
    id: number;
    username: string;
    displayName: string;
    avatarUrl: string | null;
    bio: string | null;
    ratingTier: string;
    createdAt: string;
  };
  stats: {
    totalSteps: number;
    totalPosts: number;
    totalReactionsReceived: number;
    totalPoints: number;
  };
  radarScores: RadarScores;
  userType: UserType;
  weeklySteps: WeeklyData[];
  heatmapData: HeatmapData[];
}

export default function ProfilePage({
  params,
}: {
  params: Promise<{ username: string }>;
}) {
  const { username } = use(params);
  const [profile, setProfile] = useState<ProfileData | null>(null);
  const [posts, setPosts] = useState<Post[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [activeTab, setActiveTab] = useState<"posts" | "stats">("stats");

  useEffect(() => {
    async function loadProfile() {
      try {
        // ユーザー情報を取得
        const userRes = await fetch(`/api/users/${username}`);
        const userData = await userRes.json();

        if (!userData.success) {
          setError(userData.error?.message || "ユーザーが見つかりません");
          setIsLoading(false);
          return;
        }

        setProfile(userData.data);

        // ユーザーの投稿を取得
        const postsRes = await fetch(`/api/posts?user_id=${userData.data.user.id}`);
        const postsData = await postsRes.json();

        if (postsData.success && postsData.data) {
          setPosts(postsData.data.posts);
        }
      } catch {
        setError("エラーが発生しました");
      } finally {
        setIsLoading(false);
      }
    }

    loadProfile();
  }, [username]);

  if (isLoading) {
    return (
      <div className="text-center py-12">
        <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-emerald-500 mx-auto" />
      </div>
    );
  }

  if (error || !profile) {
    return (
      <Card className="p-6 text-center">
        <span className="text-4xl mb-4 block">😢</span>
        <p className="text-gray-600">{error || "ユーザーが見つかりません"}</p>
      </Card>
    );
  }

  const { user, stats, radarScores, userType, weeklySteps, heatmapData } = profile;

  return (
    <div className="space-y-6">
      {/* 進化するプロフィールカード */}
      <ProfileCard
        user={user}
        stats={stats}
        userType={userType}
      />

      {/* タブ切り替え */}
      <div className="flex gap-2 border-b border-gray-200">
        <button
          onClick={() => setActiveTab("stats")}
          className={`px-4 py-2 font-medium text-sm transition-colors ${
            activeTab === "stats"
              ? "text-emerald-600 border-b-2 border-emerald-600"
              : "text-gray-500 hover:text-gray-700"
          }`}
        >
          📊 ステータス
        </button>
        <button
          onClick={() => setActiveTab("posts")}
          className={`px-4 py-2 font-medium text-sm transition-colors ${
            activeTab === "posts"
              ? "text-emerald-600 border-b-2 border-emerald-600"
              : "text-gray-500 hover:text-gray-700"
          }`}
        >
          📝 投稿 ({posts.length})
        </button>
      </div>

      {/* コンテンツ */}
      {activeTab === "stats" ? (
        <div className="space-y-6">
          {/* ユーザータイプ表示 */}
          <Card className="p-6">
            <div className="text-center mb-4">
              <span className="text-4xl">{userType.emoji}</span>
              <h3 className="text-lg font-bold text-gray-900 mt-2">{userType.type}</h3>
              <p className="text-sm text-gray-500">{userType.description}</p>
            </div>
          </Card>

          {/* レーダーチャート */}
          <Card className="p-6">
            <h3 className="text-sm font-semibold text-gray-700 mb-4">🎯 ライフログ・レーダー</h3>
            <UserRadarChart scores={radarScores} tier={user.ratingTier} />
            <div className="mt-4 grid grid-cols-5 gap-2 text-center text-xs">
              <div>
                <p className="font-bold text-gray-900">{radarScores.walk}</p>
                <p className="text-gray-500">歩数力</p>
              </div>
              <div>
                <p className="font-bold text-gray-900">{radarScores.social}</p>
                <p className="text-gray-500">交流力</p>
              </div>
              <div>
                <p className="font-bold text-gray-900">{radarScores.stamina}</p>
                <p className="text-gray-500">継続力</p>
              </div>
              <div>
                <p className="font-bold text-gray-900">{radarScores.charisma}</p>
                <p className="text-gray-500">影響力</p>
              </div>
              <div>
                <p className="font-bold text-gray-900">{radarScores.log}</p>
                <p className="text-gray-500">記録力</p>
              </div>
            </div>
          </Card>

          {/* アクティビティグラフ */}
          <Card className="p-6">
            <ActivityGraph
              weeklyData={weeklySteps}
              heatmapData={heatmapData}
              tier={user.ratingTier}
            />
          </Card>
        </div>
      ) : (
        <div>
          {posts.length === 0 ? (
            <Card className="p-6 text-center text-gray-500">
              まだ投稿がありません
            </Card>
          ) : (
            <div className="space-y-4">
              {posts.map((post) => (
                <PostCard key={post.id} post={post} />
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
