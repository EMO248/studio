
"use client";

import { useReducer, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { GameView } from "@/components/game/game-view";
import { useToast } from "@/hooks/use-toast";
import { gameReducer, initialState } from "@/app/page";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Users, Wallet, DollarSign } from "lucide-react";

export default function AdminPage() {
  const [state, dispatch] = useReducer(gameReducer, initialState);
  const { toast } = useToast();
  const [manualCrashPoint, setManualCrashPoint] = useState<number | string>("");

  const handleSetManualCrashPoint = () => {
    const point = parseFloat(manualCrashPoint as string);
    if (!isNaN(point) && point > 1) {
      dispatch({ type: "SET_NEXT_CRASH_POINT", payload: point });
      toast({
        title: "Success",
        description: `Next crash point set to ${point.toFixed(2)}x`,
      });
      setManualCrashPoint("");
    } else {
      toast({
        title: "Error",
        description: "Please enter a valid number greater than 1.",
        variant: "destructive",
      });
    }
  };

  return (
    <div className="flex-1 space-y-4 p-4 md:p-8 pt-6">
      <div className="flex items-center justify-between space-y-2">
        <h2 className="text-3xl font-bold tracking-tight">Admin Dashboard</h2>
      </div>
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Game State</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{state.gameState}</div>
            <p className="text-xs text-muted-foreground">Current status of the game</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Current Multiplier</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{state.multiplier.toFixed(2)}x</div>
            <p className="text-xs text-muted-foreground">Live game multiplier</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Countdown</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{state.countdown.toFixed(1)}s</div>
            <p className="text-xs text-muted-foreground">Time until next round</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Next Crash Point</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{state.nextCrashPoint ? `${state.nextCrashPoint.toFixed(2)}x` : "Auto"}</div>
            <p className="text-xs text-muted-foreground">AI Predicted or Manual</p>
          </CardContent>
        </Card>
      </div>
       <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Users</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
            <div className="text-2xl font-bold">1,234</div>
            <p className="text-xs text-muted-foreground">+20.1% from last hour</p>
            </CardContent>
        </Card>
        <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total User Balance</CardTitle>
            <Wallet className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
            <div className="text-2xl font-bold">$45,231.89</div>
            <p className="text-xs text-muted-foreground">Total funds in user accounts</p>
            </CardContent>
        </Card>
        <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Withdrawn</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
            <div className="text-2xl font-bold">$12,345.67</div>
            <p className="text-xs text-muted-foreground">In the last 24 hours</p>
            </CardContent>
        </Card>
      </div>
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
        <Card className="col-span-4">
          <CardHeader>
            <CardTitle>Live Game Preview</CardTitle>
             <CardDescription>A real-time view of the game as users see it.</CardDescription>
          </CardHeader>
          <CardContent className="pl-2">
             <GameView state={state} dispatch={dispatch} toast={() => {}} />
          </CardContent>
        </Card>
        <Card className="col-span-3">
          <CardHeader>
            <CardTitle>Admin Controls</CardTitle>
            <CardDescription>Manually control game variables.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="manual-crash">Set Next Crash Point</Label>
              <div className="flex space-x-2">
                <Input
                  id="manual-crash"
                  type="number"
                  placeholder="e.g., 2.5"
                  value={manualCrashPoint}
                  onChange={(e) => setManualCrashPoint(e.target.value)}
                />
                <Button onClick={handleSetManualCrashPoint}>Set</Button>
              </div>
               <p className="text-xs text-muted-foreground">Override the AI prediction for the next round.</p>
            </div>
             <div className="space-y-4">
                 <h3 className="text-md font-medium">Game History</h3>
                 <div className="h-64 overflow-y-auto rounded-md border">
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Crash Point</TableHead>
                                <TableHead className="text-right">Result</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {state.history.map((crashPoint, index) => (
                                <TableRow key={index}>
                                <TableCell>{crashPoint.toFixed(2)}x</TableCell>
                                <TableCell className="text-right">
                                     <Badge
                                        variant={crashPoint < 2 ? "secondary" : crashPoint < 5 ? "default" : "destructive"}
                                        className="text-xs font-semibold"
                                        >
                                        {crashPoint < 2 ? "Low" : crashPoint < 5 ? "Medium" : "High"}
                                    </Badge>
                                </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                 </div>
             </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
