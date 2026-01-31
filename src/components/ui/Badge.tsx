"use client";

import { cn } from "@/lib/utils";
import { RATING_TIER_ICONS, RATING_TIER_NAMES } from "@/lib/constants";

interface BadgeProps {
  tier: string;
  showIcon?: boolean;
  showName?: boolean;
  className?: string;
}

const tierColors: Record<string, string> = {
  walker: "bg-gray-100 text-gray-700",
  traveler: "bg-emerald-100 text-emerald-700",
  adventurer: "bg-blue-100 text-blue-700",
  iron_legs: "bg-purple-100 text-purple-700",
  legend: "bg-yellow-100 text-yellow-700",
};

export function RatingBadge({
  tier,
  showIcon = true,
  showName = true,
  className,
}: BadgeProps) {
  const icon = RATING_TIER_ICONS[tier] || "🚶";
  const name = RATING_TIER_NAMES[tier] || tier;
  const colorClass = tierColors[tier] || tierColors.walker;

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium",
        colorClass,
        className
      )}
    >
      {showIcon && <span>{icon}</span>}
      {showName && <span>{name}</span>}
    </span>
  );
}
