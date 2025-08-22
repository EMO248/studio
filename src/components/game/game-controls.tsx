
"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Rocket, Wallet, Zap, XCircle } from "lucide-react";

type GameState = "IDLE" | "WAITING" | "PLAYING" | "CRASHED";
type GameMode = "DEMO" | "REAL";

interface GameControlsProps {
  gameState: GameState;
  gameMode: GameMode;
  balance: number;
  betAmount: number;
  setBetAmount: (amount: number) => void;
  autoWithdraw: number;
  setAutoWithdraw: (multiplier: number) => void;
  onBet: () => void;
  onCashOut: () => void;
  onCancel: () => void;
  currentWinnings: number;
  hasBet: boolean;
}

export function GameControls({
  gameState,
  gameMode,
  balance,
  betAmount,
  setBetAmount,
  autoWithdraw,
  setAutoWithdraw,
  onBet,
  onCashOut,
  onCancel,
  currentWinnings,
  hasBet,
}: GameControlsProps) {
  const isBettingPhase = gameState === "IDLE" || gameState === "WAITING" || gameState === "CRASHED";
  const isPlaying = gameState === "PLAYING";

  const handleBetAmountChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = parseFloat(e.target.value);
    if (!isNaN(value)) {
      setBetAmount(Math.max(0, value));
    } else {
      setBetAmount(0);
    }
  };

  const handleAutoWithdrawChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = parseFloat(e.target.value);
    if (!isNaN(value)) {
      setAutoWithdraw(Math.max(1.01, value));
    } else {
      setAutoWithdraw(1.01);
    }
  };

  const renderButton = () => {
    if (isPlaying) {
      if (hasBet) {
        return (
            <Button
            className="w-full h-24 text-2xl font-bold bg-accent text-accent-foreground hover:bg-accent/90"
            onClick={onCashOut}
            >
            <Zap className="mr-2" /> CASH OUT <br/> {currentWinnings.toFixed(2)}
            </Button>
        );
      }
      return (
        <Button
          className="w-full h-24 text-2xl font-bold"
          disabled={true}
          variant="secondary"
        >
          WAIT FOR NEXT ROUND
        </Button>
      );
    }
   
    if(hasBet) {
       return (
        <Button
          className="w-full h-24 text-2xl font-bold"
          variant="destructive"
          onClick={onCancel}
          disabled={isPlaying}
        >
          <XCircle className="mr-2" /> CANCEL BET
        </Button>
      );
    }
    
    return (
      <Button
        className="w-full h-24 text-2xl font-bold"
        onClick={onBet}
        disabled={betAmount <= 0 || betAmount > balance || isPlaying}
      >
        <Rocket className="mr-2" /> PLACE BET
      </Button>
    );
  };

  return (
    <div className="w-full bg-card/50 p-6 rounded-lg border-2 border-primary/20 shadow-lg">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-end">
        <div className="space-y-2">
          <Label htmlFor="bet-amount">Bet Amount</Label>
          <div className="relative">
            <Input
              id="bet-amount"
              type="number"
              value={betAmount}
              onChange={handleBetAmountChange}
              disabled={hasBet || isPlaying}
              className="pl-8"
            />
            <Wallet className="absolute left-2 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          </div>
          <div className="flex gap-2">
              <Button variant="outline" size="sm" onClick={() => setBetAmount(10)} disabled={hasBet || isPlaying}>10</Button>
              <Button variant="outline" size="sm" onClick={() => setBetAmount(50)} disabled={hasBet || isPlaying}>50</Button>
              <Button variant="outline" size="sm" onClick={() => setBetAmount(100)} disabled={hasBet || isPlaying}>100</Button>
              <Button variant="outline" size="sm" onClick={() => setBetAmount(balance)} disabled={hasBet || isPlaying}>Max</Button>
          </div>
        </div>
        <div className="space-y-2">
          <Label htmlFor="auto-withdraw">Auto Withdraw</Label>
          <div className="relative">
            <Input
              id="auto-withdraw"
              type="number"
              step="0.1"
              value={autoWithdraw}
              onChange={handleAutoWithdrawChange}
              disabled={hasBet || isPlaying}
               className="pl-8"
            />
             <Zap className="absolute left-2 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          </div>
           <div className="flex gap-2">
              <Button variant="outline" size="sm" onClick={() => setAutoWithdraw(2)} disabled={hasBet || isPlaying}>2x</Button>
              <Button variant="outline" size="sm" onClick={() => setAutoWithdraw(5)} disabled={hasBet || isPlaying}>5x</Button>
              <Button variant="outline" size="sm" onClick={() => setAutoWithdraw(10)} disabled={hasBet || isPlaying}>10x</Button>
          </div>
        </div>
      </div>
      <div className="mt-6">
        {renderButton()}
      </div>
    </div>
  );
}
