"use client";

import { useReducer, useEffect, useCallback } from "react";
import { GameChart } from "./game-chart";
import { GameControls } from "./game-controls";
import { GameHistory } from "./game-history";
import { ProvablyFair } from "./provably-fair";
import { predictCrashPoint } from "@/ai/flows/crash-prediction";
import { useToast } from "@/hooks/use-toast";
import { Card, CardContent } from "../ui/card";

type GameState = "IDLE" | "WAITING" | "PLAYING" | "CRASHED";

interface State {
  gameState: GameState;
  balance: number;
  betAmount: number;
  autoWithdraw: number;
  history: number[];
  multiplier: number;
  crashPoint: number | null;
  countdown: number;
  hasBet: boolean;
  gameHash: string;
}

type Action =
  | { type: "SET_BET_AMOUNT"; payload: number }
  | { type: "SET_AUTO_WITHDRAW"; payload: number }
  | { type: "PLACE_BET" }
  | { type: "CANCEL_BET" }
  | { type: "START_GAME"; payload: number }
  | { type: "UPDATE_MULTIPLIER"; payload: number }
  | { type: "CASH_OUT"; payload: number }
  | { type: "CRASH" }
  | { type: "RESET" };

const initialState: State = {
  gameState: "IDLE",
  balance: 1000,
  betAmount: 10,
  autoWithdraw: 2.0,
  history: [1.23, 2.45, 1.01, 5.67, 3.14, 10.2, 1.0, 2.1, 4.3],
  multiplier: 1.0,
  crashPoint: null,
  countdown: 5,
  hasBet: false,
  gameHash: "ab12cdef34...",
};

function gameReducer(state: State, action: Action): State {
  switch (action.type) {
    case "SET_BET_AMOUNT":
      return { ...state, betAmount: action.payload };
    case "SET_AUTO_WITHDRAW":
      return { ...state, autoWithdraw: action.payload };
    case "PLACE_BET":
      if (state.balance < state.betAmount) return state;
      return {
        ...state,
        gameState: "WAITING",
        balance: state.balance - state.betAmount,
        hasBet: true,
        countdown: 5,
      };
    case "CANCEL_BET":
      return {
        ...state,
        gameState: "IDLE",
        balance: state.balance + state.betAmount,
        hasBet: false
      };
    case "START_GAME":
      return {
        ...state,
        gameState: "PLAYING",
        crashPoint: action.payload,
        multiplier: 1.0,
      };
    case "UPDATE_MULTIPLIER":
      return { ...state, multiplier: action.payload };
    case "CASH_OUT":
      return {
        ...state,
        balance: state.balance + state.betAmount * action.payload,
        hasBet: false,
      };
    case "CRASH":
      const newHistory = [state.crashPoint!, ...state.history].slice(0, 15);
      return {
        ...state,
        gameState: "CRASHED",
        hasBet: false,
        history: newHistory,
      };
    case "RESET":
      return {
        ...state,
        gameState: "IDLE",
        multiplier: 1.0,
        crashPoint: null,
        gameHash: `${Math.random().toString(36).substring(2, 15)}...`,
      };
    default:
      return state;
  }
}

let animationFrameId: number;

export function GameView() {
  const [state, dispatch] = useReducer(gameReducer, initialState);
  const { toast } = useToast();

  const handleBet = () => {
    if (state.gameState === "IDLE") {
      dispatch({ type: "PLACE_BET" });
    }
  };
  
  const handleCancel = () => {
    if (state.gameState === "WAITING") {
      dispatch({ type: "CANCEL_BET" });
      toast({
        title: "Bet Cancelled",
        description: `Your bet of ${state.betAmount.toFixed(2)} has been returned.`,
      });
    }
  };

  const handleCashOut = useCallback(() => {
    if (state.gameState === "PLAYING" && state.hasBet) {
      const winnings = state.betAmount * state.multiplier;
      dispatch({ type: "CASH_OUT", payload: state.multiplier });
      toast({
        title: "Success!",
        description: `You cashed out at ${state.multiplier.toFixed(2)}x and won ${winnings.toFixed(2)}!`,
        variant: "default",
      });
    }
  }, [state.gameState, state.hasBet, state.betAmount, state.multiplier, toast]);

  // Game Loop
  useEffect(() => {
    if (state.gameState === "WAITING") {
      const timer = setInterval(async () => {
        dispatch({ type: "SET_BET_AMOUNT", payload: state.countdown - 0.1 }); // Bit of a hack to update countdown
        if (state.countdown <= 0.1) {
          clearInterval(timer);
          try {
            const prediction = await predictCrashPoint({ gameHistory: state.history.join(", ") });
            dispatch({ type: "START_GAME", payload: prediction.crashPoint });
          } catch (error) {
            console.error("AI prediction failed, using fallback", error);
            dispatch({ type: "START_GAME", payload: Math.random() * 10 + 1.1 });
          }
        }
      }, 100);
      return () => clearInterval(timer);
    }
    
    if (state.gameState === "PLAYING") {
      let startTime = Date.now();
      const loop = () => {
        const elapsedTime = (Date.now() - startTime) / 1000;
        const newMultiplier = Math.pow(1.06, elapsedTime);

        dispatch({ type: "UPDATE_MULTIPLIER", payload: newMultiplier });

        if (state.hasBet && newMultiplier >= state.autoWithdraw) {
            handleCashOut();
        }

        if (newMultiplier >= state.crashPoint!) {
          dispatch({ type: "CRASH" });
          if(state.hasBet){
             toast({
                title: "Crashed!",
                description: `You lost your bet of ${state.betAmount.toFixed(2)}.`,
                variant: "destructive",
            });
          }
        } else {
          animationFrameId = requestAnimationFrame(loop);
        }
      };
      animationFrameId = requestAnimationFrame(loop);
    }

    if (state.gameState === "CRASHED") {
      const timer = setTimeout(() => dispatch({ type: "RESET" }), 3000);
      return () => clearTimeout(timer);
    }
    
    if(state.gameState === "IDLE" && state.hasBet === false && state.crashPoint !== null) {
      const timer = setTimeout(() => dispatch({ type: "PLACE_BET" }), 5000);
      return () => clearTimeout(timer);
    }


    return () => cancelAnimationFrame(animationFrameId);
  }, [state.gameState, state.crashPoint, state.autoWithdraw, state.hasBet, handleCashOut, state.history, state.betAmount, toast, state.countdown]);

  return (
    <Card className="w-full max-w-6xl mx-auto bg-transparent border-0">
      <CardContent className="p-0 md:p-6 grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="md:col-span-2 space-y-4">
          <GameChart
            gameState={state.gameState}
            multiplier={state.multiplier}
            crashPoint={state.crashPoint}
            countdown={state.countdown}
          />
          <GameHistory history={state.history} />
          <ProvablyFair hash={state.gameHash} />
        </div>
        <div className="md:col-span-1">
          <GameControls
            gameState={state.gameState}
            balance={state.balance}
            betAmount={state.betAmount}
            setBetAmount={(amount) => dispatch({ type: "SET_BET_AMOUNT", payload: amount })}
            autoWithdraw={state.autoWithdraw}
            setAutoWithdraw={(multiplier) => dispatch({ type: "SET_AUTO_WITHDRAW", payload: multiplier })}
            onBet={handleBet}
            onCashOut={handleCashOut}
            onCancel={handleCancel}
            currentWinnings={state.betAmount * state.multiplier}
          />
        </div>
      </CardContent>
    </Card>
  );
}
