
"use client";

import { useReducer } from "react";
import { GameView } from "@/components/game/game-view";
import { Header } from "@/components/header";
import { useToast } from "@/hooks/use-toast";
import { UserTransaction, UserTransactionHistory } from "@/components/user-transaction-history";

type GameState = "IDLE" | "WAITING" | "PLAYING" | "CRASHED";
type GameMode = "DEMO" | "REAL";

export type PaymentMethod = {
  name: string;
  address?: string;
  qr?: string;
  icon: string | null;
  group: 'crypto' | 'other';
  addressPlaceholder?: string;
}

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
  minWithdrawal: number;
  maxWithdrawal: number;
  depositMethods: PaymentMethod[];
  withdrawalMethods: PaymentMethod[];
  autoApproveWithdrawals: boolean;
  autoApproveDeposits: boolean;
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
  | { type: "RESET_DEMO_BALANCE" }
  | { type: "ADD_PAYMENT_METHOD"; payload: PaymentMethod & { type: string } }
  | { type: "EDIT_PAYMENT_METHOD"; payload: { originalName: string, method: PaymentMethod, type: 'deposit' | 'withdrawal' } }
  | { type: "REMOVE_PAYMENT_METHOD"; payload: { name: string, type: 'deposit' | 'withdrawal' } }
  | { type: "SET_MIN_WITHDRAWAL"; payload: number }
  | { type: "SET_MAX_WITHDRAWAL"; payload: number }
  | { type: "TOGGLE_AUTO_APPROVE_WITHDRAWALS" }
  | { type: "TOGGLE_AUTO_APPROVE_DEPOSITS" };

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
  minWithdrawal: 10,
  maxWithdrawal: 500,
  autoApproveWithdrawals: false,
  autoApproveDeposits: true,
  depositMethods: [
    { name: 'USDT (TRC20)', address: 'TXYZ...ABCD', qr: 'https://placehold.co/200x200.png', icon: '/crypto/usdt.svg', group: 'crypto', addressPlaceholder: 'Your TRC20 Address' },
    { name: 'USDT (BEP20)', address: '0xABCD...WXYZ', qr: 'https://placehold.co/200x200.png', icon: '/crypto/usdt.svg', group: 'crypto', addressPlaceholder: 'Your BEP20 Address' },
    { name: 'USDT (ERC20)', address: '0x1234...ABCD', qr: 'https://placehold.co/200x200.png', icon: '/crypto/usdt.svg', group: 'crypto', addressPlaceholder: 'Your ERC20 Address' },
    { name: 'TON', address: 'TON_ADDRESS_HERE', qr: 'https://placehold.co/200x200.png', icon: '/crypto/ton.svg', group: 'crypto', addressPlaceholder: 'Your TON Address' },
    { name: 'BTC', address: 'bc1q...', qr: 'https://placehold.co/200x200.png', icon: '/crypto/btc.svg', group: 'crypto', addressPlaceholder: 'Your BTC Address' },
    { name: 'TRX', address: 'TRX_ADDRESS_HERE', qr: 'https://placehold.co/200x200.png', icon: '/crypto/trx.svg', group: 'crypto', addressPlaceholder: 'Your TRX Address' },
    { name: 'BNB', address: 'bnb1...', qr: 'https://placehold.co/200x200.png', icon: '/crypto/bnb.svg', group: 'crypto', addressPlaceholder: 'Your BNB Address' },
    { name: 'Binance UID', address: 'Your Binance UID', qr: 'https://placehold.co/200x200.png', icon: '/crypto/bnb.svg', group: 'other', addressPlaceholder: 'Your Binance UID' },
    { name: 'Nagad', address: 'Your Nagad Number', qr: 'https://placehold.co/200x200.png', icon: null, group: 'other', addressPlaceholder: 'Your Nagad Number' },
    { name: 'Bkash', address: 'Your Bkash Number', qr: 'https://placehold.co/200x200.png', icon: null, group: 'other', addressPlaceholder: 'Your Bkash Number' },
  ],
  withdrawalMethods: [
    { name: 'USDT (TRC20)', icon: '/crypto/usdt.svg', addressPlaceholder: 'TRC20 Address', group: 'crypto' },
    { name: 'USDT (BEP20)', icon: '/crypto/usdt.svg', addressPlaceholder: 'BEP20 Address', group: 'crypto' },
    { name: 'USDT (ERC20)', icon: '/crypto/usdt.svg', addressPlaceholder: 'ERC20 Address', group: 'crypto' },
    { name: 'TON', icon: '/crypto/ton.svg', addressPlaceholder: 'TON Address', group: 'crypto' },
    { name: 'BTC', icon: '/crypto/btc.svg', addressPlaceholder: 'BTC Address', group: 'crypto' },
    { name: 'TRX', icon: '/crypto/trx.svg', addressPlaceholder: 'TRX Address', group: 'crypto' },
    { name: 'BNB', icon: '/crypto/bnb.svg', addressPlaceholder: 'BNB Address', group: 'crypto' },
    { name: 'Binance UID', icon: '/crypto/bnb.svg', addressPlaceholder: 'Your Binance UID', group: 'other' },
    { name: 'Nagad', icon: null, addressPlaceholder: 'Your Nagad Number', group: 'other' },
    { name: 'Bkash', icon: null, addressPlaceholder: 'Your Bkash Number', group: 'other' },
  ]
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
            status: state.autoApproveDeposits ? 'Completed' : 'Pending'
        };
      return { 
          ...state, 
          balance: state.autoApproveDeposits ? state.balance + action.payload.amount : state.balance, 
          transactions: [newDeposit, ...state.transactions] 
      };
    case "WITHDRAW":
      if (state.balance < action.payload.amount) return state;
       const newWithdrawal: UserTransaction = {
            id: state.transactions.length + 1,
            type: 'Withdrawal',
            amount: action.payload.amount,
            method: action.payload.method,
            date: new Date(),
            status: state.autoApproveWithdrawals ? 'Completed' : 'Pending'
        };
      return { 
          ...state, 
          balance: state.autoApproveWithdrawals ? state.balance - action.payload.amount : state.balance,
          transactions: [newWithdrawal, ...state.transactions] 
      };
    case "TOGGLE_GAME_MODE":
      return { ...state, gameMode: state.gameMode === 'REAL' ? 'DEMO' : 'REAL' };
    case "SET_REFERRAL_COMMISSION_RATE":
        return { ...state, referralCommissionRate: action.payload };
    case "RESET_DEMO_BALANCE":
        if (state.gameMode === 'DEMO') {
            return { ...state, demoBalance: 1000 };
        }
        return state;
    case "ADD_PAYMENT_METHOD":
        const { type, ...newMethod } = action.payload;
        if (type === 'deposit') {
            return { ...state, depositMethods: [...state.depositMethods, newMethod] };
        }
        return { ...state, withdrawalMethods: [...state.withdrawalMethods, newMethod]};
    case "EDIT_PAYMENT_METHOD": {
        const { originalName, method, type } = action.payload;
        if (type === 'deposit') {
            return { ...state, depositMethods: state.depositMethods.map(m => m.name === originalName ? method : m) };
        }
        return { ...state, withdrawalMethods: state.withdrawalMethods.map(m => m.name === originalName ? method : m) };
    }
    case "REMOVE_PAYMENT_METHOD":
        if (action.payload.type === 'deposit') {
            return { ...state, depositMethods: state.depositMethods.filter(m => m.name !== action.payload.name) };
        }
        return { ...state, withdrawalMethods: state.withdrawalMethods.filter(m => m.name !== action.payload.name) };
    case "SET_MIN_WITHDRAWAL":
        return { ...state, minWithdrawal: action.payload };
    case "SET_MAX_WITHDRAWAL":
        return { ...state, maxWithdrawal: action.payload };
    case "TOGGLE_AUTO_APPROVE_WITHDRAWALS":
        return { ...state, autoApproveWithdrawals: !state.autoApproveWithdrawals };
    case "TOGGLE_AUTO_APPROVE_DEPOSITS":
        return { ...state, autoApproveDeposits: !state.autoApproveDeposits };
    default:
      return state;
  }
}

export default function Home() {
  const [state, dispatch] = useReducer(gameReducer, initialState);
  const { toast } = useToast();

  const handleDeposit = (amount: number, method: string) => {
    dispatch({ type: 'DEPOSIT', payload: { amount, method } });
    if (state.autoApproveDeposits) {
        toast({
            title: "Deposit Successful",
            description: `Your balance has been updated with ${amount.toFixed(2)}.`,
        });
    } else {
        toast({
            title: "Deposit Request Submitted",
            description: `Your request to deposit ${amount.toFixed(2)} is now pending approval.`,
        });
    }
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
    
    if(state.autoApproveWithdrawals) {
         toast({
            title: "Withdrawal Successful",
            description: `Your withdrawal of ${amount.toFixed(2)} has been processed.`,
        });
    } else {
         toast({
            title: "Withdrawal Request Submitted",
            description: `Your request to withdraw ${amount.toFixed(2)} is now pending approval.`,
        });
    }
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
        depositMethods={state.depositMethods}
        withdrawalMethods={state.withdrawalMethods}
        minWithdrawal={state.minWithdrawal}
        maxWithdrawal={state.maxWithdrawal}
      />
      <main className="flex-1 container mx-auto py-8 px-4 space-y-8">
        <GameView state={state} dispatch={dispatch} toast={toast} />
      </main>
    </div>
  );
}

    