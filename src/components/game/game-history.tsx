"use client";

import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

interface GameHistoryProps {
  history: number[];
}

export function GameHistory({ history }: GameHistoryProps) {
  return (
    <div className="w-full py-2">
      <p className="text-sm text-muted-foreground mb-2">Recent crash points:</p>
      <div className="flex gap-2 overflow-x-auto pb-2">
        {history.map((crashPoint, index) => (
          <Badge
            key={index}
            className={cn(
              "text-sm font-semibold py-1 px-3",
              crashPoint < 2 && "bg-blue-500/20 text-blue-300 border-blue-400",
              crashPoint >= 2 && crashPoint < 5 && "bg-purple-500/20 text-purple-300 border-purple-400",
              crashPoint >= 5 && "bg-amber-500/20 text-amber-300 border-amber-400"
            )}
            variant="outline"
          >
            {crashPoint.toFixed(2)}x
          </Badge>
        ))}
      </div>
    </div>
  );
}
