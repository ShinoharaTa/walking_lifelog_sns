"use client";

import {
  Radar,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  ResponsiveContainer,
  Tooltip,
} from "recharts";
import { Activity } from "lucide-react";

export interface RadarScores {
  walk: number;
  social: number;
  stamina: number;
  charisma: number;
  log: number;
}

interface UserRadarChartProps {
  scores: RadarScores;
  tier?: string;
}

const axisLabels: Record<string, { label: string; fullLabel: string; emoji: string }> = {
  walk: { label: "WALK", fullLabel: "歩数力", emoji: "👟" },
  social: { label: "SOCIAL", fullLabel: "交流力", emoji: "💬" },
  stamina: { label: "STAMINA", fullLabel: "継続力", emoji: "🔥" },
  charisma: { label: "CHARISMA", fullLabel: "影響力", emoji: "✨" },
  log: { label: "LOG", fullLabel: "記録力", emoji: "📝" },
};

const tierColors: Record<string, { fill: string; stroke: string; glow: string }> = {
  walker: { fill: "rgba(107, 114, 128, 0.25)", stroke: "#6B7280", glow: "none" },
  traveler: { fill: "rgba(16, 185, 129, 0.25)", stroke: "#10B981", glow: "0 0 10px rgba(16, 185, 129, 0.3)" },
  adventurer: { fill: "rgba(245, 158, 11, 0.3)", stroke: "#F59E0B", glow: "0 0 15px rgba(245, 158, 11, 0.4)" },
  iron_legs: { fill: "rgba(100, 116, 139, 0.3)", stroke: "#64748B", glow: "0 0 10px rgba(100, 116, 139, 0.3)" },
  legend: { fill: "rgba(251, 191, 36, 0.35)", stroke: "#F59E0B", glow: "0 0 20px rgba(251, 191, 36, 0.5)" },
};

export function UserRadarChart({ scores, tier = "walker" }: UserRadarChartProps) {
  const data = [
    { subject: axisLabels.walk.label, value: scores.walk, fullLabel: axisLabels.walk.fullLabel, emoji: axisLabels.walk.emoji },
    { subject: axisLabels.social.label, value: scores.social, fullLabel: axisLabels.social.fullLabel, emoji: axisLabels.social.emoji },
    { subject: axisLabels.stamina.label, value: scores.stamina, fullLabel: axisLabels.stamina.fullLabel, emoji: axisLabels.stamina.emoji },
    { subject: axisLabels.charisma.label, value: scores.charisma, fullLabel: axisLabels.charisma.fullLabel, emoji: axisLabels.charisma.emoji },
    { subject: axisLabels.log.label, value: scores.log, fullLabel: axisLabels.log.fullLabel, emoji: axisLabels.log.emoji },
  ];

  const colors = tierColors[tier] || tierColors.walker;
  const totalScore = Math.round((scores.walk + scores.social + scores.stamina + scores.charisma + scores.log) / 5);
  const maxStat = Object.entries(scores).reduce((a, b) => a[1] > b[1] ? a : b);
  const maxStatLabel = axisLabels[maxStat[0]];

  return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
      {/* ヘッダー */}
      <div className="px-5 pt-5 pb-3 border-b border-gray-50">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="p-2 bg-violet-100 rounded-xl">
              <Activity className="w-4 h-4 text-violet-600" />
            </div>
            <div>
              <h4 className="font-semibold text-gray-900">ステータス</h4>
              <p className="text-xs text-gray-500">あなたの特性</p>
            </div>
          </div>
          <div className="text-right">
            <p className="text-xs text-gray-500">得意分野</p>
            <p className="font-bold text-violet-600">{maxStatLabel.emoji} {maxStatLabel.fullLabel}</p>
          </div>
        </div>
      </div>

      {/* チャート */}
      <div className="p-4">
        <div className="w-full h-64">
          <ResponsiveContainer width="100%" height="100%">
            <RadarChart cx="50%" cy="50%" outerRadius="75%" data={data}>
              <PolarGrid stroke="#e5e7eb" strokeWidth={1} />
              <PolarAngleAxis
                dataKey="subject"
                tick={({ x, y, payload }) => {
                  const emoji = data.find(d => d.subject === payload.value)?.emoji || "";
                  return (
                    <g transform={`translate(${x},${y})`}>
                      <text
                        x={0}
                        y={0}
                        dy={-4}
                        textAnchor="middle"
                        fill="#6B7280"
                        fontSize={10}
                        fontWeight={600}
                      >
                        {payload.value}
                      </text>
                      <text
                        x={0}
                        y={0}
                        dy={10}
                        textAnchor="middle"
                        fontSize={12}
                      >
                        {emoji}
                      </text>
                    </g>
                  );
                }}
              />
              <PolarRadiusAxis
                angle={90}
                domain={[0, 100]}
                tick={{ fill: "#D1D5DB", fontSize: 9 }}
                tickCount={5}
                axisLine={false}
              />
              <Radar
                name="ステータス"
                dataKey="value"
                stroke={colors.stroke}
                fill={colors.fill}
                strokeWidth={2.5}
                dot={{ r: 4, fill: colors.stroke, stroke: "#fff", strokeWidth: 2 }}
                style={{ filter: colors.glow !== "none" ? `drop-shadow(${colors.glow})` : undefined }}
              />
              <Tooltip
                content={({ payload }) => {
                  if (payload && payload.length > 0) {
                    const item = payload[0].payload;
                    const value = item.value as number;
                    let levelText = "ふつう";
                    let levelColor = "text-gray-600";
                    if (value >= 80) { levelText = "すごい！"; levelColor = "text-emerald-600"; }
                    else if (value >= 60) { levelText = "いい感じ"; levelColor = "text-blue-600"; }
                    else if (value < 40) { levelText = "これから"; levelColor = "text-gray-500"; }

                    return (
                      <div className="bg-white px-4 py-3 rounded-xl shadow-xl border border-gray-100">
                        <div className="flex items-center gap-2 mb-1">
                          <span className="text-lg">{item.emoji}</span>
                          <span className="font-bold text-gray-900">{item.fullLabel}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <div className="flex-1 bg-gray-100 rounded-full h-2 overflow-hidden">
                            <div
                              className="h-full bg-gradient-to-r from-violet-500 to-purple-500 rounded-full transition-all"
                              style={{ width: `${value}%` }}
                            />
                          </div>
                          <span className="font-bold text-violet-600 w-10 text-right">{value}</span>
                        </div>
                        <p className={`text-xs mt-1 ${levelColor}`}>{levelText}</p>
                      </div>
                    );
                  }
                  return null;
                }}
              />
            </RadarChart>
          </ResponsiveContainer>
        </div>

        {/* 総合スコア */}
        <div className="mt-2 text-center">
          <div className="inline-flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-violet-50 to-purple-50 rounded-full">
            <span className="text-sm text-gray-600">総合スコア</span>
            <span className="font-bold text-lg text-violet-600">{totalScore}</span>
            <span className="text-sm text-gray-500">/ 100</span>
          </div>
        </div>
      </div>
    </div>
  );
}
