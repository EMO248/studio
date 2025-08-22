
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

interface DepositDialogProps {
  onDeposit: (amount: number, method: string) => void;
}

const cryptoCurrencies = [
  { name: 'USDT (TRC20)', address: 'TXYZ...ABCD', qr: 'https://placehold.co/200x200.png', icon: '/crypto/usdt.svg' },
  { name: 'USDT (BEP20)', address: '0xABCD...WXYZ', qr: 'https://placehold.co/200x200.png', icon: '/crypto/usdt.svg' },
  { name: 'USDT (ERC20)', address: '0x1234...ABCD', qr: 'https://placehold.co/200x200.png', icon: '/crypto/usdt.svg' },
  { name: 'TON', address: 'TON_ADDRESS_HERE', qr: 'https://placehold.co/200x200.png', icon: '/crypto/ton.svg' },
  { name: 'BTC', address: 'bc1q...', qr: 'https://placehold.co/200x200.png', icon: '/crypto/btc.svg' },
  { name: 'TRX', address: 'TRX_ADDRESS_HERE', qr: 'https://placehold.co/200x200.png', icon: '/crypto/trx.svg' },
  { name: 'BNB', address: 'bnb1...', qr: 'https://placehold.co/200x200.png', icon: '/crypto/bnb.svg' },
];

const otherCurrencies = [
    { name: 'Binance UID', address: 'Your Binance UID', qr: 'https://placehold.co/200x200.png', icon: '/crypto/bnb.svg' },
    { name: 'Nagad', address: 'Your Nagad Number', qr: 'https://placehold.co/200x200.png', icon: null },
    { name: 'Bkash', address: 'Your Bkash Number', qr: 'https://placehold.co/200x200.png', icon: null },
];

export function DepositDialog({ onDeposit }: DepositDialogProps) {
  const [open, setOpen] = useState(false);
  const { toast } = useToast();

  const handleCopy = (address: string) => {
    navigator.clipboard.writeText(address);
    toast({
      title: "Copied!",
      description: "Deposit address copied to clipboard.",
    });
  };

  // This simulates a successful deposit for the demo.
  // In a real app, this would be triggered by a webhook from a payment processor.
  const handleSimulateDeposit = (method: string) => {
    const randomAmount = Math.floor(Math.random() * (500 - 50 + 1)) + 50;
    onDeposit(randomAmount, method);
    setOpen(false);
  }

  const renderCryptoContent = (currency: { name: string; address: string; qr: string; icon: string | null; }) => (
    <div className="space-y-4 text-center">
        <div className="mx-auto" data-ai-hint="qr code">
            <Image src={currency.qr} alt={`${currency.name} QR Code`} width={160} height={160} className="rounded-lg" />
        </div>
        <div>
            <Label htmlFor="deposit-address" className="sr-only">Deposit Address</Label>
            <div className="relative">
                <Input id="deposit-address" value={currency.address} readOnly className="pr-10 text-center font-mono text-sm" />
                <Button variant="ghost" size="icon" className="absolute right-1 top-1/2 -translate-y-1/2 h-8 w-8" onClick={() => handleCopy(currency.address)}>
                    <Copy className="h-4 w-4" />
                </Button>
            </div>
        </div>
        <div className="text-xs text-muted-foreground space-y-1">
            <p>Minimum Deposit: 1 USDT</p>
            <p>Maximum Deposit: No limit</p>
            <p>Please send only {currency.name} to this address.</p>
        </div>
        <Button onClick={() => handleSimulateDeposit(currency.name)}>Simulate Successful Deposit</Button>
    </div>
  );

  const renderOtherContent = (currency: { name: string; address: string; icon: string | null; }) => (
     <div className="space-y-4 text-center">
        <div className="flex items-center justify-center gap-2 font-bold text-lg">
            {currency.icon ? <Image src={currency.icon} width={24} height={24} alt={currency.name}/> : <CreditCard/>}
            <span>{currency.name}</span>
        </div>
        <div className="bg-muted p-4 rounded-lg">
            <p className="font-mono text-lg">{currency.address}</p>
        </div>
        <div className="text-xs text-muted-foreground space-y-1">
            <p>Minimum Deposit: 1 USDT</p>
            <p>Maximum Deposit: No limit</p>
            <p>Please contact support after making a deposit.</p>
        </div>
        <Button onClick={() => handleSimulateDeposit(currency.name)}>Simulate Successful Deposit</Button>
    </div>
  );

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
            Select a currency and send funds to the address below. The button simulates a successful deposit for this demo.
          </DialogDescription>
        </DialogHeader>
        <Tabs defaultValue="crypto" className="w-full">
            <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger value="crypto">Crypto</TabsTrigger>
                <TabsTrigger value="other">Other</TabsTrigger>
            </TabsList>
            <TabsContent value="crypto">
                <Tabs defaultValue="USDT (TRC20)" className="w-full">
                <TabsList className="grid w-full grid-cols-4">
                    {cryptoCurrencies.slice(0, 3).map((c) => <TabsTrigger key={c.name} value={c.name} className="text-xs px-1">{c.name.replace('USDT ', '')}</TabsTrigger>)}
                    <TabsTrigger value="OtherCrypto" className="text-xs px-1">More</TabsTrigger>
                </TabsList>
                {cryptoCurrencies.map((currency) => (
                    <TabsContent key={currency.name} value={currency.name} className="mt-4">
                        {renderCryptoContent(currency)}
                   </TabsContent>
                ))}
                    <TabsContent value="OtherCrypto" className="mt-4">
                        <Tabs defaultValue="TON" className="w-full">
                            <TabsList className="grid w-full grid-cols-4">
                                {cryptoCurrencies.slice(3).map((c) => <TabsTrigger key={c.name} value={c.name} className="text-xs px-1">{c.name}</TabsTrigger>)}
                            </TabsList>
                            {cryptoCurrencies.slice(3).map((currency) => (
                                <TabsContent key={currency.name} value={currency.name} className="mt-4">
                                    {renderCryptoContent(currency)}
                                </TabsContent>
                            ))}
                        </Tabs>
                    </TabsContent>
                </Tabs>
            </TabsContent>
            <TabsContent value="other">
                <Tabs defaultValue="Binance UID" className="w-full">
                    <TabsList className="grid w-full grid-cols-3">
                      {otherCurrencies.map((c) => <TabsTrigger key={c.name} value={c.name} className="text-xs px-1">{c.name}</TabsTrigger>)}
                    </TabsList>
                    {otherCurrencies.map((currency) => (
                        <TabsContent key={currency.name} value={currency.name} className="mt-4">
                            {renderOtherContent(currency)}
                        </TabsContent>
                    ))}
                </Tabs>
            </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
}
