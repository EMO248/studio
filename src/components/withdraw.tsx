
"use client"

import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { DollarSign, CreditCard } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import Image from "next/image";

interface WithdrawDialogProps {
  balance: number;
  onWithdraw: (amount: number, method: string) => void;
}

const cryptoCurrencies = [
  { name: 'USDT (TRC20)', icon: '/crypto/usdt.svg', addressPlaceholder: 'TRC20 Address' },
  { name: 'USDT (BEP20)', icon: '/crypto/usdt.svg', addressPlaceholder: 'BEP20 Address' },
  { name: 'USDT (ERC20)', icon: '/crypto/usdt.svg', addressPlaceholder: 'ERC20 Address' },
  { name: 'TON', icon: '/crypto/ton.svg', addressPlaceholder: 'TON Address' },
  { name: 'BTC', icon: '/crypto/btc.svg', addressPlaceholder: 'BTC Address' },
  { name: 'TRX', icon: '/crypto/trx.svg', addressPlaceholder: 'TRX Address' },
  { name: 'BNB', icon: '/crypto/bnb.svg', addressPlaceholder: 'BNB Address' },
];

const fiatCurrencies = [
    { name: 'Binance UID', icon: '/crypto/bnb.svg', addressPlaceholder: 'Your Binance UID'},
    { name: 'Nagad', icon: null, addressPlaceholder: 'Your Nagad Number'},
    { name: 'Bkash', icon: null, addressPlaceholder: 'Your Bkash Number'},
]

export function WithdrawDialog({ balance, onWithdraw }: WithdrawDialogProps) {
  const [open, setOpen] = useState(false);
  const [withdrawAmount, setWithdrawAmount] = useState(10);
  const [address, setAddress] = useState("");
  const [currentMethod, setCurrentMethod] = useState("USDT (TRC20)");
  const { toast } = useToast();

  const handleWithdraw = () => {
    if (withdrawAmount < 1) {
        toast({ title: "Error", description: "Minimum withdrawal is 1 USDT.", variant: "destructive" });
        return;
    }
    if (withdrawAmount > 100) {
        toast({ title: "Error", description: "Maximum withdrawal is 100 USDT.", variant: "destructive" });
        return;
    }
    if (withdrawAmount > balance) {
        toast({ title: "Error", description: "Insufficient balance.", variant: "destructive" });
        return;
    }
    if (!address) {
        toast({ title: "Error", description: "Please enter a withdrawal address.", variant: "destructive" });
        return;
    }

    onWithdraw(withdrawAmount, currentMethod);
    setOpen(false);
    setAddress("");
    setWithdrawAmount(10);
  }

  const renderContent = (currency: {name: string, icon: string | null, addressPlaceholder: string}) => (
    <div className="space-y-4">
        <div className="flex items-center justify-center gap-2 font-bold text-lg">
            {currency.icon ? <Image src={currency.icon} width={24} height={24} alt={currency.name}/> : <CreditCard/>}
            <span>{currency.name}</span>
        </div>
        <div>
            <Label htmlFor="address">Withdrawal Address</Label>
            <Input id="address" value={address} onChange={(e) => setAddress(e.target.value)} placeholder={currency.addressPlaceholder} />
        </div>
        <div>
            <Label htmlFor="amount">Amount (USDT)</Label>
            <Input id="amount" type="number" value={withdrawAmount} onChange={(e) => setWithdrawAmount(parseFloat(e.target.value))} />
        </div>
        <div className="text-xs text-muted-foreground space-y-1 text-center">
            <p>Minimum Withdrawal: 1 USDT</p>
            <p>Maximum Withdrawal: 100 USDT</p>
            <p>Your balance: {balance.toFixed(2)} USDT</p>
        </div>
        <Button onClick={handleWithdraw} className="w-full">Withdraw</Button>
    </div>
  )

  const handleTabChange = (value: string) => {
    setCurrentMethod(value);
    setAddress("");
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" className="gap-2">
          <DollarSign className="w-4 h-4" />
          Withdraw
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Withdraw Funds</DialogTitle>
          <DialogDescription>
            Select a method and enter your details to withdraw.
          </DialogDescription>
        </DialogHeader>
        <Tabs defaultValue="crypto" className="w-full">
            <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger value="crypto">Crypto</TabsTrigger>
                <TabsTrigger value="fiat">Other</TabsTrigger>
            </TabsList>
            <TabsContent value="crypto">
                <Tabs defaultValue="USDT (TRC20)" className="w-full" onValueChange={handleTabChange}>
                <TabsList className="grid w-full grid-cols-4">
                    {cryptoCurrencies.slice(0, 3).map((c) => <TabsTrigger key={c.name} value={c.name} className="text-xs px-1">{c.name.replace('USDT ','')}</TabsTrigger>)}
                    <TabsTrigger value="OtherCrypto" className="text-xs px-1">Other</TabsTrigger>
                </TabsList>
                    {cryptoCurrencies.map((currency) => (
                        <TabsContent key={currency.name} value={currency.name} className="mt-4">
                            {renderContent(currency)}
                        </TabsContent>
                    ))}
                <TabsContent value="OtherCrypto" className="mt-4">
                     <Tabs defaultValue="TON" className="w-full" onValueChange={handleTabChange}>
                        <TabsList className="grid w-full grid-cols-4">
                            {cryptoCurrencies.slice(3).map((c) => <TabsTrigger key={c.name} value={c.name} className="text-xs px-1">{c.name}</TabsTrigger>)}
                        </TabsList>
                        {cryptoCurrencies.slice(3).map((currency) => (
                            <TabsContent key={currency.name} value={currency.name} className="mt-4">
                                {renderContent(currency)}
                            </TabsContent>
                        ))}
                     </Tabs>
                </TabsContent>
                </Tabs>
            </TabsContent>
            <TabsContent value="fiat">
                <Tabs defaultValue="Binance UID" className="w-full" onValueChange={handleTabChange}>
                    <TabsList className="grid w-full grid-cols-3">
                      {fiatCurrencies.map((c) => <TabsTrigger key={c.name} value={c.name} className="text-xs px-1">{c.name}</TabsTrigger>)}
                    </TabsList>
                    {fiatCurrencies.map((currency) => (
                        <TabsContent key={currency.name} value={currency.name} className="mt-4">
                           {renderContent(currency)}
                        </TabsContent>
                    ))}
                </Tabs>
            </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
}
