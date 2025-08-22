"use client";

import { cn } from "@/lib/utils";
import { useEffect, useState } from "react";

type GameState = "IDLE" | "WAITING" | "PLAYING" | "CRASHED";

interface GameChartProps {
  gameState: GameState;
  multiplier: number;
  crashPoint: number | null;
  countdown: number;
}

export function GameChart({ gameState, multiplier, crashPoint, countdown }: GameChartProps) {
  const [path, setPath] = useState("M0,200");

  useEffect(() => {
    if (gameState === "PLAYING") {
      const time = Math.max(0, Math.log(multiplier) / 0.06);
      const x = (time / 10) * 400;
      const y = 200 - Math.pow(time, 2) * 2;
      setPath(`M0,200 Q${x / 2},${y} ${x},${y}`);
    } else if (gameState === "IDLE" || gameState === "WAITING") {
      setPath("M0,200");
    }
  }, [multiplier, gameState]);

  const renderContent = () => {
    switch (gameState) {
      case "WAITING":
        return (
          <div className="text-center">
            <p className="text-2xl text-muted-foreground">Starting in</p>
            <p className="text-6xl font-bold text-primary">{countdown.toFixed(1)}s</p>
          </div>
        );
      case "PLAYING":
        return (
          <p className="text-7xl font-bold text-accent" style={{ textShadow: "0 0 15px hsl(var(--accent) / 0.7)" }}>
            {multiplier.toFixed(2)}x
          </p>
        );
      case "CRASHED":
        return (
          <div className="text-center">
            <p className="text-4xl font-bold text-destructive">CRASHED</p>
            <p className="text-6xl font-bold text-destructive-foreground mt-2">{crashPoint?.toFixed(2)}x</p>
          </div>
        );
      case "IDLE":
      default:
        return <p className="text-3xl font-medium text-muted-foreground">Place your bet</p>;
    }
  };

  return (
    <div className="relative w-full aspect-video bg-card/50 rounded-lg overflow-hidden flex items-center justify-center border-2 border-primary/20 shadow-lg">
      <svg
        className="absolute w-full h-full"
        viewBox="0 0 400 200"
        preserveAspectRatio="xMinYMin meet"
      >
        <path
          d={path}
          stroke="hsl(var(--accent))"
          strokeWidth="3"
          fill="none"
          strokeLinecap="round"
          className={cn("transition-all duration-100 ease-linear", {
            "drop-shadow-[0_0_5px_hsl(var(--accent))]": gameState === "PLAYING",
          })}
        />
        {gameState === "PLAYING" && (
            <path
                d={path}
                stroke="hsl(var(--accent) / 0.3)"
                strokeWidth="15"
                fill="none"
                strokeLinecap="round"
                className="transition-all duration-100 ease-linear blur-md"
            />
        )}
      </svg>
      <div className="z-10">{renderContent()}</div>
    </div>
  );
}
