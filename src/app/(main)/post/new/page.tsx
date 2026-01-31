"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { MapPin } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Avatar } from "@/components/ui/Avatar";
import { RatingBadge } from "@/components/ui/Badge";
import { useAuth } from "@/contexts/AuthContext";
import { postsApi } from "@/lib/api";

const MAX_CONTENT_LENGTH = 280;

export default function NewPostPage() {
  const router = useRouter();
  const { user, today, refresh } = useAuth();
  const [content, setContent] = useState("");
  const [location, setLocation] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  const slotsRemaining = (today?.slotsAvailable ?? 0) - (today?.slotsUsed ?? 0);
  const currentSlot = (today?.slotsUsed ?? 0) + 1;
  const remainingChars = MAX_CONTENT_LENGTH - content.length;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!content.trim()) {
      setError("投稿内容を入力してください");
      return;
    }

    setError("");
    setIsLoading(true);

    try {
      const res = await postsApi.create({
        content: content.trim(),
        location: location.trim() || null,
      });
      if (res.success) {
        await refresh();
        router.push("/timeline");
      } else {
        setError(res.error?.message || "投稿に失敗しました");
      }
    } catch {
      setError("エラーが発生しました");
    } finally {
      setIsLoading(false);
    }
  };

  if (slotsRemaining <= 0) {
    return (
      <div className="max-w-md mx-auto">
        <Card className="p-6 text-center">
          <span className="text-4xl mb-4 block">😢</span>
          <h1 className="text-xl font-bold mb-2">投稿スロットがありません</h1>
          <p className="text-gray-600 mb-4">
            もっと歩いてスロットを獲得しましょう！
          </p>
          <Button onClick={() => router.push("/steps")}>
            歩数を入力する
          </Button>
        </Card>
      </div>
    );
  }

  return (
    <div className="max-w-lg mx-auto space-y-6">
      {/* ステータス */}
      <Card className="p-4 bg-emerald-50">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm text-emerald-700">今日の歩数</p>
            <p className="text-xl font-bold text-emerald-800">
              {today?.stepCount?.toLocaleString() ?? 0} 歩
            </p>
          </div>
          <div className="text-right">
            <p className="text-sm text-emerald-700">使用スロット</p>
            <p className="text-xl font-bold text-emerald-800">
              {currentSlot} / {today?.slotsAvailable ?? 0}
            </p>
          </div>
        </div>
      </Card>

      {/* 投稿フォーム */}
      <Card className="p-6">
        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <div className="bg-red-50 text-red-600 p-3 rounded-lg text-sm">
              {error}
            </div>
          )}

          <textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="今日の散歩で感じたことを共有..."
            className="w-full h-32 p-4 border border-gray-300 rounded-lg resize-none focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
            maxLength={MAX_CONTENT_LENGTH}
          />

          <div className="flex justify-between items-center text-sm">
            <span
              className={`${
                remainingChars < 20 ? "text-red-500" : "text-gray-500"
              }`}
            >
              残り {remainingChars} 文字
            </span>
          </div>

          {/* 場所入力 */}
          <div className="relative">
            <div className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
              <MapPin className="w-4 h-4" />
            </div>
            <input
              type="text"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="場所（例: 代々木公園、スターバックス渋谷店...）"
              className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent text-sm"
              maxLength={100}
            />
          </div>
          <p className="text-xs text-gray-400">
            散歩で立ち寄ったお店やスポットを記録しよう（任意）
          </p>

          {/* プレビュー */}
          {content && (
            <div className="border-t pt-4">
              <p className="text-sm text-gray-500 mb-2">プレビュー</p>
              <div className="flex items-start gap-3">
                <Avatar
                  src={user?.avatarUrl}
                  alt={user?.displayName}
                  size="md"
                />
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <span className="font-bold">{user?.displayName}</span>
                    <span className="text-gray-500 text-sm">
                      @{user?.username}
                    </span>
                    {user?.ratingTier && (
                      <RatingBadge tier={user.ratingTier} showName={false} />
                    )}
                  </div>
                  <p className="mt-1 whitespace-pre-wrap">{content}</p>
                  <div className="mt-2 flex items-center gap-3 text-sm text-gray-500">
                    <span>📍 {today?.stepCount?.toLocaleString() ?? 0}歩 で投稿</span>
                    {location && (
                      <span className="inline-flex items-center gap-1 text-blue-600">
                        <MapPin className="w-3 h-3" />
                        {location}
                      </span>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}

          <div className="flex gap-3 pt-4">
            <Button
              type="button"
              variant="secondary"
              className="flex-1"
              onClick={() => router.back()}
            >
              キャンセル
            </Button>
            <Button
              type="submit"
              className="flex-1"
              isLoading={isLoading}
              disabled={!content.trim()}
            >
              投稿する
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
}
