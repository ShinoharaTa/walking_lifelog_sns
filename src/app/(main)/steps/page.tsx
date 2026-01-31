"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Card } from "@/components/ui/Card";
import { useAuth } from "@/contexts/AuthContext";
import { stepsApi } from "@/lib/api";

export default function StepsPage() {
  const router = useRouter();
  const { today, refresh } = useAuth();
  const [stepCount, setStepCount] = useState(today?.stepCount?.toString() || "");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<{
    slotsAvailable: number;
    pointsEarned: number;
  } | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setResult(null);
    setIsLoading(true);

    const count = parseInt(stepCount);
    if (isNaN(count) || count < 0) {
      setError("有効な歩数を入力してください");
      setIsLoading(false);
      return;
    }

    try {
      const res = await stepsApi.updateToday(count);
      if (res.success && res.data) {
        setResult({
          slotsAvailable: res.data.slotsAvailable,
          pointsEarned: res.data.pointsEarned,
        });
        await refresh();
      } else {
        setError(res.error?.message || "更新に失敗しました");
      }
    } catch {
      setError("エラーが発生しました");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="max-w-md mx-auto space-y-6">
      <Card className="p-6">
        <h1 className="text-2xl font-bold text-center mb-6">
          今日の歩数を入力
        </h1>

        <form onSubmit={handleSubmit} className="space-y-6">
          {error && (
            <div className="bg-red-50 text-red-600 p-3 rounded-lg text-sm">
              {error}
            </div>
          )}

          <div className="text-center">
            <p className="text-sm text-gray-500 mb-2">
              {new Date().toLocaleDateString("ja-JP", {
                year: "numeric",
                month: "long",
                day: "numeric",
              })}
            </p>
            <div className="flex items-center justify-center gap-2">
              <Input
                type="number"
                value={stepCount}
                onChange={(e) => setStepCount(e.target.value)}
                placeholder="0"
                className="text-3xl font-bold text-center w-40"
                min={0}
                max={200000}
              />
              <span className="text-xl text-gray-600">歩</span>
            </div>
          </div>

          {result && (
            <div className="bg-emerald-50 p-4 rounded-lg text-center">
              <p className="text-emerald-700 font-medium">
                🎉 更新しました！
              </p>
              <div className="mt-2 space-y-1 text-sm text-emerald-600">
                <p>獲得スロット: {result.slotsAvailable}</p>
                <p>獲得ポイント: {result.pointsEarned}pt</p>
              </div>
            </div>
          )}

          <div className="flex gap-3">
            <Button
              type="button"
              variant="secondary"
              className="flex-1"
              onClick={() => router.back()}
            >
              戻る
            </Button>
            <Button
              type="submit"
              className="flex-1"
              isLoading={isLoading}
            >
              更新する
            </Button>
          </div>
        </form>
      </Card>

      {/* 説明 */}
      <Card className="p-4 bg-gray-50">
        <h3 className="font-medium text-gray-900 mb-2">💡 スロットの仕組み</h3>
        <ul className="text-sm text-gray-600 space-y-1">
          <li>• 1,000歩ごとに1つの投稿スロットを獲得</li>
          <li>• 1日最大20スロットまで獲得可能</li>
          <li>• 歩数に応じてポイントも獲得</li>
        </ul>
      </Card>
    </div>
  );
}
