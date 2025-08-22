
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
import { Copy, Landmark, CreditCard } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import Image from "next/image";
import { PaymentMethod } from "@/app/page";

interface DepositDialogProps {
  onDeposit: (amount: number, method: string) => void;
  depositMethods: PaymentMethod[];
}

export function DepositDialog({ onDeposit, depositMethods }: DepositDialogProps) {
  const [open, setOpen] = useState(false);
  const [amount, setAmount] = useState<number | string>(10);
  const [currentMethod, setCurrentMethod] = useState<PaymentMethod | null>(depositMethods.length > 0 ? depositMethods[0] : null);
  const { toast } = useToast();

  const cryptoCurrencies = depositMethods.filter(m => m.group === 'crypto');
  const otherCurrencies = depositMethods.filter(m => m.group === 'other');

  const handleCopy = (address: string) => {
    navigator.clipboard.writeText(address);
    toast({
      title: "Copied!",
      description: "Deposit address copied to clipboard.",
    });
  };

  const handleDepositRequest = () => {
      const depositAmount = parseFloat(amount as string);
      if (isNaN(depositAmount) || depositAmount <= 0) {
          toast({ title: "Error", description: "Please enter a valid deposit amount.", variant: "destructive" });
          return;
      }
      if (!currentMethod) {
          toast({ title: "Error", description: "Please select a deposit method.", variant: "destructive" });
          return;
      }
      onDeposit(depositAmount, currentMethod.name);
      setOpen(false);
      setAmount(10);
  };
  
  const handleTabChange = (name: string) => {
    const newMethod = depositMethods.find(m => m.name === name);
    if(newMethod) {
        setCurrentMethod(newMethod);
    }
  }
  
  const renderCryptoContent = (currency: PaymentMethod) => (
    <div className="space-y-4 text-center">
        <div className="mx-auto" data-ai-hint="qr code">
            <Image src={currency.qr!} alt={`${currency.name} QR Code`} width={160} height={160} className="rounded-lg" />
        </div>
        <div>
            <Label htmlFor="deposit-address" className="sr-only">Deposit Address</Label>
            <div className="relative">
                <Input id="deposit-address" value={currency.address} readOnly className="pr-10 text-center font-mono text-sm" />
                <Button variant="ghost" size="icon" className="absolute right-1 top-1/2 -translate-y-1/2 h-8 w-8" onClick={() => handleCopy(currency.address!)}>
                    <Copy className="h-4 w-4" />
                </Button>
            </div>
        </div>
        <div className="text-xs text-muted-foreground space-y-1">
            <p>Send only {currency.name} to this address.</p>
            <p>Your account will be credited after confirmation.</p>
        </div>
        <div>
            <Label htmlFor="deposit-amount">Amount</Label>
            <Input id="deposit-amount" type="number" value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="Enter amount" />
        </div>
        <Button onClick={handleDepositRequest}>I have sent the payment</Button>
    </div>
  );

  const renderOtherContent = (currency: PaymentMethod) => (
     <div className="space-y-4 text-center">
        <div className="flex items-center justify-center gap-2 font-bold text-lg">
            {currency.icon ? <Image src={currency.icon} width={24} height={24} alt={currency.name}/> : <CreditCard/>}
            <span>{currency.name}</span>
        </div>
        <div className="bg-muted p-4 rounded-lg">
            <p className="font-mono text-lg">{currency.address}</p>
        </div>
        <div className="text-xs text-muted-foreground space-y-1">
            <p>Please contact support after making a deposit.</p>
            <p>Your account will be credited after confirmation.</p>
        </div>
         <div>
            <Label htmlFor="deposit-amount-other">Amount</Label>
            <Input id="deposit-amount-other" type="number" value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="Enter amount" />
        </div>
        <Button onClick={handleDepositRequest}>I have sent the payment</Button>
    </div>
  );

  const cryptoGroups = Array.from(new Set(cryptoCurrencies.map(c => c.name.startsWith("USDT") ? "USDT" : c.name)));
  
  const getCryptoSubTabs = () => {
    const usdtCurrencies = cryptoCurrencies.filter(c => c.name.startsWith('USDT'));
    const otherCrypto = cryptoCurrencies.filter(c => !c.name.startsWith('USDT'));
    return (
        <>
            <Tabs defaultValue={usdtCurrencies[0]?.name} className="w-full" onValueChange={handleTabChange}>
                <TabsList className="grid w-full grid-cols-4">
                    {usdtCurrencies.slice(0, 3).map((c) => <TabsTrigger key={c.name} value={c.name} className="text-xs px-1">{c.name.replace('USDT ', '')}</TabsTrigger>)}
                    {otherCrypto.length > 0 && <TabsTrigger value="OtherCrypto" className="text-xs px-1">More</TabsTrigger>}
                </TabsList>
                 {usdtCurrencies.map((currency) => (
                    <TabsContent key={currency.name} value={currency.name} className="mt-4">
                        {renderCryptoContent(currency)}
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
                                    {renderCryptoContent(currency)}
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
          <Landmark className="w-4 h-4" />
          Deposit
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Deposit</DialogTitle>
          <DialogDescription>
            Select a currency and send funds. Click the button below once payment is sent to create a deposit request.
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
               {otherCurrencies.length > 0 && (
                <Tabs defaultValue={otherCurrencies[0].name} className="w-full" onValueChange={handleTabChange}>
                    <TabsList className={`grid w-full grid-cols-${Math.min(otherCurrencies.length, 3)}`}>
                      {otherCurrencies.map((c) => <TabsTrigger key={c.name} value={c.name} className="text-xs px-1">{c.name}</TabsTrigger>)}
                    </TabsList>
                    {otherCurrencies.map((currency) => (
                        <TabsContent key={currency.name} value={currency.name} className="mt-4">
                            {renderOtherContent(currency)}
                        </TabsContent>
                    ))}
                </Tabs>
               )}
            </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
}

    
