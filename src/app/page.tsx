
"use client";

import { useReducer } from "react";
import { GameView } from "@/components/game/game-view";
import { Header } from "@/components/header";
import { useToast } from "@/hooks/use-toast";

type GameState = "IDLE" | "WAITING" | "PLAYING" | "CRASHED";
type GameMode = "DEMO" | "REAL";


export interface State {
  gameState: GameState;
  gameMode: GameMode;
  balance: number;
  demoBalance: number;
  betAmount: number;
  autoWithdraw: number;
  history: number[];
  multiplier: number;
  crashPoint: number | null;
  countdown: number;
  hasBet: boolean;
  gameHash: string;
  nextCrashPoint: number | null;
}

export type Action =
  | { type: "SET_BET_AMOUNT"; payload: number }
  | { type: "SET_AUTO_WITHDRAW"; payload: number }
  | { type: "PLACE_BET" }
  | { type: "CANCEL_BET" }
  | { type: "START_GAME"; payload: { crashPoint: number } }
  | { type: "SET_NEXT_CRASH_POINT"; payload: number | null }
  | { type: "UPDATE_MULTIPLIER"; payload: number }
  | { type: "CASH_OUT"; payload: number }
  | { type: "CRASH" }
  | { type: "RESET" }
  | { type: "TICK_COUNTDOWN" }
  | { type: "DEPOSIT"; payload: number }
  | { type: "WITHDRAW"; payload: number }
  | { type: "TOGGLE_GAME_MODE" }
  | { type: "RESET_DEMO_BALANCE" };

export const initialState: State = {
  gameState: "IDLE",
  gameMode: "DEMO",
  balance: 1000,
  demoBalance: 1000,
  betAmount: 10,
  autoWithdraw: 2.0,
  history: [1.23, 2.45, 1.01, 5.67, 3.14, 10.2, 1.0, 2.1, 4.3],
  multiplier: 1.0,
  crashPoint: null,
  countdown: 5,
  hasBet: false,
  gameHash: "ab12cdef34...",
  nextCrashPoint: null,
};

export function gameReducer(state: State, action: Action): State {
    const activeBalance = state.gameMode === "REAL" ? state.balance : state.demoBalance;
    const updateBalanceKey = state.gameMode === "REAL" ? "balance" : "demoBalance";

  switch (action.type) {
    case "SET_BET_AMOUNT":
      return { ...state, betAmount: action.payload };
    case "SET_AUTO_WITHDRAW":
      return { ...state, autoWithdraw: action.payload };
    case "PLACE_BET":
      if (activeBalance < state.betAmount) return state;
      return {
        ...state,
        gameState: "WAITING",
        [updateBalanceKey]: activeBalance - state.betAmount,
        hasBet: true,
        countdown: 5,
      };
    case "CANCEL_BET":
      return {
        ...state,
        gameState: "IDLE",
        [updateBalanceKey]: activeBalance + state.betAmount,
        hasBet: false
      };
    case "START_GAME":
      return {
        ...state,
        gameState: "PLAYING",
        crashPoint: action.payload.crashPoint,
        multiplier: 1.0,
      };
    case "SET_NEXT_CRASH_POINT":
      return { ...state, nextCrashPoint: action.payload };
    case "UPDATE_MULTIPLIER":
      return { ...state, multiplier: action.payload };
    case "CASH_OUT":
      return {
        ...state,
        [updateBalanceKey]: activeBalance + state.betAmount * action.payload,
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
    case "DEPOSIT":
      return { ...state, balance: state.balance + action.payload };
    case "WITHDRAW":
      if (state.balance < action.payload) return state;
      return { ...state, balance: state.balance - action.payload };
    case "TOGGLE_GAME_MODE":
      return { ...state, gameMode: state.gameMode === 'REAL' ? 'DEMO' : 'REAL' };
    case "RESET_DEMO_BALANCE":
        if (state.gameMode === 'DEMO') {
            return { ...state, demoBalance: 1000 };
        }
        return state;
    default:
      return state;
  }
}

export default function Home() {
  const [state, dispatch] = useReducer(gameReducer, initialState);
  const { toast } = useToast();

  const handleDeposit = (amount: number) => {
    dispatch({ type: 'DEPOSIT', payload: amount });
    toast({
        title: "Deposit Successful",
        description: `You have deposited ${amount.toFixed(2)}.`,
    });
  }

  const handleWithdraw = (amount: number) => {
    if (amount > state.balance) {
      toast({
        title: "Withdrawal Failed",
        description: "Insufficient balance.",
        variant: "destructive",
      });
      return;
    }
    dispatch({ type: 'WITHDRAW', payload: amount });
    toast({
        title: "Withdrawal Successful",
        description: `You have withdrawn ${amount.toFixed(2)}.`,
    });
  }

  const activeBalance = state.gameMode === 'REAL' ? state.balance : state.demoBalance;

  return (
    <div className="flex flex-col flex-1 h-full">
      <Header 
        balance={activeBalance} 
        onDeposit={handleDeposit} 
        onWithdraw={handleWithdraw}
        gameMode={state.gameMode}
        onToggleMode={() => dispatch({ type: 'TOGGLE_GAME_MODE'})}
        onResetDemo={() => {
            dispatch({ type: 'RESET_DEMO_BALANCE' });
            toast({ title: "Demo Balance Reset", description: "Your demo balance has been reset to 1,000." });
        }}
      />
      <main className="flex-1 container mx-auto py-8 px-4">
        <GameView state={state} dispatch={dispatch} toast={toast} />
      </main>
    </div>
  );
}
