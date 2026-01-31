"use client";

import { Card } from "@/components/ui/Card";
import { TodaySteps } from "@/lib/api";
import Link from "next/link";

interface StepStatusCardProps {
  today: TodaySteps | null;
  compact?: boolean;
}

export function StepStatusCard({ today, compact = false }: StepStatusCardProps) {
  const stepCount = today?.stepCount ?? 0;
  const slotsAvailable = today?.slotsAvailable ?? 0;
  const slotsUsed = today?.slotsUsed ?? 0;
  const slotsRemaining = slotsAvailable - slotsUsed;

  // 進捗計算（1万歩を100%として）
  const progress = Math.min((stepCount / 10000) * 100, 100);

  if (compact) {
    return (
      <Link href="/steps">
        <Card className="hover:bg-gray-50 transition-colors cursor-pointer">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="text-2xl">🚶</span>
              <div>
                <p className="font-bold text-lg text-gray-900">
                  {stepCount.toLocaleString()} 歩
                </p>
                <p className="text-sm text-gray-500">今日の歩数</p>
              </div>
            </div>
            <div className="text-right">
              <div className="flex gap-1">
                {Array.from({ length: Math.min(slotsAvailable, 10) }).map((_, i) => (
                  <div
                    key={i}
                    className={`w-2 h-4 rounded-sm ${
                      i < slotsUsed ? "bg-gray-300" : "bg-emerald-500"
                    }`}
                  />
                ))}
                {slotsAvailable > 10 && (
                  <span className="text-xs text-gray-500">+{slotsAvailable - 10}</span>
                )}
              </div>
              <p className="text-sm text-gray-500 mt-1">
                残り{slotsRemaining}スロット
              </p>
            </div>
          </div>
        </Card>
      </Link>
    );
  }

  return (
    <Card>
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="font-bold text-lg flex items-center gap-2">
            <span>🚶</span>
            今日の歩数
          </h3>
          <Link
            href="/steps"
            className="text-sm text-emerald-600 hover:underline"
          >
            更新する
          </Link>
        </div>

        <div className="text-center">
          <p className="text-4xl font-bold text-gray-900">
            {stepCount.toLocaleString()}
          </p>
          <p className="text-gray-500">歩</p>
        </div>

        {/* プログレスバー */}
        <div>
          <div className="flex justify-between text-sm text-gray-500 mb-1">
            <span>0</span>
            <span>10,000歩</span>
          </div>
          <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-emerald-400 to-emerald-600 transition-all duration-500"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>

        {/* スロット表示 */}
        <div>
          <div className="flex justify-between text-sm mb-2">
            <span className="text-gray-600">投稿スロット</span>
            <span className="font-medium">
              {slotsUsed} / {slotsAvailable} 使用
            </span>
          </div>
          <div className="flex flex-wrap gap-1">
            {Array.from({ length: Math.min(slotsAvailable, 20) }).map((_, i) => (
              <div
                key={i}
                className={`w-4 h-4 rounded ${
                  i < slotsUsed ? "bg-gray-300" : "bg-emerald-500"
                }`}
              />
            ))}
          </div>
          {slotsRemaining > 0 && (
            <p className="text-sm text-emerald-600 mt-2">
              あと {slotsRemaining} 回投稿できます！
            </p>
          )}
          {slotsRemaining === 0 && slotsAvailable > 0 && (
            <p className="text-sm text-gray-500 mt-2">
              今日のスロットをすべて使いました
            </p>
          )}
          {slotsAvailable === 0 && (
            <p className="text-sm text-gray-500 mt-2">
              歩数を入力してスロットを獲得しましょう
            </p>
          )}
        </div>
      </div>
    </Card>
  );
}
