
"use client";

import { useEffect, useCallback, useRef } from "react";
import { GameChart } from "./game-chart";
import { GameControls } from "./game-controls";
import { GameHistory } from "./game-history";
import { ProvablyFair } from "./provably-fair";
import { predictCrashPoint } from "@/ai/flows/crash-prediction";
import { Card, CardContent } from "../ui/card";
import { State, Action } from "@/app/page";

interface GameViewProps {
    state: State;
    dispatch: React.Dispatch<Action>;
    toast: (options: { title: string; description: string; variant?: "default" | "destructive" }) => void;
}

let animationFrameId: number;

export function GameView({ state, dispatch, toast }: GameViewProps) {
  const stateRef = useRef(state);
  stateRef.current = state;
  
  const isFetchingPrediction = useRef(false);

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
  }, [toast, dispatch]);

  const fetchNextCrashPoint = useCallback(async () => {
    if(isFetchingPrediction.current) return;
    isFetchingPrediction.current = true;
    try {
      const prediction = await predictCrashPoint({ gameHistory: stateRef.current.history.join(", ") });
      dispatch({ type: "SET_NEXT_CRASH_POINT", payload: prediction.crashPoint });
    } catch (error) {
      console.error("AI prediction failed, will use fallback for next game", error);
      // We don't set nextCrashPoint to null here, so it retries with the same logic.
      // A fallback will be generated in the game loop if it's still null.
    } finally {
        isFetchingPrediction.current = false;
    }
  }, [dispatch]);

  // Game Loop
  useEffect(() => {
    let timer: NodeJS.Timeout;

    if (state.gameState === "IDLE") {
      // Pre-fetch the AI prediction for the next game when idle.
      if (!state.nextCrashPoint && !isFetchingPrediction.current) {
        fetchNextCrashPoint();
      }
    }

    if (state.gameState === "WAITING") {
      if (state.countdown <= 0.1) {
        // Start game immediately with predicted point or a random fallback.
        const crashPoint = state.nextCrashPoint ?? parseFloat((Math.random() * 9 + 1.1).toFixed(2));
        dispatch({ type: "START_GAME", payload: { crashPoint } });
        // Clear the used crash point and start fetching the next one.
        dispatch({ type: "SET_NEXT_CRASH_POINT", payload: null });
        fetchNextCrashPoint();
      } else {
         timer = setTimeout(() => {
            dispatch({ type: "TICK_COUNTDOWN" });
        }, 100);
      }
    }
    
    if (state.gameState === "PLAYING") {
      const startTime = Date.now();
      const loop = () => {
        const elapsedTime = (Date.now() - startTime) / 1000;
        const newMultiplier = Math.pow(1.06, elapsedTime);
        
        const currentState = stateRef.current;
        dispatch({ type: "UPDATE_MULTIPLIER", payload: newMultiplier });

        if (currentState.hasBet && currentState.autoWithdraw > 1 && newMultiplier >= currentState.autoWithdraw) {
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
      timer = setTimeout(() => dispatch({ type: "RESET" }), 3000);
    }

    return () => {
        clearTimeout(timer);
        cancelAnimationFrame(animationFrameId);
    }
  }, [state.gameState, state.countdown, state.nextCrashPoint, fetchNextCrashPoint, handleCashOut, toast, dispatch]);

  const activeBalance = state.gameMode === "REAL" ? state.balance : state.demoBalance;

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
            gameMode={state.gameMode}
            balance={activeBalance}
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
