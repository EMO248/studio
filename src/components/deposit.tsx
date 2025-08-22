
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
import { Copy, Landmark } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import Image from "next/image";

interface DepositDialogProps {
  onDeposit: (amount: number) => void;
}

const currencies = [
  { name: 'USDT (TRC20)', address: 'TXYZ...ABCD', qr: 'https://placehold.co/200x200.png', icon: '/crypto/usdt.svg' },
  { name: 'USDT (BEP20)', address: '0xABCD...WXYZ', qr: 'https://placehold.co/200x200.png', icon: '/crypto/usdt.svg' },
  { name: 'USDT (ERC20)', address: '0x1234...ABCD', qr: 'https://placehold.co/200x200.png', icon: '/crypto/usdt.svg' },
  { name: 'TON', address: 'TON_ADDRESS_HERE', qr: 'https://placehold.co/200x200.png', icon: '/crypto/ton.svg' },
  { name: 'BTC', address: 'bc1q...', qr: 'https://placehold.co/200x200.png', icon: '/crypto/btc.svg' },
  { name: 'TRX', address: 'TRX_ADDRESS_HERE', qr: 'https://placehold.co/200x200.png', icon: '/crypto/trx.svg' },
  { name: 'BNB', address: 'bnb1...', qr: 'https://placehold.co/200x200.png', icon: '/crypto/bnb.svg' },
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

  const handleSimulateDeposit = () => {
    onDeposit(100); // Simulate depositing 100
    setOpen(false);
  }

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
            Select a currency and send funds to the address below.
          </DialogDescription>
        </DialogHeader>
        <Tabs defaultValue="USDT (TRC20)" className="w-full">
          <TabsList className="grid w-full grid-cols-4">
            {currencies.slice(0, 3).map((c) => <TabsTrigger key={c.name} value={c.name} className="text-xs px-1">{c.name.replace('USDT ', '')}</TabsTrigger>)}
            <TabsTrigger value="Other" className="text-xs px-1">Other</TabsTrigger>
          </TabsList>
          {currencies.map((currency) => (
             <TabsContent key={currency.name} value={currency.name} className="mt-4">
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
                <Button onClick={handleSimulateDeposit}>I have deposited</Button>
             </div>
           </TabsContent>
          ))}
            <TabsContent value="Other" className="mt-4">
                <Tabs defaultValue="TON" className="w-full">
                    <TabsList className="grid w-full grid-cols-4">
                        {currencies.slice(3).map((c) => <TabsTrigger key={c.name} value={c.name} className="text-xs px-1">{c.name}</TabsTrigger>)}
                    </TabsList>
                    {currencies.slice(3).map((currency) => (
                        <TabsContent key={currency.name} value={currency.name} className="mt-4">
                        <div className="space-y-4 text-center">
                            <div className="mx-auto" data-ai-hint="qr code">
                            <Image src={currency.qr} alt={`${currency.name} QR Code`} width={160} height={160} className="rounded-lg" />
                            </div>
                            <div>
                                <Label htmlFor="deposit-address-other" className="sr-only">Deposit Address</Label>
                                <div className="relative">
                                    <Input id="deposit-address-other" value={currency.address} readOnly className="pr-10 text-center font-mono text-sm" />
                                    <Button variant="ghost" size="icon" className="absolute right-1 top-1/2 -translate-y-1/2 h-8 w-8" onClick={() => handleCopy(currency.address)}>
                                        <Copy className="h-4 w-4" />
                                    </Button>
                                </div>
                            </div>
                             <div className="text-xs text-muted-foreground space-y-1">
                                <p>Minimum Deposit: 1 USDT equivalent</p>
                                <p>Maximum Deposit: No limit</p>
                                <p>Please send only {currency.name} to this address.</p>
                            </div>
                           <Button onClick={handleSimulateDeposit}>I have deposited</Button>
                        </div>
                        </TabsContent>
                    ))}
                </Tabs>
            </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
}
