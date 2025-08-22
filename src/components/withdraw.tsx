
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
import { PaymentMethod } from "@/app/page";


interface WithdrawDialogProps {
  balance: number;
  onWithdraw: (amount: number, method: string) => void;
  withdrawalMethods: PaymentMethod[];
  minWithdrawal: number;
  maxWithdrawal: number;
}


export function WithdrawDialog({ balance, onWithdraw, withdrawalMethods, minWithdrawal, maxWithdrawal }: WithdrawDialogProps) {
  const [open, setOpen] = useState(false);
  const [withdrawAmount, setWithdrawAmount] = useState(10);
  const [address, setAddress] = useState("");
  const [currentMethod, setCurrentMethod] = useState("USDT (TRC20)");
  const { toast } = useToast();

  const cryptoCurrencies = withdrawalMethods.filter(m => m.group === 'crypto');
  const otherCurrencies = withdrawalMethods.filter(m => m.group === 'other');

  const handleWithdraw = () => {
    if (withdrawAmount < minWithdrawal) {
        toast({ title: "Error", description: `Minimum withdrawal is ${minWithdrawal} USDT.`, variant: "destructive" });
        return;
    }
    if (withdrawAmount > maxWithdrawal) {
        toast({ title: "Error", description: `Maximum withdrawal is ${maxWithdrawal} USDT.`, variant: "destructive" });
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

  const renderContent = (currency: PaymentMethod) => (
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
            <p>Minimum Withdrawal: {minWithdrawal} USDT</p>
            <p>Maximum Withdrawal: {maxWithdrawal} USDT</p>
            <p>Your balance: {balance.toFixed(2)} USDT</p>
        </div>
        <Button onClick={handleWithdraw} className="w-full">Withdraw</Button>
    </div>
  )

  const handleTabChange = (value: string) => {
    setCurrentMethod(value);
    setAddress("");
  };

  const getCryptoSubTabs = () => {
    const usdtCurrencies = cryptoCurrencies.filter(c => c.name.startsWith('USDT'));
    const otherCrypto = cryptoCurrencies.filter(c => !c.name.startsWith('USDT'));
    return (
        <>
            <Tabs defaultValue={usdtCurrencies[0]?.name} className="w-full" onValueChange={handleTabChange}>
                <TabsList className="grid w-full grid-cols-4">
                    {usdtCurrencies.slice(0, 3).map((c) => <TabsTrigger key={c.name} value={c.name} className="text-xs px-1">{c.name.replace('USDT ','')}</TabsTrigger>)}
                    {otherCrypto.length > 0 && <TabsTrigger value="OtherCrypto" className="text-xs px-1">Other</TabsTrigger>}
                </TabsList>
                    {usdtCurrencies.map((currency) => (
                        <TabsContent key={currency.name} value={currency.name} className="mt-4">
                            {renderContent(currency)}
                        </TabsContent>
                    ))}
                {otherCrypto.length > 0 && 
                <TabsContent value="OtherCrypto" className="mt-4">
                     <Tabs defaultValue={otherCrypto[0]?.name} className="w-full" onValueChange={handleTabChange}>
                        <TabsList className={`grid w-full grid-cols-${Math.min(otherCrypto.length, 4)}`}>
                            {otherCrypto.map((c) => <TabsTrigger key={c.name} value={c.name} className="text-xs px-1">{c.name}</TabsTrigger>)}
                        </TabsList>
                        {otherCrypto.map((currency) => (
                            <TabsContent key={currency.name} value={currency.name} className="mt-4">
                                {renderContent(currency)}
                            </TabsContent>
                        ))}
                     </Tabs>
                </TabsContent>
                }
            </Tabs>
        </>
    );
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
                <TabsTrigger value="crypto" disabled={cryptoCurrencies.length === 0}>Crypto</TabsTrigger>
                <TabsTrigger value="other" disabled={otherCurrencies.length === 0}>Other</TabsTrigger>
            </TabsList>
            <TabsContent value="crypto">
               {cryptoCurrencies.length > 0 && getCryptoSubTabs()}
            </TabsContent>
            <TabsContent value="other">
                {otherCurrencies.length > 0 && 
                <Tabs defaultValue={otherCurrencies[0].name} className="w-full" onValueChange={handleTabChange}>
                    <TabsList className={`grid w-full grid-cols-${Math.min(otherCurrencies.length, 3)}`}>
                      {otherCurrencies.map((c) => <TabsTrigger key={c.name} value={c.name} className="text-xs px-1">{c.name}</TabsTrigger>)}
                    </TabsList>
                    {otherCurrencies.map((currency) => (
                        <TabsContent key={currency.name} value={currency.name} className="mt-4">
                           {renderContent(currency)}
                        </TabsContent>
                    ))}
                </Tabs>
                }
            </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
}

    