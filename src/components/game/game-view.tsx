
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
    // Bets can only be placed when the game is idle or waiting
    if (state.gameState === "IDLE" || state.gameState === "WAITING" || state.gameState === "CRASHED") {
      dispatch({ type: "PLACE_BET" });
       toast({
        title: "Bet Placed",
        description: `Your bet of ${state.betAmount.toFixed(2)} is set for the next round.`,
      });
    }
  };
  
  const handleCancel = () => {
    // Bets can be cancelled if they have been placed but the game hasn't started
    if (state.hasBet && (state.gameState === "WAITING" || state.gameState === "IDLE" || state.gameState === "CRASHED")) {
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
    if (isFetchingPrediction.current || stateRef.current.nextCrashPoint !== null) return;
    isFetchingPrediction.current = true;
    try {
      const historyString = stateRef.current.history.slice(0, 10).join(", ");
      const prediction = await predictCrashPoint({ gameHistory: historyString });
      const newCrashPoint = Math.max(1.01, prediction.crashPoint);
      dispatch({ type: "SET_NEXT_CRASH_POINT", payload: newCrashPoint });
    } catch (error) {
      console.error("AI prediction failed, will use fallback for next game", error);
      // Fallback is handled in the game loop if nextCrashPoint is still null.
    } finally {
        isFetchingPrediction.current = false;
    }
  }, [dispatch]);

  // Game Loop
  useEffect(() => {
    let timer: NodeJS.Timeout;

    // When the component mounts or the game is reset to IDLE, start fetching the first crash point.
    if (state.gameState === "IDLE") {
        if(state.nextCrashPoint === null) {
            fetchNextCrashPoint();
        }
        timer = setTimeout(() => {
            if(stateRef.current.gameState === 'IDLE'){
                 dispatch({ type: "START_COUNTDOWN" });
            }
        }, 100);
    }

    if (state.gameState === "WAITING") {
      if (state.countdown <= 0.1) {
        // Start game immediately with predicted point or a random fallback.
        const crashPoint = state.nextCrashPoint ?? parseFloat((Math.random() * 9 + 1.1).toFixed(2));
        dispatch({ type: "START_GAME", payload: { crashPoint } });
        
        // Clear the used crash point and start fetching the next one in the background.
        dispatch({ type: "SET_NEXT_CRASH_POINT", payload: null });
      } else {
         timer = setTimeout(() => {
            dispatch({ type: "TICK_COUNTDOWN" });
        }, 100);
      }
    }
    
    if (state.gameState === "PLAYING") {
      // Start fetching the next crash point for the subsequent round as soon as the current one begins.
      fetchNextCrashPoint();

      const startTime = Date.now();
      const loop = () => {
        const elapsedTime = (Date.now() - startTime) / 1000;
        const newMultiplier = 1 + 0.06 * elapsedTime + 0.01 * Math.pow(elapsedTime, 2);
        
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
      // After a crash, wait 3 seconds then reset to IDLE, which will trigger the next round's countdown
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
            hasBet={state.hasBet}
          />
        </div>
      </CardContent>
    </Card>
  );
}
