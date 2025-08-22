
"use client";

import { useReducer } from "react";
import { GameView } from "@/components/game/game-view";
import { Header } from "@/components/header";
import { useToast } from "@/hooks/use-toast";
import { UserTransaction, UserTransactionHistory } from "@/components/user-transaction-history";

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
  transactions: UserTransaction[];
  referralCommissionRate: number;
}

export type Action =
  | { type: "SET_BET_AMOUNT"; payload: number }
  | { type: "SET_AUTO_WITHDRAW"; payload: number }
  | { type: "PLACE_BET" }
  | { type: "CANCEL_BET" }
  | { type: "START_COUNTDOWN" }
  | { type: "START_GAME"; payload: { crashPoint: number } }
  | { type: "SET_NEXT_CRASH_POINT"; payload: number | null }
  | { type: "UPDATE_MULTIPLIER"; payload: number }
  | { type: "CASH_OUT"; payload: number }
  | { type: "CRASH" }
  | { type: "RESET" }
  | { type: "TICK_COUNTDOWN" }
  | { type: "DEPOSIT"; payload: { amount: number, method: string } }
  | { type: "WITHDRAW"; payload: { amount: number, method: string } }
  | { type: "TOGGLE_GAME_MODE" }
  | { type: "SET_REFERRAL_COMMISSION_RATE", payload: number }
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
  transactions: [
    { id: 1, type: 'Deposit', amount: 100, method: 'USDT (TRC20)', date: new Date(Date.now() - 86400000 * 2), status: 'Completed' },
    { id: 2, type: 'Withdrawal', amount: 50, method: 'BTC', date: new Date(Date.now() - 86400000), status: 'Pending' },
    { id: 3, type: 'Deposit', amount: 200, method: 'Nagad', date: new Date(), status: 'Completed' },
  ],
  referralCommissionRate: 5, // Default to 5%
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
      // No state change needed here, just mark that user has bet for the next round
      return {
        ...state,
        hasBet: true,
      };
    case "CANCEL_BET":
        if(!state.hasBet) return state;
      return {
        ...state,
        hasBet: false
      };
    case "START_COUNTDOWN":
       return { ...state, gameState: "WAITING", countdown: 5 };
    case "START_GAME":
      return {
        ...state,
        gameState: "PLAYING",
        crashPoint: action.payload.crashPoint,
        multiplier: 1.0,
        balance: (state.hasBet && state.gameMode === 'REAL') ? state.balance - state.betAmount : state.balance,
        demoBalance: (state.hasBet && state.gameMode === 'DEMO') ? state.demoBalance - state.betAmount : state.demoBalance,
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
        // hasBet is intentionally not reset here, bets are placed for the *next* round.
        gameHash: `${Math.random().toString(36).substring(2, 15)}...`,
      };
    case "TICK_COUNTDOWN":
       return { ...state, countdown: state.countdown - 0.1 };
    case "DEPOSIT":
        const newDeposit: UserTransaction = {
            id: state.transactions.length + 1,
            type: 'Deposit',
            amount: action.payload.amount,
            method: action.payload.method,
            date: new Date(),
            status: 'Completed'
        };
      return { ...state, balance: state.balance + action.payload.amount, transactions: [newDeposit, ...state.transactions] };
    case "WITHDRAW":
      if (state.balance < action.payload.amount) return state;
       const newWithdrawal: UserTransaction = {
            id: state.transactions.length + 1,
            type: 'Withdrawal',
            amount: action.payload.amount,
            method: action.payload.method,
            date: new Date(),
            status: 'Pending'
        };
      return { ...state, balance: state.balance - action.payload.amount, transactions: [newWithdrawal, ...state.transactions] };
    case "TOGGLE_GAME_MODE":
      return { ...state, gameMode: state.gameMode === 'REAL' ? 'DEMO' : 'REAL' };
    case "SET_REFERRAL_COMMISSION_RATE":
        return { ...state, referralCommissionRate: action.payload };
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

  const handleDeposit = (amount: number, method: string) => {
    dispatch({ type: 'DEPOSIT', payload: { amount, method } });
    toast({
        title: "Deposit Successful",
        description: `Your balance has been updated with ${amount.toFixed(2)}.`,
    });
  }

  const handleWithdraw = (amount: number, method: string) => {
    if (amount > state.balance) {
      toast({
        title: "Withdrawal Failed",
        description: "Insufficient balance.",
        variant: "destructive",
      });
      return;
    }
    dispatch({ type: 'WITHDRAW', payload: {amount, method} });
    toast({
        title: "Withdrawal Request Submitted",
        description: `Your request to withdraw ${amount.toFixed(2)} is now pending approval.`,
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
        transactions={state.transactions}
      />
      <main className="flex-1 container mx-auto py-8 px-4 space-y-8">
        <GameView state={state} dispatch={dispatch} toast={toast} />
      </main>
    </div>
  );
}
