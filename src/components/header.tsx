
"use client"

import { Bot, User, Wallet, RefreshCcw, History, Gift } from "lucide-react"
import { Avatar, AvatarFallback, AvatarImage } from "./ui/avatar"
import { DepositDialog } from "./deposit"
import { WithdrawDialog } from "./withdraw"
import { Switch } from "./ui/switch"
import { Label } from "./ui/label"
import { Button } from "./ui/button"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogDescription } from "./ui/dialog"
import { UserTransaction, UserTransactionHistory } from "./user-transaction-history"
import { ReferralDialog } from "./referral-dialog"
import { PaymentMethod } from "@/app/page"

type GameMode = "DEMO" | "REAL";

interface HeaderProps {
  balance: number;
  onDeposit: (amount: number, method: string) => void;
  onWithdraw: (amount: number, method: string) => void;
  gameMode: GameMode;
  onToggleMode: () => void;
  onResetDemo: () => void;
  transactions: UserTransaction[];
  depositMethods: PaymentMethod[];
  withdrawalMethods: PaymentMethod[];
  minWithdrawal: number;
  maxWithdrawal: number;
}

export function Header({ balance, onDeposit, onWithdraw, gameMode, onToggleMode, onResetDemo, transactions, depositMethods, withdrawalMethods, minWithdrawal, maxWithdrawal }: HeaderProps) {
  return (
    <header className="container mx-auto px-4 py-4">
      <div className="flex justify-between items-center bg-gray-800/50 backdrop-blur-sm p-4 rounded-xl border border-purple-500/20">
        <div className="flex items-center gap-3">
          <Bot className="w-8 h-8 text-purple-400" />
          <h1 className="text-2xl font-bold text-gray-50 tracking-wider">
            Aviator No1 Bot
          </h1>
        </div>
        <div className="flex items-center gap-4">
           <div className="flex items-center space-x-2">
            <Label htmlFor="game-mode-switch" className={gameMode === 'DEMO' ? 'text-accent' : 'text-gray-400'}>Demo</Label>
            <Switch
                id="game-mode-switch"
                checked={gameMode === 'REAL'}
                onCheckedChange={onToggleMode}
            />
            <Label htmlFor="game-mode-switch" className={gameMode === 'REAL' ? 'text-primary' : 'text-gray-400'}>Real</Label>
          </div>
          <div className="text-right hidden sm:block">
            <p className="font-bold text-lg">{balance.toFixed(2)}</p>
            <p className="text-xs text-gray-400">Balance</p>
          </div>
           {gameMode === 'DEMO' ? (
              <Button variant="outline" size="icon" onClick={onResetDemo} title="Reset Demo Balance">
                  <RefreshCcw className="h-4 w-4"/>
              </Button>
           ) : (
            <>
              <DepositDialog onDeposit={onDeposit} depositMethods={depositMethods} />
              <WithdrawDialog balance={balance} onWithdraw={onWithdraw} withdrawalMethods={withdrawalMethods} minWithdrawal={minWithdrawal} maxWithdrawal={maxWithdrawal} />
            </>
           )}
            <Dialog>
                <DialogTrigger asChild>
                    <Button variant="outline" size="icon" title="Transaction History">
                        <History className="h-4 w-4" />
                    </Button>
                </DialogTrigger>
                <DialogContent className="max-w-3xl">
                    <DialogHeader>
                        <DialogTitle>Transaction History</DialogTitle>
                        <DialogDescription>Your recent deposits and withdrawals.</DialogDescription>
                    </DialogHeader>
                    <UserTransactionHistory transactions={transactions} />
                </DialogContent>
            </Dialog>
            <ReferralDialog />
            <Dialog>
                <DialogTrigger asChild>
                    <Avatar className="cursor-pointer">
                        <AvatarImage src="https://placehold.co/100x100" alt="User" data-ai-hint="avatar person" />
                        <AvatarFallback>
                        <User />
                        </AvatarFallback>
                    </Avatar>
                </DialogTrigger>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>My Account</DialogTitle>
                        <DialogDescription>View your account details and referral information.</DialogDescription>
                    </DialogHeader>
                    {/* In a real app, more user details would go here */}
                     <ReferralDialog isTrigger={false}/>
                </DialogContent>
            </Dialog>
        </div>
      </div>
    </header>
  )
}

    