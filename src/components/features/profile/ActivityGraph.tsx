"use client";

import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { cn } from "@/lib/utils";
import { TrendingUp, Flame, Calendar } from "lucide-react";

interface WeeklyData {
  date: string;
  steps: number;
}

interface HeatmapData {
  date: string;
  level: number; // 0-4
}

interface ActivityGraphProps {
  weeklyData: WeeklyData[];
  heatmapData?: HeatmapData[];
  tier?: string;
}

const tierGradients: Record<string, { start: string; end: string; line: string }> = {
  walker: { start: "#9CA3AF", end: "#6B7280", line: "#6B7280" },
  traveler: { start: "#6EE7B7", end: "#10B981", line: "#059669" },
  adventurer: { start: "#FCD34D", end: "#F59E0B", line: "#D97706" },
  iron_legs: { start: "#D1D5DB", end: "#6B7280", line: "#374151" },
  legend: { start: "#FDE68A", end: "#F59E0B", line: "#D97706" },
};

const heatmapColors = [
  "bg-gray-100",      // 0: なし
  "bg-emerald-200",   // 1: 少し
  "bg-emerald-400",   // 2: そこそこ
  "bg-emerald-500",   // 3: たくさん
  "bg-emerald-700",   // 4: めちゃくちゃ
];

export function WeeklyStepChart({ weeklyData, tier = "walker" }: { weeklyData: WeeklyData[]; tier?: string }) {
  const gradient = tierGradients[tier] || tierGradients.walker;
  const gradientId = `stepGradient-${tier}`;

  // 平均・最大値を計算
  const totalSteps = weeklyData.reduce((sum, d) => sum + d.steps, 0);
  const avgSteps = Math.round(totalSteps / weeklyData.length);
  const maxSteps = Math.max(...weeklyData.map(d => d.steps));

  return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
      {/* ヘッダー */}
      <div className="px-5 pt-5 pb-3 border-b border-gray-50">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="p-2 bg-emerald-100 rounded-xl">
              <TrendingUp className="w-4 h-4 text-emerald-600" />
            </div>
            <div>
              <h4 className="font-semibold text-gray-900">歩数グラフ</h4>
              <p className="text-xs text-gray-500">過去 {weeklyData.length} 日間</p>
            </div>
          </div>
          <div className="text-right">
            <p className="text-xs text-gray-500">平均</p>
            <p className="font-bold text-emerald-600">{avgSteps.toLocaleString()}歩/日</p>
          </div>
        </div>
      </div>

      {/* チャート */}
      <div className="px-3 pb-4">
        <div className="w-full h-52">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={weeklyData} margin={{ top: 20, right: 10, left: -15, bottom: 5 }}>
              <defs>
                <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={gradient.start} stopOpacity={0.6} />
                  <stop offset="100%" stopColor={gradient.end} stopOpacity={0.05} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#f3f4f6" vertical={false} />
              <XAxis
                dataKey="date"
                tick={{ fill: "#9CA3AF", fontSize: 10 }}
                axisLine={false}
                tickLine={false}
                dy={5}
              />
              <YAxis
                tick={{ fill: "#9CA3AF", fontSize: 10 }}
                axisLine={false}
                tickLine={false}
                tickFormatter={(value) => value >= 1000 ? `${(value / 1000).toFixed(0)}k` : value}
                domain={[0, "auto"]}
              />
              <Tooltip
                content={({ payload, label }) => {
                  if (payload && payload.length > 0) {
                    const steps = payload[0].value as number;
                    const isMax = steps === maxSteps;
                    return (
                      <div className="bg-white px-4 py-3 rounded-xl shadow-xl border border-gray-100">
                        <p className="text-gray-500 text-xs font-medium">{label}</p>
                        <div className="flex items-center gap-2 mt-1">
                          <p className={cn(
                            "font-bold text-lg",
                            isMax ? "text-emerald-600" : "text-gray-900"
                          )}>
                            {steps?.toLocaleString()}
                          </p>
                          <span className="text-gray-500 text-sm">歩</span>
                          {isMax && <span className="text-xs bg-emerald-100 text-emerald-700 px-1.5 py-0.5 rounded-full font-medium">最高</span>}
                        </div>
                      </div>
                    );
                  }
                  return null;
                }}
              />
              <Area
                type="monotone"
                dataKey="steps"
                stroke={gradient.line}
                fill={`url(#${gradientId})`}
                strokeWidth={2.5}
                dot={false}
                activeDot={{
                  r: 6,
                  fill: gradient.line,
                  stroke: "#fff",
                  strokeWidth: 2,
                }}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}

export function StepHeatmap({ heatmapData }: { heatmapData: HeatmapData[] }) {
  const totalActive = heatmapData.filter(d => d.level > 0).length;

  return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
      {/* ヘッダー */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <div className="p-2 bg-orange-100 rounded-xl">
            <Flame className="w-4 h-4 text-orange-600" />
          </div>
          <div>
            <h4 className="font-semibold text-gray-900">アクティビティ</h4>
            <p className="text-xs text-gray-500">過去30日間</p>
          </div>
        </div>
        <div className="text-right">
          <p className="text-xs text-gray-500">アクティブ日数</p>
          <p className="font-bold text-orange-600">{totalActive}日</p>
        </div>
      </div>

      {/* ヒートマップ */}
      <div className="grid grid-cols-7 gap-1.5">
        {heatmapData.slice(-35).map((day, i) => (
          <div
            key={i}
            className={cn(
              "aspect-square rounded-md transition-all hover:scale-110 cursor-default",
              heatmapColors[day.level]
            )}
            title={`${day.date}: ${day.level === 0 ? "記録なし" : `レベル${day.level}`}`}
          />
        ))}
      </div>

      {/* 凡例 */}
      <div className="flex items-center justify-end gap-1.5 mt-4 text-xs text-gray-500">
        <span>少</span>
        {heatmapColors.map((color, i) => (
          <div
            key={i}
            className={cn("w-3 h-3 rounded-sm", color)}
          />
        ))}
        <span>多</span>
      </div>
    </div>
  );
}

export function ActivityGraph({ weeklyData, heatmapData, tier }: ActivityGraphProps) {
  return (
    <div className="space-y-4">
      <WeeklyStepChart weeklyData={weeklyData} tier={tier} />
      {heatmapData && heatmapData.length > 0 && (
        <StepHeatmap heatmapData={heatmapData} />
      )}
    </div>
  );
}
