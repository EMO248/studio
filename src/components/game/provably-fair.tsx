"use client";
import { Button } from "@/components/ui/button";
import { ShieldCheck } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface ProvablyFairProps {
  hash: string;
}

export function ProvablyFair({ hash }: ProvablyFairProps) {
  const { toast } = useToast();

  const handleVerify = () => {
    toast({
      title: "Provably Fair",
      description: "In a real application, this would open a verification tool to prove the game's fairness using the hash.",
    });
  };

  return (
    <div className="flex items-center justify-center gap-4 p-2 rounded-lg bg-card/50 border-2 border-primary/10">
      <ShieldCheck className="w-6 h-6 text-primary" />
      <div className="text-sm">
        <p className="font-semibold">Game is Provably Fair</p>
        <p className="text-xs text-muted-foreground font-mono">{hash}</p>
      </div>
      <Button variant="ghost" size="sm" onClick={handleVerify}>
        Verify
      </Button>
    </div>
  );
}
