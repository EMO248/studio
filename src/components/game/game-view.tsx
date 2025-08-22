"use client";

import { useReducer, useEffect, useCallback, useRef } from "react";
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
  | { type: "RESET" }
  | { type: "TICK_COUNTDOWN" };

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
    case "TICK_COUNTDOWN":
       return { ...state, countdown: state.countdown - 0.1 };
    default:
      return state;
  }
}

let animationFrameId: number;

export function GameView() {
  const [state, dispatch] = useReducer(gameReducer, initialState);
  const { toast } = useToast();
  const stateRef = useRef(state);
  stateRef.current = state;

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
    const currentState = stateRef.current;
    if (currentState.gameState === "PLAYING" && currentState.hasBet) {
      const winnings = currentState.betAmount * currentState.multiplier;
      dispatch({ type: "CASH_OUT", payload: currentState.multiplier });
      toast({
        title: "Success!",
        description: `You cashed out at ${currentState.multiplier.toFixed(2)}x and won ${winnings.toFixed(2)}!`,
        variant: "default",
      });
    }
  }, [toast]);

  // Game Loop
  useEffect(() => {
    if (state.gameState === "WAITING") {
      const timer = setInterval(async () => {
        dispatch({ type: "TICK_COUNTDOWN" });
        if (state.countdown <= 0.1) {
          clearInterval(timer);
          try {
            const prediction = await predictCrashPoint({ gameHistory: state.history.join(", ") });
            dispatch({ type: "START_GAME", payload: prediction.crashPoint });
          } catch (error) {
            console.error("AI prediction failed, using fallback", error);
            const fallbackCrashPoint = parseFloat((Math.random() * 9 + 1.1).toFixed(2));
            dispatch({ type: "START_GAME", payload: fallbackCrashPoint });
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
        
        const currentState = stateRef.current;
        dispatch({ type: "UPDATE_MULTIPLIER", payload: newMultiplier });

        if (currentState.hasBet && newMultiplier >= currentState.autoWithdraw) {
            handleCashOut();
        }

        if (newMultiplier >= currentState.crashPoint!) {
          dispatch({ type: "CRASH" });
          if(currentState.hasBet){
             toast({
                title: "Crashed!",
                description: `You lost your bet of ${currentState.betAmount.toFixed(2)}.`,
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
    
    if(state.gameState === "IDLE" && state.crashPoint !== null) {
        const timer = setTimeout(() => {
            if(stateRef.current.hasBet === false){
                dispatch({ type: "PLACE_BET" });
            }
        }, 5000);
        return () => clearTimeout(timer);
    }

    return () => cancelAnimationFrame(animationFrameId);
  }, [state.gameState, state.countdown, state.history, handleCashOut, toast]);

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
