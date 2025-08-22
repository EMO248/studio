
"use client";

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
import { Copy, Gift, Users } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "./ui/table";

const referralCode = "REF123XYZ";
const referredUsers = [
    { id: 'user-456', date: new Date(Date.now() - 86400000 * 2), commission: 12.50 },
    { id: 'user-789', date: new Date(Date.now() - 86400000 * 5), commission: 5.75 },
];

interface ReferralDialogProps {
    isTrigger?: boolean
}

export function ReferralDialog({ isTrigger = true }: ReferralDialogProps) {
  const [open, setOpen] = useState(false);
  const { toast } = useToast();

  const handleCopy = (text: string) => {
    navigator.clipboard.writeText(text);
    toast({
      title: "Copied!",
      description: `${text} copied to clipboard.`,
    });
  };

  const referralLink = `https://your-app.com/register?ref=${referralCode}`;

  const renderContent = () => (
     <div className="space-y-6">
        <div>
            <Label htmlFor="referral-code">Your Referral Code</Label>
            <div className="relative">
                <Input id="referral-code" value={referralCode} readOnly className="pr-10 font-mono" />
                <Button variant="ghost" size="icon" className="absolute right-1 top-1/2 -translate-y-1/2 h-8 w-8" onClick={() => handleCopy(referralCode)}>
                    <Copy className="h-4 w-4" />
                </Button>
            </div>
        </div>
         <div>
            <Label htmlFor="referral-link">Your Referral Link</Label>
            <div className="relative">
                <Input id="referral-link" value={referralLink} readOnly className="pr-10 text-sm" />
                <Button variant="ghost" size="icon" className="absolute right-1 top-1/2 -translate-y-1/2 h-8 w-8" onClick={() => handleCopy(referralLink)}>
                    <Copy className="h-4 w-4" />
                </Button>
            </div>
        </div>
        <div>
            <h4 className="font-semibold mb-2 flex items-center gap-2"><Users className="w-4 h-4"/> Referred Users</h4>
            <div className="rounded-md border max-h-48 overflow-y-auto">
                 <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>User ID</TableHead>
                            <TableHead>Date</TableHead>
                            <TableHead className="text-right">Commission</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {referredUsers.map(user => (
                            <TableRow key={user.id}>
                                <TableCell className="font-mono text-xs">{user.id}</TableCell>
                                <TableCell>{user.date.toLocaleDateString()}</TableCell>
                                <TableCell className="text-right font-mono">${user.commission.toFixed(2)}</TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            </div>
        </div>
    </div>
  )

  if (!isTrigger) {
      return (
        <div>
            <DialogHeader className="mb-4">
                 <DialogTitle className="flex items-center gap-2"><Gift className="w-5 h-5 text-primary"/>Referral Program</DialogTitle>
                 <DialogDescription>Share your code to earn commissions from friends!</DialogDescription>
            </DialogHeader>
            {renderContent()}
        </div>
      )
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" size="icon" title="Referral Program">
            <Gift className="h-4 w-4" />
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2"><Gift className="w-5 h-5 text-primary"/>Referral Program</DialogTitle>
          <DialogDescription>
            Share your code to earn commissions from friends!
          </DialogDescription>
        </DialogHeader>
        {renderContent()}
      </DialogContent>
    </Dialog>
  );
}
