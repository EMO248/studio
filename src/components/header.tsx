
"use client"

import { Bot, User, Wallet } from "lucide-react"
import { Avatar, AvatarFallback, AvatarImage } from "./ui/avatar"

export function Header({ balance }: { balance: number }) {
  return (
    <header className="container mx-auto px-4 py-4">
      <div className="flex justify-between items-center bg-card/30 backdrop-blur-sm p-4 rounded-xl border border-primary/20">
        <div className="flex items-center gap-3">
          <Bot className="w-8 h-8 text-primary" />
          <h1 className="text-2xl font-bold text-primary-foreground tracking-wider">
            BattingBot Bonanza
          </h1>
        </div>
        <div className="flex items-center gap-4">
          <div className="text-right hidden sm:block">
            <p className="font-bold text-lg">{balance.toFixed(2)}</p>
            <p className="text-xs text-muted-foreground">Balance</p>
          </div>
          <div className="flex items-center gap-2 p-2 rounded-full bg-secondary">
             <Wallet className="h-5 w-5 text-primary" />
          </div>
          <Avatar>
            <AvatarImage src="https://placehold.co/100x100" alt="User" data-ai-hint="avatar person" />
            <AvatarFallback>
              <User />
            </AvatarFallback>
          </Avatar>
        </div>
      </div>
    </header>
  )
}
